"""End-to-end NASA NTRS research collection, PDF processing, chunking, and indexing pipeline."""

from __future__ import annotations

import csv
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from backend.config import RESEARCH_CATEGORIES, settings
from backend.database.database import db_session, init_db
from backend.database.models import Document, IngestionJob
from backend.embeddings.vector_store import VectorStoreBase, get_vector_store
from backend.ingestion.chunker import DocumentChunker
from backend.ingestion.nasa_client import NTRSClient
from backend.ingestion.pdf_downloader import PDFDownloader
from backend.ingestion.pdf_extractor import PDFExtractor
from backend.logging_config import logger
from backend.retrieval.bm25_search import BM25Retriever


def export_manifest_files() -> Dict[str, str]:
    """Write data/metadata/manifest.json and manifest.csv from SQLite Document records."""
    settings.ensure_directories()
    json_path = settings.metadata_dir / "manifest.json"
    csv_path = settings.metadata_dir / "manifest.csv"

    with db_session() as db:
        docs = db.query(Document).order_by(Document.category, Document.nasa_id).all()
        rows: List[Dict[str, Any]] = []
        for d in docs:
            rows.append(
                {
                    "nasa_id": d.nasa_id,
                    "title": d.title,
                    "authors": d.authors,
                    "publication_year": d.publication_year,
                    "category": d.category,
                    "search_keyword": d.search_keyword,
                    "sti_type": d.sti_type,
                    "center": d.center,
                    "report_numbers": d.report_numbers,
                    "source_url": d.source_url,
                    "pdf_url": d.pdf_url,
                    "pdf_filename": d.pdf_filename,
                    "local_pdf_path": d.local_pdf_path,
                    "extracted_text_path": d.extracted_text_path,
                    "checksum_sha256": d.checksum_sha256,
                    "file_size_bytes": d.file_size_bytes,
                    "page_count": d.page_count,
                    "empty_pages_count": d.empty_pages_count,
                    "is_scanned_suspect": d.is_scanned_suspect,
                    "chunk_count": d.chunk_count,
                    "download_status": d.download_status,
                    "processing_status": d.processing_status,
                    "error_message": d.error_message,
                    "abstract": d.abstract,
                }
            )

    json_path.write_text(json.dumps(rows, indent=2, ensure_ascii=False), encoding="utf-8")
    if rows:
        fieldnames = list(rows[0].keys())
        with csv_path.open("w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(rows)
    else:
        csv_path.write_text("nasa_id,title,category,download_status,processing_status\n", encoding="utf-8")

    return {"manifest_json": str(json_path), "manifest_csv": str(csv_path)}


class IngestionPipeline:
    """Coordinates NTRS search, download, extraction, chunking, and vector/BM25 indexing."""

    def __init__(
        self,
        ntrs_client: Optional[NTRSClient] = None,
        downloader: Optional[PDFDownloader] = None,
        extractor: Optional[PDFExtractor] = None,
        chunker: Optional[DocumentChunker] = None,
        vector_store: Optional[VectorStoreBase] = None,
    ) -> None:
        init_db()
        self.ntrs = ntrs_client or NTRSClient()
        self.downloader = downloader or PDFDownloader()
        self.extractor = extractor or PDFExtractor()
        self.chunker = chunker or DocumentChunker()
        self.vector_store = vector_store or get_vector_store()

    def _update_job(self, job_id: Optional[int], **fields: Any) -> None:
        if job_id is None:
            return
        with db_session() as db:
            job = db.query(IngestionJob).filter(IngestionJob.id == job_id).first()
            if job:
                for k, v in fields.items():
                    setattr(job, k, v)

    def run_collection(
        self,
        categories: Optional[List[str]] = None,
        target_documents: Optional[int] = None,
        job_id: Optional[int] = None,
        force_reindex: bool = False,
    ) -> Dict[str, Any]:
        """Discover, download, extract, chunk, and index authentic NASA NTRS reports."""
        selected_cats = categories or list(RESEARCH_CATEGORIES.keys())
        target = target_documents or settings.ntrs_target_documents
        per_cat_quota = max(1, (target + len(selected_cats) - 1) // len(selected_cats))

        self._update_job(
            job_id,
            status="running",
            current_step="Verifying NASA NTRS API connectivity",
            target_documents=target,
        )

        # 1. Verify NTRS health
        try:
            health = self.ntrs.health()
            logger.info("NTRS API health check: %s", health)
        except Exception as exc:
            msg = f"NASA NTRS API unreachable: {exc}"
            logger.error(msg)
            self._update_job(
                job_id,
                status="failed",
                error_message=msg,
                current_step="Failed NTRS health check",
                finished_at=datetime.now(timezone.utc),
            )
            return {"status": "failed", "error": msg}

        discovered_records: List[Dict[str, Any]] = []
        with db_session() as db:
            existing_ids = {row[0] for row in db.query(Document.nasa_id).all()}
            existing_checksums = {
                row[0] for row in db.query(Document.checksum_sha256).all() if row[0]
            }

        seen_in_run: set[str] = set()

        # 2. Discover citations across categories and keywords
        for cat in selected_cats:
            keywords = RESEARCH_CATEGORIES.get(cat, [cat])
            cat_collected = 0
            for kw in keywords:
                if len(discovered_records) >= target or cat_collected >= per_cat_quota:
                    break
                self._update_job(job_id, current_step=f"Searching NTRS: {cat} -> {kw}")
                page_from = 0
                page_size = 15
                while cat_collected < per_cat_quota and len(discovered_records) < target and page_from < 45:
                    try:
                        resp = self.ntrs.search_citations(
                            query=kw,
                            size=page_size,
                            from_idx=page_from,
                            public_only=True,
                            with_document=True,
                        )
                    except Exception as exc:
                        logger.warning("NTRS search failed for '%s': %s", kw, exc)
                        break

                    results = resp.get("results") or []
                    if not results:
                        break

                    for raw in results:
                        nasa_id = str(raw.get("id", "")).strip()
                        if not nasa_id or nasa_id in seen_in_run:
                            continue
                        seen_in_run.add(nasa_id)
                        norm = self.ntrs.normalize_citation(raw, category=cat, search_keyword=kw)
                        # Prefer records with PDF links
                        if not norm["pdf_url"]:
                            self._upsert_failed_discovery(norm, "no_pdf", "No public PDF download link available")
                            continue

                        discovered_records.append(norm)
                        cat_collected += 1
                        if cat_collected >= per_cat_quota or len(discovered_records) >= target:
                            break

                    page_from += page_size
                    if len(results) < page_size:
                        break

        discovered_count = len(discovered_records)
        downloaded_count = 0
        processed_count = 0
        indexed_count = 0
        failed_count = 0
        skipped_count = 0

        self._update_job(
            job_id,
            discovered_count=discovered_count,
            current_step=f"Processing {discovered_count} discovered NASA reports",
        )

        # 3. Download, Extract, Clean, Chunk, and Index
        for idx, meta in enumerate(discovered_records, start=1):
            nasa_id = meta["nasa_id"]
            self._update_job(
                job_id,
                current_step=f"[{idx}/{discovered_count}] Downloading & indexing NASA {nasa_id}",
                downloaded_count=downloaded_count,
                processed_count=processed_count,
                indexed_count=indexed_count,
                failed_count=failed_count,
                skipped_count=skipped_count,
            )

            # Skip if already indexed in DB and not forcing reindex
            if not force_reindex and nasa_id in existing_ids:
                with db_session() as db:
                    existing_doc = db.query(Document).filter(Document.nasa_id == nasa_id).first()
                    if existing_doc and existing_doc.processing_status == "indexed":
                        skipped_count += 1
                        continue

            dl_res = self.downloader.download_pdf(
                nasa_id=nasa_id,
                pdf_url=meta["pdf_url"],
                category=meta["category"],
                existing_checksums=existing_checksums,
            )

            if dl_res.status == "skipped_duplicate":
                skipped_count += 1
                self._save_doc_state(meta, download_status="skipped_duplicate", processing_status="skipped", error_message=dl_res.error_message)
                continue

            if dl_res.status != "downloaded":
                failed_count += 1
                self._save_doc_state(
                    meta,
                    download_status=dl_res.status,
                    processing_status="failed",
                    error_message=dl_res.error_message,
                )
                continue

            downloaded_count += 1
            if dl_res.checksum_sha256:
                existing_checksums.add(dl_res.checksum_sha256)

            # Extract text via PyMuPDF
            ext_res = self.extractor.extract(Path(dl_res.local_path), meta)
            if not ext_res.success:
                failed_count += 1
                self._save_doc_state(
                    meta,
                    local_pdf_path=dl_res.local_path,
                    checksum_sha256=dl_res.checksum_sha256,
                    file_size_bytes=dl_res.file_size_bytes,
                    download_status="downloaded",
                    processing_status="extraction_failed",
                    error_message=ext_res.error_message,
                )
                continue

            processed_count += 1
            # Chunk document
            chunks = self.chunker.chunk_document(ext_res.pages, meta)
            chunks_file = str(self.chunker.output_dir / f"{nasa_id}_chunks.json")

            if not chunks:
                failed_count += 1
                self._save_doc_state(
                    meta,
                    local_pdf_path=dl_res.local_path,
                    extracted_text_path=ext_res.extracted_text_path,
                    checksum_sha256=dl_res.checksum_sha256,
                    file_size_bytes=dl_res.file_size_bytes,
                    page_count=ext_res.page_count,
                    empty_pages_count=ext_res.empty_pages_count,
                    is_scanned_suspect=ext_res.is_scanned_suspect,
                    chunk_count=0,
                    download_status="downloaded",
                    processing_status="extraction_failed",
                    error_message="No readable text chunks extracted (likely scanned PDF without embedded text)",
                )
                continue

            # Embed and index in ChromaDB
            try:
                self.vector_store.upsert_chunks(
                    chunks,
                    document_checksum=dl_res.checksum_sha256,
                    force=force_reindex,
                )
                indexed_count += 1
                self._save_doc_state(
                    meta,
                    local_pdf_path=dl_res.local_path,
                    extracted_text_path=ext_res.extracted_text_path,
                    chunks_file_path=chunks_file,
                    checksum_sha256=dl_res.checksum_sha256,
                    file_size_bytes=dl_res.file_size_bytes,
                    page_count=ext_res.page_count,
                    empty_pages_count=ext_res.empty_pages_count,
                    is_scanned_suspect=ext_res.is_scanned_suspect,
                    chunk_count=len(chunks),
                    download_status="downloaded",
                    processing_status="indexed",
                    error_message="",
                )
            except Exception as exc:
                failed_count += 1
                logger.error("Vector indexing failed for %s: %s", nasa_id, exc)
                self._save_doc_state(
                    meta,
                    local_pdf_path=dl_res.local_path,
                    extracted_text_path=ext_res.extracted_text_path,
                    chunks_file_path=chunks_file,
                    checksum_sha256=dl_res.checksum_sha256,
                    file_size_bytes=dl_res.file_size_bytes,
                    page_count=ext_res.page_count,
                    empty_pages_count=ext_res.empty_pages_count,
                    is_scanned_suspect=ext_res.is_scanned_suspect,
                    chunk_count=len(chunks),
                    download_status="downloaded",
                    processing_status="indexing_failed",
                    error_message=str(exc),
                )

        # 4. Rebuild BM25 index and export manifest
        BM25Retriever.get_instance().rebuild()
        manifests = export_manifest_files()

        self._update_job(
            job_id,
            status="completed",
            discovered_count=discovered_count,
            downloaded_count=downloaded_count,
            processed_count=processed_count,
            indexed_count=indexed_count,
            failed_count=failed_count,
            skipped_count=skipped_count,
            current_step="Collection and indexing completed",
            finished_at=datetime.now(timezone.utc),
        )

        summary = {
            "status": "completed",
            "discovered": discovered_count,
            "downloaded": downloaded_count,
            "processed": processed_count,
            "indexed": indexed_count,
            "failed": failed_count,
            "skipped": skipped_count,
            "vector_count": self.vector_store.count(),
            **manifests,
        }
        logger.info("Ingestion run finished: %s", summary)
        return summary

    def _upsert_failed_discovery(self, meta: Dict[str, Any], dl_status: str, err: str) -> None:
        self._save_doc_state(
            meta,
            download_status=dl_status,
            processing_status="skipped",
            error_message=err,
        )

    def _save_doc_state(self, meta: Dict[str, Any], **updates: Any) -> None:
        with db_session() as db:
            doc = db.query(Document).filter(Document.nasa_id == meta["nasa_id"]).first()
            if doc is None:
                doc = Document(
                    nasa_id=meta["nasa_id"],
                    title=meta["title"],
                    authors=meta.get("authors", ""),
                    publication_year=meta.get("publication_year", ""),
                    abstract=meta.get("abstract", ""),
                    category=meta["category"],
                    search_keyword=meta.get("search_keyword", ""),
                    sti_type=meta.get("sti_type", ""),
                    center=meta.get("center", ""),
                    report_numbers=meta.get("report_numbers", ""),
                    keywords=meta.get("keywords", ""),
                    source_url=meta.get("source_url", ""),
                    pdf_url=meta.get("pdf_url", ""),
                    pdf_filename=meta.get("pdf_filename", ""),
                )
                db.add(doc)
            for k, v in updates.items():
                setattr(doc, k, v)
            doc.updated_at = datetime.now(timezone.utc)
