"""Official NASA Technical Reports Server (NTRS) API client.

Implements verified endpoints from https://ntrs.nasa.gov/api/openapi/:
- GET  /health
- POST /citations/search
- GET  /citations/{id}
- GET  /citations/{id}/downloads
- GET  /citations/{id}/downloads/{filename} (via download links)
"""

from __future__ import annotations

import hashlib
import json
import re
import time
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import quote

import requests
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential

from backend.config import settings
from backend.logging_config import logger


class NTRSClientError(Exception):
    """Raised when NASA NTRS API calls fail after retries."""


class NTRSRateLimitError(NTRSClientError):
    """Raised on HTTP 429 or transient 5xx responses to trigger retry."""


class NTRSClient:
    """Rate-limited, cached client for the public NASA NTRS REST API."""

    def __init__(
        self,
        base_url: Optional[str] = None,
        delay_sec: Optional[float] = None,
        timeout_sec: Optional[int] = None,
        cache_dir: Optional[Path] = None,
    ) -> None:
        self.base_url = (base_url or settings.ntrs_base_url).rstrip("/")
        self.delay_sec = delay_sec if delay_sec is not None else settings.ntrs_request_delay_sec
        self.timeout_sec = timeout_sec or settings.ntrs_timeout_sec
        self.cache_dir = cache_dir or (settings.metadata_dir / "ntrs_cache")
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self._last_request_ts: float = 0.0

        self.session = requests.Session()
        self.session.headers.update(
            {
                "User-Agent": "MARSIS-Research-Platform/1.0 (Academic/Engineering Research; NASA NTRS Public API)",
                "Accept": "application/json",
            }
        )

    def _throttle(self) -> None:
        elapsed = time.monotonic() - self._last_request_ts
        if elapsed < self.delay_sec:
            time.sleep(self.delay_sec - elapsed)
        self._last_request_ts = time.monotonic()

    @retry(
        retry=retry_if_exception_type((NTRSRateLimitError, requests.Timeout, requests.ConnectionError)),
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=8),
        reraise=True,
    )
    def _request(self, method: str, path: str, **kwargs: Any) -> requests.Response:
        self._throttle()
        url = f"{self.base_url}{path}"
        resp = self.session.request(method, url, timeout=self.timeout_sec, **kwargs)
        if resp.status_code in (429, 500, 502, 503, 504):
            logger.warning("NTRS API transient status %s for %s", resp.status_code, url)
            raise NTRSRateLimitError(f"HTTP {resp.status_code} from NTRS: {url}")
        if resp.status_code >= 400:
            raise NTRSClientError(f"HTTP {resp.status_code} from NTRS {url}: {resp.text[:300]}")
        return resp

    def health(self) -> Dict[str, Any]:
        """Verify live connectivity to NTRS /health."""
        resp = self._request("GET", "/health")
        return resp.json()

    def search_citations(
        self,
        query: str,
        size: int = 25,
        from_idx: int = 0,
        public_only: bool = True,
        with_document: bool = True,
        use_cache: bool = True,
    ) -> Dict[str, Any]:
        """Search NTRS citations using POST /citations/search (OpenAPI CitationsSearchParams)."""
        size = min(max(1, size), 100)  # OpenAPI schema max=100
        payload: Dict[str, Any] = {
            "q": query,
            "page": {"size": size, "from": max(0, from_idx)},
        }
        if public_only:
            payload["distribution"] = "PUBLIC"
        if with_document:
            payload["disseminated"] = "DOCUMENT_AND_METADATA"

        cache_key = hashlib.sha256(json.dumps(payload, sort_keys=True).encode("utf-8")).hexdigest()
        cache_file = self.cache_dir / f"search_{cache_key}.json"
        if use_cache and cache_file.exists():
            try:
                return json.loads(cache_file.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                pass

        resp = self._request("POST", "/citations/search", json=payload)
        data = resp.json()
        if use_cache:
            cache_file.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        return data

    def get_citation(self, nasa_id: str | int, use_cache: bool = True) -> Dict[str, Any]:
        """Fetch full metadata for a single citation ID via GET /citations/{id}."""
        cache_file = self.cache_dir / f"citation_{nasa_id}.json"
        if use_cache and cache_file.exists():
            try:
                return json.loads(cache_file.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                pass

        resp = self._request("GET", f"/citations/{nasa_id}")
        data = resp.json()
        if use_cache:
            cache_file.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        return data

    def get_downloads(self, nasa_id: str | int) -> List[Dict[str, Any]]:
        """Fetch available download entries via GET /citations/{id}/downloads."""
        resp = self._request("GET", f"/citations/{nasa_id}/downloads")
        data = resp.json()
        return data if isinstance(data, list) else []

    def resolve_pdf_download(self, citation: Dict[str, Any]) -> Dict[str, str]:
        """Extract the best publicly accessible PDF link and filename from a citation record."""
        nasa_id = str(citation.get("id", ""))
        downloads = citation.get("downloads") or []
        if not downloads and citation.get("downloadsAvailable"):
            try:
                downloads = self.get_downloads(nasa_id)
            except Exception as exc:
                logger.warning("Failed fetching downloads for %s: %s", nasa_id, exc)
                downloads = []

        selected: Optional[Dict[str, Any]] = None
        for dl in downloads:
            if dl.get("draft"):
                continue
            mimetype = (dl.get("mimetype") or "").lower()
            name = (dl.get("name") or "").lower()
            links = dl.get("links") or {}
            if "pdf" in mimetype or name.endswith(".pdf") or links.get("pdf"):
                if dl.get("type") == "STI":
                    selected = dl
                    break
                if selected is None:
                    selected = dl

        if not selected:
            return {"pdf_url": "", "pdf_filename": ""}

        links = selected.get("links") or {}
        rel_link = links.get("pdf") or links.get("original") or ""
        filename = selected.get("name") or (rel_link.split("/")[-1] if rel_link else f"{nasa_id}.pdf")

        if rel_link.startswith("http://") or rel_link.startswith("https://"):
            full_url = rel_link
        elif rel_link.startswith("/api/"):
            root = self.base_url[:-4] if self.base_url.endswith("/api") else self.base_url
            full_url = f"{root}{rel_link}"
        elif rel_link.startswith("/"):
            full_url = f"{self.base_url}{rel_link}"
        elif filename:
            full_url = f"{self.base_url}/citations/{nasa_id}/downloads/{quote(filename)}"
        else:
            full_url = ""

        return {"pdf_url": full_url, "pdf_filename": filename}

    @staticmethod
    def extract_publication_year(citation: Dict[str, Any]) -> str:
        """Extract 4-digit publication year from publications/distributionDate/submittedDate."""
        candidates: List[str] = []
        for pub in citation.get("publications") or []:
            if isinstance(pub, dict) and pub.get("publicationDate"):
                candidates.append(str(pub["publicationDate"]))
        for field in ("distributionDate", "submittedDate", "curatedDate", "created"):
            if citation.get(field):
                candidates.append(str(citation[field]))
        for cand in candidates:
            match = re.search(r"\b(19\d{2}|20\d{2})\b", cand)
            if match:
                return match.group(1)
        return ""

    @staticmethod
    def extract_authors(citation: Dict[str, Any]) -> str:
        """Extract ordered author names from authorAffiliations."""
        affiliations = citation.get("authorAffiliations") or []
        ordered = sorted(
            [a for a in affiliations if isinstance(a, dict)],
            key=lambda x: x.get("sequence", 999),
        )
        names: List[str] = []
        for aff in ordered:
            meta = aff.get("meta") or {}
            author = meta.get("author") or {}
            name = (author.get("name") or "").strip()
            if name and name not in names:
                names.append(name)
        return "; ".join(names)

    def normalize_citation(
        self,
        citation: Dict[str, Any],
        category: str,
        search_keyword: str = "",
    ) -> Dict[str, Any]:
        """Convert raw NTRS Citation JSON into standardized MARSIS metadata."""
        nasa_id = str(citation.get("id", "")).strip()
        center_obj = citation.get("center") or {}
        center_name = center_obj.get("name", "") if isinstance(center_obj, dict) else str(center_obj)
        dl_info = self.resolve_pdf_download(citation)
        report_nums = citation.get("otherReportNumbers") or []
        keywords = citation.get("keywords") or []

        return {
            "nasa_id": nasa_id,
            "title": (citation.get("title") or f"NASA NTRS Document {nasa_id}").strip(),
            "authors": self.extract_authors(citation),
            "publication_year": self.extract_publication_year(citation),
            "abstract": (citation.get("abstract") or "").strip(),
            "category": category,
            "search_keyword": search_keyword,
            "sti_type": str(citation.get("stiType") or ""),
            "center": center_name,
            "report_numbers": "; ".join(str(r) for r in report_nums[:6]),
            "keywords": "; ".join(str(k) for k in keywords[:12]),
            "source_url": f"https://ntrs.nasa.gov/citations/{nasa_id}",
            "pdf_url": dl_info["pdf_url"],
            "pdf_filename": dl_info["pdf_filename"],
            "distribution": str(citation.get("distribution") or ""),
            "disseminated": str(citation.get("disseminated") or ""),
        }
