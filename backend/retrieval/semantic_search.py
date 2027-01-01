"""Semantic vector retrieval backed by VectorStoreBase."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from backend.embeddings.vector_store import VectorStoreBase, get_vector_store


class SemanticRetriever:
    """Performs dense vector similarity retrieval."""

    def __init__(self, vector_store: Optional[VectorStoreBase] = None) -> None:
        self.vector_store = vector_store or get_vector_store()

    def search(
        self,
        query: str,
        top_k: int = 20,
        category: Optional[str] = None,
        publication_year: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        return self.vector_store.similarity_search(
            query=query,
            top_k=top_k,
            category=category,
            publication_year=publication_year,
        )
