"""PDF text extraction using PyMuPDF (primary) with pdfplumber fallback."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional

import pymupdf
import pdfplumber

from backend.config import settings
from backend.ingestion.pdf_downloader import slugify
from backend.logging_config import logger


HEADING_PATTERNS = [
    re.compile(r"^\d+(?:\.\d+){0,3}\s+[A-Z][A-Za-z0-9\s,\-:/()]{3,80}$"),
    re.compile(r"^(?:ABSTRACT|INTRODUCTION|BACKGROUND|METHODOLOGY|METHODS|RESULTS|DISCUSSION|CONCLUSIONS?|SUMMARY|REFERENCES|ACKNOWLEDGMENTS?|APPENDIX(?:\s+[A-Z0-9]+)?)$", re.I),
    re.compile(r"^[A-Z][A-Z0-9\s\-:/()]{4,70}$"),
]


@dataclass
class ExtractedPage:
    page_number: int
    text: str
    section_headings: List[str] = field(default_factory=list)
    is_empty: bool = False


@dataclass
class ExtractionResult:
    success: bool
    extracted_text_path: str = ""
    detected_title: str = ""
    page_count: int = 0
    empty_pages_count: int = 0
    is_scanned_suspect: bool = False
    pages: List[ExtractedPage] = field(default_factory=list)
    error_message: str = ""


def detect_headings_in_text(text: str) -> List[str]:
    headings: List[str] = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if len(line) < 4 or len(line) > 95:
            continue
        if any(pat.match(line) for pat in HEADING_PATTERNS):
            if not line.endswith(".") and line not in headings:
                headings.append(line)
    return headings[:10]


class PDFExtractor:
    """Extracts page-indexed text, headings, and scan diagnostics from NASA PDFs."""

    def __init__(self, output_dir: Optional[Path] = None) -> None:
        self.output_dir = output_dir or settings.extracted_text_dir
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def build_output_path(self, nasa_id: str, category: str) -> Path:
        cat_slug = slugify(category, max_len=28)
        safe_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(nasa_id))
        return self.output_dir / f"{cat_slug}_{safe_id}.txt"

    def extract(self, pdf_path: Path, metadata: Dict[str, Any]) -> ExtractionResult:
        """Extract all pages from a PDF and persist a structured text file with metadata."""
        if not pdf_path.exists():
            return ExtractionResult(success=False, error_message=f"PDF file not found: {pdf_path}")

        pages: List[ExtractedPage] = []
        detected_title = ""
        empty_pages = 0
        total_chars = 0

        try:
            doc = pymupdf.open(str(pdf_path))
            pdf_meta = doc.metadata or {}
            detected_title = (pdf_meta.get("title") or "").strip()
            page_count = len(doc)

            for idx in range(page_count):
                page = doc[idx]
                page_num = idx + 1
                raw_text = page.get_text("text") or ""

                # Fallback to pdfplumber for tricky layouts if PyMuPDF yielded almost nothing
                if len(raw_text.strip()) < 20:
                    try:
                        with pdfplumber.open(str(pdf_path)) as plumber_pdf:
                            if idx < len(plumber_pdf.pages):
                                alt_text = plumber_pdf.pages[idx].extract_text() or ""
                                if len(alt_text.strip()) > len(raw_text.strip()):
                                    raw_text = alt_text
                    except Exception:
                        pass

                stripped = raw_text.strip()
                is_empty = len(stripped) < 25
                if is_empty:
                    empty_pages += 1
                total_chars += len(stripped)

                headings = detect_headings_in_text(raw_text)
                if idx == 0 and not detected_title:
                    for ln in raw_text.splitlines():
                        cand = ln.strip()
                        if 10 <= len(cand) <= 160 and not cand.lower().startswith("nasa"):
                            detected_title = cand
                            break

                pages.append(
                    ExtractedPage(
                        page_number=page_num,
                        text=raw_text,
                        section_headings=headings,
                        is_empty=is_empty,
                    )
                )
            doc.close()
        except Exception as exc:
            logger.error("PyMuPDF extraction failed for %s: %s", pdf_path, exc)
            return ExtractionResult(success=False, error_message=f"Extraction error: {exc}")

        if page_count == 0:
            return ExtractionResult(success=False, error_message="PDF contains zero pages")

        avg_chars = total_chars / max(1, page_count)
        is_scanned_suspect = (empty_pages / page_count >= 0.6) or (avg_chars < 60)

        nasa_id = str(metadata.get("nasa_id", "unknown"))
        category = str(metadata.get("category", "general"))
        out_path = self.build_output_path(nasa_id, category)

        header_lines = [
            f"NASA_DOCUMENT_ID: {nasa_id}",
            f"TITLE: {metadata.get('title') or detected_title}",
            f"AUTHORS: {metadata.get('authors', '')}",
            f"PUBLICATION_YEAR: {metadata.get('publication_year', '')}",
            f"CATEGORY: {category}",
            f"SOURCE_URL: {metadata.get('source_url', '')}",
            f"PDF_FILENAME: {pdf_path.name}",
            f"PAGE_COUNT: {page_count}",
            f"EMPTY_PAGES: {empty_pages}",
            f"SCANNED_SUSPECT: {is_scanned_suspect}",
            "=" * 80,
            "",
        ]
        body_parts: List[str] = []
        for p in pages:
            body_parts.append(f"[PAGE {p.page_number}]\n{p.text.strip()}\n")

        out_path.write_text("\n".join(header_lines + body_parts), encoding="utf-8")

        return ExtractionResult(
            success=True,
            extracted_text_path=str(out_path),
            detected_title=detected_title or str(metadata.get("title", "")),
            page_count=page_count,
            empty_pages_count=empty_pages,
            is_scanned_suspect=is_scanned_suspect,
            pages=pages,
        )
