"""NASA NTRS ingestion, library browsing, PDF serving, and stats routes."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.config import RESEARCH_CATEGORIES, settings
from backend.database.database import db_session, get_db
from backend.database.models import Document, IngestionJob, ResearchHistory
from backend.embeddings.vector_store import get_vector_store
from backend.ingestion.chunker import DocumentChunker
from backend.ingestion.nasa_client import NTRSClient
from backend.ingestion.pdf_extractor import PDFExtractor
from backend.ingestion.pipeline import IngestionPipeline, export_manifest_files
from backend.retrieval.bm25_search import BM25Retriever

router = APIRouter(prefix="/api/nasa", tags=["NASA NTRS & Library"])

_INGEST_LOCK = threading.Lock()


class IngestRequest(BaseModel):
    categories: List[str] = Field(default_factory=lambda: list(RESEARCH_CATEGORIES.keys()))
    target_documents: int = Field(default=45, ge=5, le=150)
    force_reindex: bool = False


def _run_ingest_background(job_id: int, req: IngestRequest) -> None:
    with _INGEST_LOCK:
        pipeline = IngestionPipeline()
        pipeline.run_collection(
            categories=req.categories,
            target_documents=req.target_documents,
            job_id=job_id,
            force_reindex=req.force_reindex,
        )


@router.get("/health")
def check_nasa_health() -> Dict[str, Any]:
    client = NTRSClient()
    ntrs_ok = False
    ntrs_detail: Any = None
    try:
        ntrs_detail = client.health()
        ntrs_ok = True
    except Exception as exc:
        ntrs_detail = str(exc)

    vs = get_vector_store()
    return {
        "ntrs_api_reachable": ntrs_ok,
        "ntrs_detail": ntrs_detail,
        "vector_store_backend": settings.vector_store_backend,
        "indexed_vectors": vs.count(),
        "bm25_chunks": BM25Retriever.get_instance().chunk_count,
    }


@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)) -> Dict[str, Any]:
    total_discovered = db.query(func.count(Document.id)).scalar() or 0
    downloaded = db.query(func.count(Document.id)).filter(Document.download_status == "downloaded").scalar() or 0
    processed = (
        db.query(func.count(Document.id))
        .filter(Document.processing_status.in_(["indexed", "chunked", "extracted"]))
        .scalar()
        or 0
    )
    indexed_docs = db.query(func.count(Document.id)).filter(Document.processing_status == "indexed").scalar() or 0
    failed = (
        db.query(func.count(Document.id))
        .filter(
            (Document.download_status.in_(["download_failed", "no_pdf"]))
            | (Document.processing_status.in_(["failed", "extraction_failed", "indexing_failed"]))
        )
        .scalar()
        or 0
    )
    total_chunks = db.query(func.coalesce(func.sum(Document.chunk_count), 0)).scalar() or 0

    vs = get_vector_store()
    indexed_embeddings = vs.count()

    cat_rows = (
        db.query(Document.category, func.count(Document.id), func.coalesce(func.sum(Document.chunk_count), 0))
        .group_by(Document.category)
        .all()
    )
    cat_map = {cat: {"documents": int(cnt), "chunks": int(ch)} for cat, cnt, ch in cat_rows}
    category_distribution = [
        {
            "category": cat,
            "documents": cat_map.get(cat, {}).get("documents", 0),
            "chunks": cat_map.get(cat, {}).get("chunks", 0),
        }
        for cat in RESEARCH_CATEGORIES.keys()
    ]

    year_rows = (
        db.query(Document.publication_year, func.count(Document.id))
        .filter(Document.publication_year != "")
        .group_by(Document.publication_year)
        .order_by(Document.publication_year.asc())
        .all()
    )
    year_distribution = [{"year": y, "documents": int(c)} for y, c in year_rows]

    recent_jobs = db.query(IngestionJob).order_by(IngestionJob.id.desc()).limit(5).all()
    recent_questions = db.query(ResearchHistory).order_by(ResearchHistory.id.desc()).limit(6).all()

    return {
        "counts": {
            "discovered": int(total_discovered),
            "downloaded": int(downloaded),
            "processed": int(processed),
            "indexed_documents": int(indexed_docs),
            "failed": int(failed),
            "total_chunks": int(total_chunks),
            "indexed_embeddings": int(indexed_embeddings),
        },
        "category_distribution": category_distribution,
        "year_distribution": year_distribution,
        "recent_jobs": [
            {
                "id": j.id,
                "status": j.status,
                "target_documents": j.target_documents,
                "discovered_count": j.discovered_count,
                "downloaded_count": j.downloaded_count,
                "processed_count": j.processed_count,
                "indexed_count": j.indexed_count,
                "failed_count": j.failed_count,
                "current_step": j.current_step,
                "started_at": j.started_at.isoformat() if j.started_at else None,
                "finished_at": j.finished_at.isoformat() if j.finished_at else None,
            }
            for j in recent_jobs
        ],
        "recent_questions": [
            {
                "id": q.id,
                "question": q.question,
                "module": q.module,
                "llm_provider_used": q.llm_provider_used,
                "created_at": q.created_at.isoformat() if q.created_at else None,
            }
            for q in recent_questions
        ],
    }


@router.post("/ingest")
def start_ingestion(req: IngestRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)) -> Dict[str, Any]:
    active = db.query(IngestionJob).filter(IngestionJob.status == "running").first()
    if active:
        raise HTTPException(status_code=409, detail=f"Ingestion job #{active.id} is already running.")

    job = IngestionJob(
        status="queued",
        categories_json=json.dumps(req.categories),
        target_documents=req.target_documents,
        current_step="Queued for NASA NTRS search",
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    background_tasks.add_task(_run_ingest_background, job.id, req)
    return {"job_id": job.id, "status": job.status, "message": "NASA NTRS collection job started."}


@router.get("/jobs")
def list_ingestion_jobs(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    jobs = db.query(IngestionJob).order_by(IngestionJob.id.desc()).limit(20).all()
    return [
        {
            "id": j.id,
            "status": j.status,
            "categories": json.loads(j.categories_json or "[]"),
            "target_documents": j.target_documents,
            "discovered_count": j.discovered_count,
            "downloaded_count": j.downloaded_count,
            "processed_count": j.processed_count,
            "indexed_count": j.indexed_count,
            "failed_count": j.failed_count,
            "skipped_count": j.skipped_count,
            "current_step": j.current_step,
            "error_message": j.error_message,
            "started_at": j.started_at.isoformat() if j.started_at else None,
            "finished_at": j.finished_at.isoformat() if j.finished_at else None,
        }
        for j in jobs
    ]


@router.get("/documents")
def list_documents(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    year: Optional[str] = Query(default=None),
    author: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    query = db.query(Document)
    if category and category.lower() != "all":
        query = query.filter(Document.category == category)
    if year and year.lower() != "all":
        query = query.filter(Document.publication_year == year)
    if author:
        query = query.filter(Document.authors.ilike(f"%{author}%"))
    if status and status.lower() != "all":
        query = query.filter(Document.processing_status == status)
    if q:
        like_term = f"%{q}%"
        query = query.filter(
            Document.title.ilike(like_term)
            | Document.abstract.ilike(like_term)
            | Document.nasa_id.ilike(like_term)
            | Document.keywords.ilike(like_term)
        )

    docs = query.order_by(Document.publication_year.desc(), Document.id.desc()).limit(limit).all()
    years = sorted({r[0] for r in db.query(Document.publication_year).all() if r[0]}, reverse=True)

    return {
        "total": len(docs),
        "available_years": years,
        "available_categories": list(RESEARCH_CATEGORIES.keys()),
        "documents": [
            {
                "nasa_id": d.nasa_id,
                "title": d.title,
                "authors": d.authors,
                "publication_year": d.publication_year,
                "abstract": d.abstract,
                "category": d.category,
                "sti_type": d.sti_type,
                "center": d.center,
                "report_numbers": d.report_numbers,
                "source_url": d.source_url,
                "pdf_url": d.pdf_url,
                "has_local_pdf": bool(d.local_pdf_path and Path(d.local_pdf_path).exists()),
                "page_count": d.page_count,
                "empty_pages_count": d.empty_pages_count,
                "is_scanned_suspect": d.is_scanned_suspect,
                "chunk_count": d.chunk_count,
                "download_status": d.download_status,
                "processing_status": d.processing_status,
                "error_message": d.error_message,
            }
            for d in docs
        ],
    }


@router.get("/documents/{nasa_id}")
def get_document_detail(nasa_id: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    doc = db.query(Document).filter(Document.nasa_id == nasa_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail=f"NASA document {nasa_id} not found")

    text_preview = ""
    if doc.extracted_text_path and Path(doc.extracted_text_path).exists():
        text_preview = Path(doc.extracted_text_path).read_text(encoding="utf-8", errors="ignore")[:6000]

    return {
        "nasa_id": doc.nasa_id,
        "title": doc.title,
        "authors": doc.authors,
        "publication_year": doc.publication_year,
        "abstract": doc.abstract,
        "category": doc.category,
        "sti_type": doc.sti_type,
        "center": doc.center,
        "report_numbers": doc.report_numbers,
        "keywords": doc.keywords,
        "source_url": doc.source_url,
        "pdf_url": doc.pdf_url,
        "has_local_pdf": bool(doc.local_pdf_path and Path(doc.local_pdf_path).exists()),
        "page_count": doc.page_count,
        "empty_pages_count": doc.empty_pages_count,
        "is_scanned_suspect": doc.is_scanned_suspect,
        "chunk_count": doc.chunk_count,
        "download_status": doc.download_status,
        "processing_status": doc.processing_status,
        "error_message": doc.error_message,
        "text_preview": text_preview,
    }


@router.get("/documents/{nasa_id}/pdf")
def serve_document_pdf(nasa_id: str, db: Session = Depends(get_db)) -> FileResponse:
    doc = db.query(Document).filter(Document.nasa_id == nasa_id).first()
    if not doc or not doc.local_pdf_path:
        raise HTTPException(status_code=404, detail="Local NASA PDF not available")
    pdf_path = Path(doc.local_pdf_path)
    if not pdf_path.exists():
        raise HTTPException(status_code=404, detail="PDF file missing from disk")
    return FileResponse(
        path=str(pdf_path),
        media_type="application/pdf",
        filename=pdf_path.name,
        headers={"Content-Disposition": f'inline; filename="{pdf_path.name}"'},
    )


@router.delete("/documents/{nasa_id}")
def delete_document(nasa_id: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    doc = db.query(Document).filter(Document.nasa_id == nasa_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail=f"Document {nasa_id} not found")

    vs = get_vector_store()
    deleted_vectors = vs.delete_document(nasa_id)

    for p_str in (doc.chunks_file_path, doc.extracted_text_path, doc.local_pdf_path):
        if p_str:
            Path(p_str).unlink(missing_ok=True)

    db.delete(doc)
    db.commit()
    BM25Retriever.get_instance().rebuild()
    export_manifest_files()
    return {"deleted_nasa_id": nasa_id, "deleted_vectors": deleted_vectors}


@router.post("/documents/{nasa_id}/reindex")
def reindex_document(nasa_id: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    doc = db.query(Document).filter(Document.nasa_id == nasa_id).first()
    if not doc or not doc.local_pdf_path or not Path(doc.local_pdf_path).exists():
        raise HTTPException(status_code=404, detail="Local PDF required to re-index document")

    meta = {
        "nasa_id": doc.nasa_id,
        "title": doc.title,
        "authors": doc.authors,
        "publication_year": doc.publication_year,
        "abstract": doc.abstract,
        "category": doc.category,
        "source_url": doc.source_url,
    }
    extractor = PDFExtractor()
    ext = extractor.extract(Path(doc.local_pdf_path), meta)
    if not ext.success:
        raise HTTPException(status_code=500, detail=ext.error_message)

    chunker = DocumentChunker()
    chunks = chunker.chunk_document(ext.pages, meta)
    vs = get_vector_store()
    indexed = vs.upsert_chunks(chunks, document_checksum=doc.checksum_sha256, force=True)

    doc.extracted_text_path = ext.extracted_text_path
    doc.page_count = ext.page_count
    doc.empty_pages_count = ext.empty_pages_count
    doc.is_scanned_suspect = ext.is_scanned_suspect
    doc.chunk_count = len(chunks)
    doc.processing_status = "indexed" if indexed > 0 else "extraction_failed"
    db.commit()

    BM25Retriever.get_instance().rebuild()
    return {"nasa_id": nasa_id, "chunks": len(chunks), "indexed_vectors": indexed}
