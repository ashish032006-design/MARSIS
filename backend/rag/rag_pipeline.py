"""Grounded RAG pipeline connecting Hybrid Retrieval, Reranking, LangChain LLMs, and Citations."""

from __future__ import annotations

import json
import re
import time
from typing import Any, Dict, Iterator, List, Optional

from backend.database.database import db_session
from backend.database.models import Document, ResearchHistory
from backend.logging_config import logger
from backend.rag.llm_provider import LLMProviderManager, LLMStatus
from backend.rag.prompts import (
    COMPARE_SYSTEM_PROMPT,
    RAG_SYSTEM_PROMPT,
    RAG_USER_TEMPLATE,
    SUMMARY_SYSTEM_PROMPT,
)
from backend.retrieval.hybrid_search import HybridRetriever


def _extract_key_sentences(text: str, query: str, max_sentences: int = 3) -> str:
    """Select the highest-overlap sentences from a NASA passage for extractive mode."""
    q_words = set(re.findall(r"[a-zA-Z0-9]{3,}", query.lower()))
    sentences = re.split(r"(?<=[.!?])\s+", text.replace("\n", " ").strip())
    scored: List[tuple[int, str]] = []
    for s in sentences:
        s_clean = s.strip()
        if len(s_clean) < 30:
            continue
        words = set(re.findall(r"[a-zA-Z0-9]{3,}", s_clean.lower()))
        overlap = len(q_words & words)
        scored.append((overlap, s_clean))
    scored.sort(key=lambda pair: pair[0], reverse=True)
    chosen = [s for _, s in scored[:max_sentences]]
    return " ".join(chosen) if chosen else text[:420].strip()


class RAGPipeline:
    """Executes evidence-grounded Q&A, streaming, multi-doc comparison, and summarization."""

    def __init__(
        self,
        retriever: Optional[HybridRetriever] = None,
        llm_manager: Optional[LLMProviderManager] = None,
    ) -> None:
        self.retriever = retriever or HybridRetriever()
        self.llm = llm_manager or LLMProviderManager()

    @staticmethod
    def _build_context_blocks(chunks: List[Dict[str, Any]]) -> str:
        blocks: List[str] = []
        for idx, ch in enumerate(chunks, start=1):
            m = ch.get("metadata", {})
            blocks.append(
                f"[Source {idx}]\n"
                f"NASA Document ID: {m.get('document_id', 'Unknown')}\n"
                f"Title: {m.get('title', 'Unknown')}\n"
                f"Author(s): {m.get('author', 'Unknown')}\n"
                f"Publication Year: {m.get('publication_year', 'N/A')}\n"
                f"Category: {m.get('category', 'N/A')}\n"
                f"Page Number: {m.get('page_number', 'N/A')}\n"
                f"Section: {m.get('section', 'General')}\n"
                f"Source URL: {m.get('source_url', '')}\n"
                f"Excerpt:\n{ch.get('text', '').strip()}\n"
            )
        return "\n---\n".join(blocks)

    @staticmethod
    def _build_citations(chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        citations: List[Dict[str, Any]] = []
        seen: set[tuple[str, int]] = set()
        for ch in chunks:
            m = ch.get("metadata", {})
            doc_id = str(m.get("document_id", ""))
            page_num = int(m.get("page_number", 1) or 1)
            key = (doc_id, page_num)
            if key in seen:
                continue
            seen.add(key)
            citations.append(
                {
                    "nasa_id": doc_id,
                    "title": m.get("title", ""),
                    "author": m.get("author", ""),
                    "publication_year": m.get("publication_year", ""),
                    "page_number": page_num,
                    "section": m.get("section", ""),
                    "category": m.get("category", ""),
                    "source_url": m.get("source_url", f"https://ntrs.nasa.gov/citations/{doc_id}"),
                    "rerank_score": ch.get("rerank_score", 0.0),
                    "rrf_score": ch.get("rrf_score", 0.0),
                    "semantic_score": ch.get("semantic_score", 0.0),
                    "bm25_score": ch.get("bm25_score", 0.0),
                    "excerpt": ch.get("text", "")[:400],
                }
            )
        return citations

    @staticmethod
    def _build_extractive_answer(question: str, chunks: List[Dict[str, Any]], status: LLMStatus) -> str:
        if not chunks:
            return (
                "**Insufficient Evidence in Indexed NASA Collection**\n\n"
                "No relevant passages were found in the currently indexed NASA NTRS documents for this query. "
                "Try running a NASA NTRS ingestion job in the Dashboard or broadening your category filter."
            )

        lines: List[str] = [
            f"> **Extractive Evidence Mode**: {status.message}",
            "",
            "### Evidence-Based Findings from NASA NTRS Documents",
            "",
        ]
        for idx, ch in enumerate(chunks[:6], start=1):
            m = ch.get("metadata", {})
            doc_id = m.get("document_id", "Unknown")
            title = m.get("title", "Untitled NASA Report")
            year = m.get("publication_year") or "N/A"
            page = m.get("page_number", "?")
            section = m.get("section", "General")
            url = m.get("source_url", "")
            snippet = _extract_key_sentences(ch.get("text", ""), question, max_sentences=3)
            lines.append(
                f"{idx}. **{title}** (`NASA ID: {doc_id}`, {year}, Page {page}, Section: *{section}*)\n"
                f"   - {snippet}\n"
                f"   - Source: {url}"
            )
            lines.append("")

        lines.extend(
            [
                "### Evidence Limitations & Scientific Notice",
                "- This synthesis is directly extracted from retrieved NASA NTRS passages without generative paraphrasing because no external/local LLM is currently configured.",
                "- Always verify engineering parameters against the full original NASA PDF via the Source Explorer.",
            ]
        )
        return "\n".join(lines)

    def _save_history(
        self,
        question: str,
        module: str,
        category_filter: str,
        answer: str,
        citations: List[Dict[str, Any]],
        chunks: List[Dict[str, Any]],
        provider: str,
        confidence_note: str,
        latency_ms: float,
    ) -> int:
        with db_session() as db:
            record = ResearchHistory(
                question=question,
                module=module,
                category_filter=category_filter or "",
                answer=answer,
                citations_json=json.dumps(citations, ensure_ascii=False),
                retrieved_chunks_json=json.dumps(
                    [
                        {
                            "chunk_id": c["chunk_id"],
                            "text": c["text"][:500],
                            "metadata": c["metadata"],
                            "rerank_score": c.get("rerank_score", 0.0),
                            "rrf_score": c.get("rrf_score", 0.0),
                            "semantic_score": c.get("semantic_score", 0.0),
                            "bm25_score": c.get("bm25_score", 0.0),
                        }
                        for c in chunks
                    ],
                    ensure_ascii=False,
                ),
                llm_provider_used=provider,
                confidence_note=confidence_note,
                latency_ms=round(latency_ms, 2),
            )
            db.add(record)
            db.flush()
            return int(record.id)

    def answer_question(
        self,
        question: str,
        module: str = "Research Assistant",
        category_filter: Optional[str] = None,
        publication_year: Optional[str] = None,
        top_k: int = 8,
        use_reranker: bool = True,
        provider_override: Optional[str] = None,
    ) -> Dict[str, Any]:
        t0 = time.perf_counter()
        retrieval = self.retriever.retrieve(
            query=question,
            top_k=top_k,
            category=category_filter,
            publication_year=publication_year,
            use_reranker=use_reranker,
        )
        chunks = retrieval["results"]
        citations = self._build_citations(chunks)

        if not chunks:
            status = self.llm.resolve_status(provider_override)
            answer = self._build_extractive_answer(question, chunks, status)
            latency_ms = (time.perf_counter() - t0) * 1000
            history_id = self._save_history(
                question, module, category_filter or "", answer, citations, chunks,
                "insufficient_evidence", "No matching NASA passages indexed", latency_ms,
            )
            return {
                "history_id": history_id,
                "question": question,
                "answer": answer,
                "citations": citations,
                "retrieved_chunks": chunks,
                "retrieval_stats": retrieval["stats"],
                "llm_status": status.__dict__,
                "latency_ms": round(latency_ms, 2),
            }

        context_blocks = self._build_context_blocks(chunks)
        user_prompt = RAG_USER_TEMPLATE.format(
            question=question,
            module_name=module,
            context_blocks=context_blocks,
        )
        llm_answer, status = self.llm.generate(RAG_SYSTEM_PROMPT, user_prompt, provider_override)
        answer = llm_answer if llm_answer else self._build_extractive_answer(question, chunks, status)

        latency_ms = (time.perf_counter() - t0) * 1000
        confidence_note = (
            f"Grounded in {len(citations)} NASA source page(s) across {len({c['nasa_id'] for c in citations})} report(s)"
        )
        history_id = self._save_history(
            question, module, category_filter or "", answer, citations, chunks,
            status.active_provider, confidence_note, latency_ms,
        )

        return {
            "history_id": history_id,
            "question": question,
            "answer": answer,
            "citations": citations,
            "retrieved_chunks": chunks,
            "retrieval_stats": retrieval["stats"],
            "llm_status": status.__dict__,
            "latency_ms": round(latency_ms, 2),
        }

    def stream_question(
        self,
        question: str,
        module: str = "Research Assistant",
        category_filter: Optional[str] = None,
        publication_year: Optional[str] = None,
        top_k: int = 8,
        use_reranker: bool = True,
        provider_override: Optional[str] = None,
    ) -> Iterator[str]:
        """Yield Server-Sent Events (SSE) payloads for streaming RAG responses."""
        t0 = time.perf_counter()
        retrieval = self.retriever.retrieve(
            query=question,
            top_k=top_k,
            category=category_filter,
            publication_year=publication_year,
            use_reranker=use_reranker,
        )
        chunks = retrieval["results"]
        citations = self._build_citations(chunks)

        # Emit retrieval metadata first so UI displays evidence panels immediately
        yield f"data: {json.dumps({'type': 'metadata', 'citations': citations, 'retrieved_chunks': chunks, 'retrieval_stats': retrieval['stats']})}\n\n"

        if not chunks:
            status = self.llm.resolve_status(provider_override)
            answer = self._build_extractive_answer(question, chunks, status)
            latency_ms = (time.perf_counter() - t0) * 1000
            history_id = self._save_history(
                question, module, category_filter or "", answer, citations, chunks,
                "insufficient_evidence", "No matching passages", latency_ms,
            )
            yield f"data: {json.dumps({'type': 'token', 'content': answer})}\n\n"
            yield f"data: {json.dumps({'type': 'done', 'history_id': history_id, 'llm_status': status.__dict__, 'latency_ms': round(latency_ms, 2)})}\n\n"
            return

        context_blocks = self._build_context_blocks(chunks)
        user_prompt = RAG_USER_TEMPLATE.format(
            question=question,
            module_name=module,
            context_blocks=context_blocks,
        )
        token_stream, status = self.llm.stream(RAG_SYSTEM_PROMPT, user_prompt, provider_override)

        full_parts: List[str] = []
        if token_stream is not None:
            try:
                for tok in token_stream:
                    full_parts.append(tok)
                    yield f"data: {json.dumps({'type': 'token', 'content': tok})}\n\n"
            except Exception as exc:
                logger.warning("Streaming failed mid-response (%s); emitting extractive fallback.", exc)
                fallback = self._build_extractive_answer(question, chunks, status)
                full_parts = [fallback]
                yield f"data: {json.dumps({'type': 'token', 'content': fallback})}\n\n"
        else:
            extractive = self._build_extractive_answer(question, chunks, status)
            full_parts.append(extractive)
            # Emit cleanly in lines for responsive UI rendering
            for line in extractive.splitlines(keepends=True):
                yield f"data: {json.dumps({'type': 'token', 'content': line})}\n\n"

        full_answer = "".join(full_parts)
        latency_ms = (time.perf_counter() - t0) * 1000
        history_id = self._save_history(
            question, module, category_filter or "", full_answer, citations, chunks,
            status.active_provider, f"Grounded in {len(citations)} NASA citations", latency_ms,
        )
        yield f"data: {json.dumps({'type': 'done', 'history_id': history_id, 'llm_status': status.__dict__, 'latency_ms': round(latency_ms, 2)})}\n\n"

    def compare_documents(
        self,
        nasa_ids: List[str],
        focus_topic: str = "engineering approaches, findings, technologies, and limitations",
    ) -> Dict[str, Any]:
        """Compare 2-4 authentic NASA documents side-by-side from stored chunks and metadata."""
        reports_data: List[Dict[str, Any]] = []
        with db_session() as db:
            docs = db.query(Document).filter(Document.nasa_id.in_(nasa_ids)).all()
            doc_map = {d.nasa_id: d for d in docs}

        for nid in nasa_ids[:4]:
            doc = doc_map.get(nid)
            if not doc:
                continue
            chunks_text: List[str] = []
            if doc.chunks_file_path:
                try:
                    raw_chunks = json.loads(open(doc.chunks_file_path, encoding="utf-8").read())
                    chunks_text = [
                        f"[Page {c['metadata'].get('page_number', '?')} | {c['metadata'].get('section', '')}] {c['text'][:700]}"
                        for c in raw_chunks[:5]
                    ]
                except Exception:
                    pass
            reports_data.append(
                {
                    "nasa_id": doc.nasa_id,
                    "title": doc.title,
                    "publication_year": doc.publication_year or "N/A",
                    "category": doc.category,
                    "abstract": doc.abstract,
                    "source_url": doc.source_url,
                    "excerpts": chunks_text,
                }
            )

        if len(reports_data) < 2:
            return {"error": "Select at least 2 indexed NASA reports to compare.", "reports": reports_data}

        prompt_body = f"Comparison Focus: {focus_topic}\n\nNASA Reports:\n" + json.dumps(reports_data, indent=2)
        llm_raw, status = self.llm.generate(COMPARE_SYSTEM_PROMPT, prompt_body)
        if llm_raw:
            try:
                match = re.search(r"\{.*\}", llm_raw, re.S)
                if match:
                    parsed = json.loads(match.group(0))
                    parsed["llm_status"] = status.__dict__
                    return parsed
            except Exception:
                pass

        # Grounded extractive comparison fallback
        structured_reports = []
        for r in reports_data:
            findings = []
            for ex in r["excerpts"][:3]:
                findings.append(ex[:280].strip() + ("..." if len(ex) > 280 else ""))
            if not findings and r["abstract"]:
                findings.append(r["abstract"][:320])
            structured_reports.append(
                {
                    "nasa_id": r["nasa_id"],
                    "title": r["title"],
                    "publication_year": r["publication_year"],
                    "research_objective": r["abstract"][:300] or "See NASA report excerpts.",
                    "methodology": "Extracted directly from NASA NTRS technical report sections.",
                    "key_findings": findings,
                    "proposed_technologies": [r["category"]],
                    "limitations": "Extractive comparison mode: open source PDFs for full quantitative trade tables.",
                    "source_url": r["source_url"],
                }
            )
        return {
            "comparison_summary": f"Side-by-side comparison of {len(structured_reports)} NASA NTRS reports on '{focus_topic}'.",
            "reports": structured_reports,
            "differences_in_conclusions": [
                f"Reports span categories/years: "
                + ", ".join(f"NASA {r['nasa_id']} ({r['publication_year']})" for r in structured_reports)
            ],
            "llm_status": status.__dict__,
        }

    def summarize_document(self, nasa_id: str) -> Dict[str, Any]:
        """Generate technical and simplified summaries for a specific NASA report."""
        with db_session() as db:
            doc = db.query(Document).filter(Document.nasa_id == nasa_id).first()
            if not doc:
                return {"error": f"Document {nasa_id} not found"}
            doc_dict = {
                "nasa_id": doc.nasa_id,
                "title": doc.title,
                "authors": doc.authors,
                "publication_year": doc.publication_year,
                "category": doc.category,
                "abstract": doc.abstract,
                "source_url": doc.source_url,
                "chunks_file_path": doc.chunks_file_path,
                "page_count": doc.page_count,
            }

        excerpts: List[str] = []
        if doc_dict["chunks_file_path"]:
            try:
                raw_chunks = json.loads(open(doc_dict["chunks_file_path"], encoding="utf-8").read())
                for c in raw_chunks[:6]:
                    excerpts.append(f"[Page {c['metadata'].get('page_number', '?')}] {c['text'][:650]}")
            except Exception:
                pass

        prompt_body = json.dumps(
            {
                "nasa_id": doc_dict["nasa_id"],
                "title": doc_dict["title"],
                "abstract": doc_dict["abstract"],
                "excerpts": excerpts,
            },
            indent=2,
        )
        llm_raw, status = self.llm.generate(SUMMARY_SYSTEM_PROMPT, prompt_body)
        if llm_raw:
            try:
                match = re.search(r"\{.*\}", llm_raw, re.S)
                if match:
                    parsed = json.loads(match.group(0))
                    parsed["nasa_id"] = doc_dict["nasa_id"]
                    parsed["title"] = doc_dict["title"]
                    parsed["llm_status"] = status.__dict__
                    return parsed
            except Exception:
                pass

        abstract = doc_dict["abstract"] or "Abstract not provided in NTRS record."
        takeaways = [ex[:240].strip() + "..." for ex in excerpts[:4]] or [abstract[:260]]
        return {
            "nasa_id": doc_dict["nasa_id"],
            "title": doc_dict["title"],
            "technical_summary": abstract,
            "simplified_summary": (
                f"This NASA {doc_dict['category']} report ({doc_dict['publication_year'] or 'N/A'}) "
                f"titled '{doc_dict['title']}' examines: {abstract[:320]}"
            ),
            "key_takeaways": takeaways,
            "llm_status": status.__dict__,
        }
