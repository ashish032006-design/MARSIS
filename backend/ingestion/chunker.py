"""Token-aware, section-preserving LangChain document chunker."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional

from langchain_text_splitters import RecursiveCharacterTextSplitter

from backend.config import settings
from backend.ingestion.document_cleaner import DocumentCleaner
from backend.ingestion.pdf_extractor import ExtractedPage, detect_headings_in_text
from backend.logging_config import logger


class DocumentChunker:
    """Splits NASA reports into ~900-token chunks with 150-token overlap and full provenance."""

    def __init__(
        self,
        chunk_size_tokens: Optional[int] = None,
        chunk_overlap_tokens: Optional[int] = None,
        output_dir: Optional[Path] = None,
    ) -> None:
        self.chunk_size = chunk_size_tokens or settings.chunk_size_tokens
        self.chunk_overlap = chunk_overlap_tokens or settings.chunk_overlap_tokens
        self.output_dir = output_dir or settings.processed_chunks_dir
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.cleaner = DocumentCleaner()

        # Token-aware RecursiveCharacterTextSplitter via tiktoken
        self.splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
            encoding_name="cl100k_base",
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap,
            separators=["\n\n", "\n", ". ", "; ", ", ", " ", ""],
        )

    @staticmethod
    def _infer_section_for_chunk(chunk_text: str, page_headings: List[str], current_section: str) -> str:
        detected = detect_headings_in_text(chunk_text)
        if detected:
            return detected[0]
        if page_headings:
            return page_headings[0]
        return current_section or "General"

    def chunk_document(
        self,
        pages: List[ExtractedPage],
        metadata: Dict[str, Any],
    ) -> List[Dict[str, Any]]:
        """Chunk extracted pages into searchable records retaining document and page metadata."""
        nasa_id = str(metadata.get("nasa_id", "unknown"))
        title = str(metadata.get("title", f"NASA NTRS Document {nasa_id}"))
        author = str(metadata.get("authors", "")) or "NASA Technical Author(s)"
        pub_year = str(metadata.get("publication_year", ""))
        category = str(metadata.get("category", "Human Mission to Mars"))
        source_url = str(metadata.get("source_url", f"https://ntrs.nasa.gov/citations/{nasa_id}"))

        chunks: List[Dict[str, Any]] = []
        current_section = "Abstract / Introduction"
        chunk_counter = 0

        for page in pages:
            cleaned = self.cleaner.clean_page_text(page.text)
            if len(cleaned) < 40:
                continue

            if page.section_headings:
                current_section = page.section_headings[0]

            page_splits = self.splitter.split_text(cleaned)
            for piece in page_splits:
                piece = piece.strip()
                if len(piece) < 40:
                    continue
                chunk_counter += 1
                sec = self._infer_section_for_chunk(piece, page.section_headings, current_section)
                current_section = sec
                chunk_id = f"{nasa_id}_p{page.page_number}_c{chunk_counter}"

                chunks.append(
                    {
                        "chunk_id": chunk_id,
                        "text": piece,
                        "metadata": {
                            "document_id": nasa_id,
                            "title": title,
                            "author": author,
                            "publication_year": pub_year,
                            "page_number": int(page.page_number),
                            "section": sec[:120],
                            "category": category,
                            "source": "NASA NTRS",
                            "source_url": source_url,
                            "chunk_id": chunk_id,
                        },
                    }
                )

        # Fallback: if PDF was scanned/unreadable and produced 0 text chunks, preserve abstract chunk if available
        if not chunks and metadata.get("abstract"):
            abstract_text = f"Title: {title}\n\nAbstract:\n{metadata['abstract']}"
            chunk_id = f"{nasa_id}_p1_c1"
            chunks.append(
                {
                    "chunk_id": chunk_id,
                    "text": abstract_text,
                    "metadata": {
                        "document_id": nasa_id,
                        "title": title,
                        "author": author,
                        "publication_year": pub_year,
                        "page_number": 1,
                        "section": "Abstract (Metadata Fallback - PDF Scanned/Unreadable)",
                        "category": category,
                        "source": "NASA NTRS",
                        "source_url": source_url,
                        "chunk_id": chunk_id,
                    },
                }
            )

        out_file = self.output_dir / f"{re.sub(r'[^a-zA-Z0-9_-]', '', nasa_id)}_chunks.json"
        out_file.write_text(json.dumps(chunks, indent=2, ensure_ascii=False), encoding="utf-8")
        logger.info("Chunked NASA %s into %d chunks", nasa_id, len(chunks))
        return chunks
