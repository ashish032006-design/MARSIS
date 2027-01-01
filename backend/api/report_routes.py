"""Downloadable PDF research report generation and retrieval routes."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.database.database import get_db
from backend.database.models import GeneratedReport, ResearchHistory
from backend.rag.rag_pipeline import RAGPipeline
from backend.reports.pdf_generator import generate_research_pdf

router = APIRouter(prefix="/api/reports", tags=["Report Generator"])


class GenerateReportRequest(BaseModel):
    title: Optional[str] = None
    question: Optional[str] = None
    history_id: Optional[int] = None
    category_filter: Optional[str] = None
    limitations: str = ""


@router.post("/generate")
def create_pdf_report(req: GenerateReportRequest, db: Session = Depends(get_db)) -> Dict[str, Any]:
    if req.history_id is not None:
        hist = db.query(ResearchHistory).filter(ResearchHistory.id == req.history_id).first()
        if not hist:
            raise HTTPException(status_code=404, detail="Referenced history entry not found")
        question = hist.question
        answer = hist.answer
        citations = json.loads(hist.citations_json or "[]")
        title = req.title or f"MARSIS Research Report: {question[:72]}"
    elif req.question:
        rag = RAGPipeline()
        res = rag.answer_question(
            question=req.question,
            module="Report Generator",
            category_filter=req.category_filter,
        )
        question = req.question
        answer = res["answer"]
        citations = res["citations"]
        title = req.title or f"MARSIS Research Report: {question[:72]}"
    else:
        raise HTTPException(status_code=400, detail="Provide either 'history_id' or 'question'.")

    return generate_research_pdf(
        title=title,
        question=question,
        answer=answer,
        citations=citations,
        limitations=req.limitations,
    )


@router.get("/list")
def list_generated_reports(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    rows = db.query(GeneratedReport).order_by(GeneratedReport.id.desc()).limit(30).all()
    return [
        {
            "id": r.id,
            "title": r.title,
            "question": r.question,
            "filename": Path(r.file_path).name,
            "source_count": r.source_count,
            "exists": Path(r.file_path).exists(),
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]


@router.get("/{report_id}/download")
def download_generated_report(report_id: int, db: Session = Depends(get_db)) -> FileResponse:
    rec = db.query(GeneratedReport).filter(GeneratedReport.id == report_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Report not found")
    path = Path(rec.file_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Generated PDF file is missing")
    return FileResponse(
        path=str(path),
        media_type="application/pdf",
        filename=path.name,
    )
