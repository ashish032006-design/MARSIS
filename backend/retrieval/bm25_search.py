"""BM25 lexical keyword retrieval optimized for NASA technical terminology and IDs."""

from __future__ import annotations

import json
import re
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional

from rank_bm25 import BM25Okapi

from backend.config import settings
from backend.logging_config import logger


TOKEN_PATTERN = re.compile(r"[a-zA-Z0-9]+(?:[-_/][a-zA-Z0-9]+)*")


def tokenize_technical_text(text: str) -> List[str]:
    """Tokenize aerospace text while preserving acronyms and hyphenated report identifiers."""
    if not text:
        return []
    tokens = TOKEN_PATTERN.findall(text.lower())
    expanded: List[str] = []
    for tok in tokens:
        expanded.append(tok)
        if "-" in tok or "_" in tok or "/" in tok:
            for part in re.split(r"[-_/]", tok):
                if len(part) >= 2:
                    expanded.append(part)
    return expanded


class BM25Retriever:
    """In-memory BM25 index loaded from persisted processed chunk JSON files."""

    _lock = threading.RLock()
    _shared_instance: Optional["BM25Retriever"] = None

    def __init__(self, chunks_dir: Optional[Path] = None) -> None:
        self.chunks_dir = chunks_dir or settings.processed_chunks_dir
        self._chunks: List[Dict[str, Any]] = []
        self._bm25: Optional[BM25Okapi] = None
        self.rebuild()

    @classmethod
    def get_instance(cls) -> "BM25Retriever":
        with cls._lock:
            if cls._shared_instance is None:
                cls._shared_instance = cls()
            return cls._shared_instance

    def rebuild(self) -> int:
        """Reload all chunk JSON files and build BM25Okapi index."""
        with self._lock:
            loaded: List[Dict[str, Any]] = []
            if self.chunks_dir.exists():
                for json_file in sorted(self.chunks_dir.glob("*_chunks.json")):
                    try:
                        items = json.loads(json_file.read_text(encoding="utf-8"))
                        if isinstance(items, list):
                            loaded.extend(items)
                    except Exception as exc:
                        logger.warning("Failed reading chunk file %s for BM25: %s", json_file, exc)

            self._chunks = loaded
            if loaded:
                corpus = [
                    tokenize_technical_text(
                        f"{c.get('metadata', {}).get('title', '')} "
                        f"{c.get('metadata', {}).get('section', '')} "
                        f"{c.get('metadata', {}).get('document_id', '')} "
                        f"{c.get('text', '')}"
                    )
                    for c in loaded
                ]
                self._bm25 = BM25Okapi(corpus)
            else:
                self._bm25 = None
            logger.info("BM25 index built with %d chunks", len(self._chunks))
            return len(self._chunks)

    @property
    def chunk_count(self) -> int:
        return len(self._chunks)

    def search(
        self,
        query: str,
        top_k: int = 20,
        category: Optional[str] = None,
        publication_year: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        if not self._bm25 or not self._chunks:
            return []

        q_tokens = tokenize_technical_text(query)
        if not q_tokens:
            return []

        scores = self._bm25.get_scores(q_tokens)
        scored_items: List[tuple[int, float]] = []
        for idx, score in enumerate(scores):
            if score <= 0:
                continue
            meta = self._chunks[idx].get("metadata", {})
            if category and category.lower() != "all" and meta.get("category") != category:
                continue
            if publication_year and publication_year.lower() != "all" and str(meta.get("publication_year", "")) != str(publication_year):
                continue
            scored_items.append((idx, float(score)))

        scored_items.sort(key=lambda pair: pair[1], reverse=True)
        top_items = scored_items[:top_k]

        max_score = top_items[0][1] if top_items else 1.0
        results: List[Dict[str, Any]] = []
        for idx, raw_score in top_items:
            chunk = self._chunks[idx]
            results.append(
                {
                    "chunk_id": chunk["chunk_id"],
                    "text": chunk["text"],
                    "metadata": chunk["metadata"],
                    "bm25_score": round(raw_score, 6),
                    "bm25_norm": round(raw_score / max(max_score, 1e-9), 6),
                }
            )
        return results
