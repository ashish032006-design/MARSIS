"""System settings and configuration status routes (non-secret)."""

from __future__ import annotations

from typing import Any, Dict, Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field

from backend.config import settings
from backend.rag.llm_provider import LLMProviderManager

router = APIRouter(prefix="/api/settings", tags=["System Settings"])


class SettingsUpdateRequest(BaseModel):
    retrieval_top_k: Optional[int] = Field(default=None, ge=1, le=20)
    retrieval_semantic_weight: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    retrieval_bm25_weight: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    llm_provider: Optional[str] = None
    ntrs_target_documents: Optional[int] = Field(default=None, ge=5, le=150)


@router.get("")
def get_settings_status() -> Dict[str, Any]:
    llm_status = LLMProviderManager().resolve_status()
    return {
        "llm_status": llm_status.__dict__,
        "config": {
            "ntrs_base_url": settings.ntrs_base_url,
            "ntrs_target_documents": settings.ntrs_target_documents,
            "ntrs_request_delay_sec": settings.ntrs_request_delay_sec,
            "chunk_size_tokens": settings.chunk_size_tokens,
            "chunk_overlap_tokens": settings.chunk_overlap_tokens,
            "embedding_model": settings.embedding_model,
            "reranker_model": settings.reranker_model,
            "vector_store_backend": settings.vector_store_backend,
            "retrieval_semantic_k": settings.retrieval_semantic_k,
            "retrieval_bm25_k": settings.retrieval_bm25_k,
            "retrieval_rrf_k": settings.retrieval_rrf_k,
            "retrieval_top_k": settings.retrieval_top_k,
            "retrieval_semantic_weight": settings.retrieval_semantic_weight,
            "retrieval_bm25_weight": settings.retrieval_bm25_weight,
            "llm_provider": settings.llm_provider,
            "deepseek_configured": bool(settings.deepseek_api_key),
            "openai_configured": bool(settings.openai_api_key),
            "ollama_base_url": settings.ollama_base_url,
            "ollama_model": settings.ollama_model,
        },
    }


@router.post("")
def update_runtime_settings(req: SettingsUpdateRequest) -> Dict[str, Any]:
    if req.retrieval_top_k is not None:
        settings.retrieval_top_k = req.retrieval_top_k
    if req.retrieval_semantic_weight is not None:
        settings.retrieval_semantic_weight = req.retrieval_semantic_weight
    if req.retrieval_bm25_weight is not None:
        settings.retrieval_bm25_weight = req.retrieval_bm25_weight
    if req.llm_provider is not None:
        settings.llm_provider = req.llm_provider
    if req.ntrs_target_documents is not None:
        settings.ntrs_target_documents = req.ntrs_target_documents

    return get_settings_status()
