"""Cross-encoder reranker for final precision ranking of retrieved NASA passages."""

from __future__ import annotations

import math
import threading
from typing import Any, Dict, List, Optional

from sentence_transformers import CrossEncoder

from backend.config import settings
from backend.logging_config import logger


class CrossEncoderReranker:
    """Thread-safe lazy cross-encoder reranker (default: cross-encoder/ms-marco-MiniLM-L-6-v2)."""

    _lock = threading.RLock()
    _instances: dict[str, "CrossEncoderReranker"] = {}

    def __init__(self, model_name: Optional[str] = None) -> None:
        self.model_name = model_name or settings.reranker_model
        self._model: Optional[CrossEncoder] = None
        self._load_error: Optional[str] = None

    @classmethod
    def get_instance(cls, model_name: Optional[str] = None) -> "CrossEncoderReranker":
        target = model_name or settings.reranker_model
        with cls._lock:
            if target not in cls._instances:
                cls._instances[target] = cls(target)
            return cls._instances[target]

    def _ensure_loaded(self) -> Optional[CrossEncoder]:
        if self._model is not None:
            return self._model
        with self._lock:
            if self._model is not None:
                return self._model
            try:
                logger.info("Loading cross-encoder reranker %s on CPU...", self.model_name)
                self._model = CrossEncoder(self.model_name, device="cpu")
                self._load_error = None
                logger.info("Cross-encoder reranker %s loaded.", self.model_name)
                return self._model
            except Exception as exc:
                self._load_error = str(exc)
                logger.warning("Cross-encoder reranker unavailable (%s); falling back to RRF ordering.", exc)
                return None

    @staticmethod
    def _sigmoid(x: float) -> float:
        try:
            return 1.0 / (1.0 + math.exp(-x))
        except OverflowError:
            return 0.0 if x < 0 else 1.0

    def rerank(
        self,
        query: str,
        candidates: List[Dict[str, Any]],
        top_k: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        if not candidates:
            return []
        limit = top_k or settings.retrieval_top_k
        model = self._ensure_loaded()

        if model is None:
            ranked = sorted(candidates, key=lambda c: c.get("rrf_score", 0.0), reverse=True)[:limit]
            for item in ranked:
                item["rerank_score"] = round(float(item.get("rrf_score", 0.0)), 6)
                item["reranker_used"] = False
            return ranked

        pairs = [(query, c["text"]) for c in candidates]
        raw_scores = model.predict(pairs, show_progress_bar=False)

        enriched: List[Dict[str, Any]] = []
        for cand, raw in zip(candidates, raw_scores):
            copy_item = dict(cand)
            logit = float(raw)
            copy_item["rerank_raw_score"] = round(logit, 6)
            copy_item["rerank_score"] = round(self._sigmoid(logit), 6)
            copy_item["reranker_used"] = True
            enriched.append(copy_item)

        enriched.sort(key=lambda c: c["rerank_raw_score"], reverse=True)
        return enriched[:limit]
