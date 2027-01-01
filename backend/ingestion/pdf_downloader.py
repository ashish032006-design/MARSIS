"""Validated PDF downloader with checksum deduplication and safe naming."""

from __future__ import annotations

import hashlib
import re
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

import requests

from backend.config import settings
from backend.logging_config import logger


@dataclass
class DownloadResult:
    status: str  # downloaded | no_pdf | download_failed | skipped_duplicate
    local_path: str = ""
    checksum_sha256: str = ""
    file_size_bytes: int = 0
    error_message: str = ""


def slugify(text: str, max_len: int = 40) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "_", text.lower()).strip("_")
    return cleaned[:max_len] or "report"


class PDFDownloader:
    """Downloads public NASA NTRS PDFs safely with validation and retries."""

    def __init__(
        self,
        output_dir: Optional[Path] = None,
        timeout_sec: Optional[int] = None,
        max_size_mb: Optional[int] = None,
    ) -> None:
        self.output_dir = output_dir or settings.raw_pdfs_dir
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.timeout_sec = timeout_sec or settings.ntrs_timeout_sec
        self.max_size_bytes = (max_size_mb or settings.ntrs_max_pdf_size_mb) * 1024 * 1024
        self.session = requests.Session()
        self.session.headers.update(
            {
                "User-Agent": "MARSIS-Research-Platform/1.0 (NASA NTRS PDF Harvester)",
                "Accept": "application/pdf,*/*",
            }
        )

    def build_safe_path(self, nasa_id: str, category: str) -> Path:
        cat_slug = slugify(category, max_len=28)
        safe_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(nasa_id))
        return self.output_dir / f"{cat_slug}_{safe_id}.pdf"

    def download_pdf(
        self,
        nasa_id: str,
        pdf_url: str,
        category: str,
        existing_checksums: Optional[set[str]] = None,
    ) -> DownloadResult:
        """Download a PDF, verify magic bytes and size limit, and compute SHA-256."""
        if not pdf_url:
            return DownloadResult(status="no_pdf", error_message="No public PDF download link in NTRS record")

        target_path = self.build_safe_path(nasa_id, category)
        if target_path.exists() and target_path.stat().st_size > 1024:
            with target_path.open("rb") as fh:
                header = fh.read(5)
                if header == b"%PDF-":
                    fh.seek(0)
                    digest = hashlib.sha256(fh.read()).hexdigest()
                    return DownloadResult(
                        status="downloaded",
                        local_path=str(target_path),
                        checksum_sha256=digest,
                        file_size_bytes=target_path.stat().st_size,
                    )

        last_err = ""
        for attempt in range(1, settings.ntrs_max_retries + 1):
            try:
                time.sleep(settings.ntrs_request_delay_sec)
                with self.session.get(pdf_url, stream=True, timeout=self.timeout_sec) as resp:
                    if resp.status_code != 200:
                        last_err = f"HTTP {resp.status_code} downloading {pdf_url}"
                        if resp.status_code in (403, 404):
                            break
                        continue

                    content_length = resp.headers.get("Content-Length")
                    if content_length and int(content_length) > self.max_size_bytes:
                        return DownloadResult(
                            status="download_failed",
                            error_message=f"PDF exceeds max size limit ({int(content_length)} bytes)",
                        )

                    hasher = hashlib.sha256()
                    total_bytes = 0
                    first_chunk = b""
                    temp_path = target_path.with_suffix(".pdf.part")
                    with temp_path.open("wb") as out_file:
                        for chunk in resp.iter_content(chunk_size=65536):
                            if not chunk:
                                continue
                            if not first_chunk:
                                first_chunk = chunk[:5]
                                if not first_chunk.startswith(b"%PDF-"):
                                    out_file.close()
                                    temp_path.unlink(missing_ok=True)
                                    return DownloadResult(
                                        status="download_failed",
                                        error_message="Downloaded payload is not a valid PDF (%PDF- header missing)",
                                    )
                            total_bytes += len(chunk)
                            if total_bytes > self.max_size_bytes:
                                out_file.close()
                                temp_path.unlink(missing_ok=True)
                                return DownloadResult(
                                    status="download_failed",
                                    error_message=f"Streamed PDF exceeded {settings.ntrs_max_pdf_size_mb} MB limit",
                                )
                            hasher.update(chunk)
                            out_file.write(chunk)

                    digest = hasher.hexdigest()
                    if existing_checksums and digest in existing_checksums:
                        temp_path.unlink(missing_ok=True)
                        return DownloadResult(
                            status="skipped_duplicate",
                            checksum_sha256=digest,
                            file_size_bytes=total_bytes,
                            error_message="Duplicate PDF content checksum detected",
                        )

                    temp_path.replace(target_path)
                    logger.info("Downloaded NASA PDF %s (%d bytes)", target_path.name, total_bytes)
                    return DownloadResult(
                        status="downloaded",
                        local_path=str(target_path),
                        checksum_sha256=digest,
                        file_size_bytes=total_bytes,
                    )
            except Exception as exc:
                last_err = str(exc)
                logger.warning("Download attempt %d failed for %s: %s", attempt, nasa_id, exc)
                time.sleep(attempt * 1.0)

        return DownloadResult(status="download_failed", error_message=last_err or "Unknown download failure")
