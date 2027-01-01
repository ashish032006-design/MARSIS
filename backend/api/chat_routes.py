"""Chat, streaming RAG Q&A, research history, comparison, and summarization routes."""

from __future__ import annotations

import json
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.database.database import get_db
from backend.database.models import ResearchHistory
from backend.rag.rag_pipeline import RAGPipeline

router = APIRouter(prefix="/api/chat", tags=["AI Research Assistant"])


class AskRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=2000)
    module: str = "Research Assistant"
    category_filter: Optional[str] = None
    publication_year: Optional[str] = None
    top_k: int = Field(default=8, ge=1, le=20)
    use_reranker: bool = True
    provider_override: Optional[str] = None


class CompareRequest(BaseModel):
    nasa_ids: List[str] = Field(..., min_length=2, max_length=4)
    focus_topic: str = "engineering approaches, key findings, proposed technologies, and limitations"


@router.post("/ask")
def ask_research_question(req: AskRequest) -> Dict[str, Any]:
    rag = RAGPipeline()
    return rag.answer_question(
        question=req.question,
        module=req.module,
        category_filter=req.category_filter,
        publication_year=req.publication_year,
        top_k=req.top_k,
        use_reranker=req.use_reranker,
        provider_override=req.provider_override,
    )


@router.post("/ask/stream")
def stream_research_question(req: AskRequest) -> StreamingResponse:
    rag = RAGPipeline()
    generator = rag.stream_question(
        question=req.question,
        module=req.module,
        category_filter=req.category_filter,
        publication_year=req.publication_year,
        top_k=req.top_k,
        use_reranker=req.use_reranker,
        provider_override=req.provider_override,
    )
    return StreamingResponse(generator, media_type="text/event-stream")


@router.get("/history")
def get_research_history(limit: int = 30, db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    rows = db.query(ResearchHistory).order_by(ResearchHistory.id.desc()).limit(limit).all()
    return [
        {
            "id": r.id,
            "question": r.question,
            "module": r.module,
            "category_filter": r.category_filter,
            "answer": r.answer,
            "citations": json.loads(r.citations_json or "[]"),
            "retrieved_chunks": json.loads(r.retrieved_chunks_json or "[]"),
            "llm_provider_used": r.llm_provider_used,
            "confidence_note": r.confidence_note,
            "latency_ms": r.latency_ms,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]


@router.delete("/history/{history_id}")
def delete_history_item(history_id: int, db: Session = Depends(get_db)) -> Dict[str, Any]:
    row = db.query(ResearchHistory).filter(ResearchHistory.id == history_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="History entry not found")
    db.delete(row)
    db.commit()
    return {"deleted_id": history_id}


@router.post("/compare")
def compare_nasa_reports(req: CompareRequest) -> Dict[str, Any]:
    rag = RAGPipeline()
    return rag.compare_documents(nasa_ids=req.nasa_ids, focus_topic=req.focus_topic)


@router.post("/summarize/{nasa_id}")
def summarize_nasa_report(nasa_id: str) -> Dict[str, Any]:
    rag = RAGPipeline()
    result = rag.summarize_document(nasa_id)
    if result.get("error"):
        raise HTTPException(status_code=404, detail=result["error"])
    return result
