"""Configurable local CPU embedding pipeline using SentenceTransformers."""

from __future__ import annotations

import threading
from typing import List, Optional

from sentence_transformers import SentenceTransformer

from backend.config import settings
from backend.logging_config import logger


class EmbeddingError(Exception):
    """Raised when embedding model loading or inference fails."""


class EmbeddingService:
    """Thread-safe lazy singleton wrapper around local SentenceTransformer embeddings."""

    _lock = threading.RLock()
    _instances: dict[str, "EmbeddingService"] = {}

    def __init__(self, model_name: Optional[str] = None) -> None:
        self.model_name = model_name or settings.embedding_model
        self._model: Optional[SentenceTransformer] = None
        self._load_error: Optional[str] = None

    @classmethod
    def get_instance(cls, model_name: Optional[str] = None) -> "EmbeddingService":
        target = model_name or settings.embedding_model
        with cls._lock:
            if target not in cls._instances:
                cls._instances[target] = cls(target)
            return cls._instances[target]

    def _ensure_loaded(self) -> SentenceTransformer:
        if self._model is not None:
            return self._model
        with self._lock:
            if self._model is not None:
                return self._model
            try:
                logger.info("Loading embedding model %s on CPU...", self.model_name)
                self._model = SentenceTransformer(self.model_name, device="cpu")
                self._load_error = None
                logger.info("Embedding model %s loaded successfully.", self.model_name)
                return self._model
            except Exception as exc:
                self._load_error = str(exc)
                logger.error("Failed to load embedding model %s: %s", self.model_name, exc)
                raise EmbeddingError(f"Failed to load embedding model {self.model_name}: {exc}") from exc

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    @property
    def load_error(self) -> Optional[str]:
        return self._load_error

    def embed_documents(self, texts: List[str], batch_size: Optional[int] = None) -> List[List[float]]:
        """Generate L2-normalized embeddings for document chunks."""
        if not texts:
            return []
        model = self._ensure_loaded()
        try:
            vectors = model.encode(
                texts,
                batch_size=batch_size or settings.embedding_batch_size,
                show_progress_bar=False,
                normalize_embeddings=True,
                convert_to_numpy=True,
            )
            return vectors.tolist()
        except Exception as exc:
            logger.error("Document embedding error: %s", exc)
            raise EmbeddingError(f"Document embedding error: {exc}") from exc

    def embed_query(self, query: str) -> List[float]:
        """Generate L2-normalized embedding for a search query."""
        model = self._ensure_loaded()
        formatted = query.strip()
        if "bge" in self.model_name.lower() and not formatted.lower().startswith("represent this sentence"):
            formatted = f"Represent this sentence for searching relevant passages: {formatted}"
        try:
            vector = model.encode(
                [formatted],
                show_progress_bar=False,
                normalize_embeddings=True,
                convert_to_numpy=True,
            )
            return vector[0].tolist()
        except Exception as exc:
            logger.error("Query embedding error: %s", exc)
            raise EmbeddingError(f"Query embedding error: {exc}") from exc
