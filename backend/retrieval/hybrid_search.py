"""Hybrid retrieval orchestrator combining Semantic Search + BM25 + RRF + Cross-Encoder Reranking."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from backend.config import settings
from backend.retrieval.bm25_search import BM25Retriever
from backend.retrieval.reranker import CrossEncoderReranker
from backend.retrieval.semantic_search import SemanticRetriever


class HybridRetriever:
    """Combines dense semantic retrieval and BM25 lexical search via RRF, then reranks."""

    def __init__(
        self,
        semantic_retriever: Optional[SemanticRetriever] = None,
        bm25_retriever: Optional[BM25Retriever] = None,
        reranker: Optional[CrossEncoderReranker] = None,
    ) -> None:
        self.semantic = semantic_retriever or SemanticRetriever()
        self.bm25 = bm25_retriever or BM25Retriever.get_instance()
        self.reranker = reranker or CrossEncoderReranker.get_instance()

    def retrieve(
        self,
        query: str,
        top_k: Optional[int] = None,
        semantic_k: Optional[int] = None,
        bm25_k: Optional[int] = None,
        rrf_k: Optional[int] = None,
        semantic_weight: Optional[float] = None,
        bm25_weight: Optional[float] = None,
        category: Optional[str] = None,
        publication_year: Optional[str] = None,
        use_reranker: bool = True,
    ) -> Dict[str, Any]:
        """Execute full hybrid search and return ranked passages plus stage diagnostics."""
        final_k = top_k or settings.retrieval_top_k
        sem_k = semantic_k or settings.retrieval_semantic_k
        lex_k = bm25_k or settings.retrieval_bm25_k
        k_rrf = rrf_k or settings.retrieval_rrf_k
        w_sem = semantic_weight if semantic_weight is not None else settings.retrieval_semantic_weight
        w_bm25 = bm25_weight if bm25_weight is not None else settings.retrieval_bm25_weight

        sem_results = self.semantic.search(
            query=query,
            top_k=sem_k,
            category=category,
            publication_year=publication_year,
        )
        bm25_results = self.bm25.search(
            query=query,
            top_k=lex_k,
            category=category,
            publication_year=publication_year,
        )

        merged: Dict[str, Dict[str, Any]] = {}

        for rank, item in enumerate(sem_results, start=1):
            cid = item["chunk_id"]
            entry = merged.setdefault(
                cid,
                {
                    "chunk_id": cid,
                    "text": item["text"],
                    "metadata": item["metadata"],
                    "semantic_score": 0.0,
                    "bm25_score": 0.0,
                    "semantic_rank": None,
                    "bm25_rank": None,
                    "rrf_score": 0.0,
                },
            )
            entry["semantic_score"] = item["semantic_score"]
            entry["semantic_rank"] = rank
            entry["rrf_score"] += w_sem * (1.0 / (k_rrf + rank))

        for rank, item in enumerate(bm25_results, start=1):
            cid = item["chunk_id"]
            entry = merged.setdefault(
                cid,
                {
                    "chunk_id": cid,
                    "text": item["text"],
                    "metadata": item["metadata"],
                    "semantic_score": 0.0,
                    "bm25_score": 0.0,
                    "semantic_rank": None,
                    "bm25_rank": None,
                    "rrf_score": 0.0,
                },
            )
            entry["bm25_score"] = item["bm25_score"]
            entry["bm25_rank"] = rank
            entry["rrf_score"] += w_bm25 * (1.0 / (k_rrf + rank))

        fused = sorted(merged.values(), key=lambda x: x["rrf_score"], reverse=True)
        for item in fused:
            item["rrf_score"] = round(item["rrf_score"], 6)

        if use_reranker:
            rerank_pool = fused[: max(final_k * 2, 16)]
            final_results = self.reranker.rerank(query=query, candidates=rerank_pool, top_k=final_k)
        else:
            final_results = fused[:final_k]
            for item in final_results:
                item["rerank_score"] = item["rrf_score"]
                item["reranker_used"] = False

        return {
            "query": query,
            "results": final_results,
            "stats": {
                "semantic_hits": len(sem_results),
                "bm25_hits": len(bm25_results),
                "fused_candidates": len(fused),
                "returned": len(final_results),
                "reranker_used": any(r.get("reranker_used") for r in final_results),
            },
        }
