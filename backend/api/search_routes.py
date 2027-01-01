"""Hybrid search, research gap analysis, and scientific knowledge explorer routes."""

from __future__ import annotations

from typing import Any, Dict, Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field

from backend.modules.base import analyze_research_gaps, build_knowledge_graph
from backend.retrieval.hybrid_search import HybridRetriever

router = APIRouter(prefix="/api/search", tags=["Hybrid Search & Knowledge Explorer"])


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=1000)
    top_k: int = Field(default=10, ge=1, le=30)
    category: Optional[str] = None
    publication_year: Optional[str] = None
    use_reranker: bool = True


@router.post("")
def hybrid_search(req: SearchRequest) -> Dict[str, Any]:
    retriever = HybridRetriever()
    return retriever.retrieve(
        query=req.query,
        top_k=req.top_k,
        category=req.category,
        publication_year=req.publication_year,
        use_reranker=req.use_reranker,
    )


@router.get("/gaps")
def get_research_gaps() -> Dict[str, Any]:
    return analyze_research_gaps()


@router.get("/knowledge-graph")
def get_knowledge_graph() -> Dict[str, Any]:
    return build_knowledge_graph()
