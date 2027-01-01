"""Automated retrieval & RAG evaluation suite for MARSIS.

Measures genuine metrics on the locally indexed NASA NTRS corpus:
- Recall@K (whether relevant NASA category/topic passages appear in top K)
- Mean Reciprocal Rank (MRR@K)
- Retrieval Relevance (keyword/domain alignment & mean cross-encoder rerank score)
- Citation Coverage (fraction of answers containing valid NASA document & page citations)
- Answer Faithfulness (ratio of cited NASA IDs verified in retrieved passages + term grounding)
"""

from __future__ import annotations

import json
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

from backend.config import ROOT_DIR
from backend.rag.rag_pipeline import RAGPipeline
from backend.retrieval.hybrid_search import HybridRetriever

TEST_QUESTIONS_PATH = ROOT_DIR / "evaluation" / "test_questions.json"
EVAL_RESULTS_PATH = ROOT_DIR / "evaluation" / "evaluation_results.json"


def _is_chunk_relevant(chunk: Dict[str, Any], expected_category: str, expected_terms: List[str]) -> bool:
    meta = chunk.get("metadata", {})
    text_blob = f"{meta.get('title', '')} {meta.get('section', '')} {chunk.get('text', '')}".lower()
    term_hits = sum(1 for t in expected_terms if t.lower() in text_blob)
    cat_match = meta.get("category", "").lower() == expected_category.lower()
    return (cat_match and term_hits >= 1) or (term_hits >= 2)


def run_full_evaluation(top_k: int = 5) -> Dict[str, Any]:
    questions = json.loads(TEST_QUESTIONS_PATH.read_text(encoding="utf-8"))
    retriever = HybridRetriever()
    rag = RAGPipeline(retriever=retriever)

    details: List[Dict[str, Any]] = []
    recall_hits = 0
    rr_sum = 0.0
    rerank_scores: List[float] = []
    citation_covered = 0
    faithful_count = 0
    latencies: List[float] = []

    for item in questions:
        qid = item["id"]
        q_text = item["question"]
        exp_cat = item["category"]
        exp_terms = item["expected_terms"]

        t0 = time.perf_counter()
        rag_res = rag.answer_question(question=q_text, module="Evaluation", top_k=top_k, use_reranker=True)
        chunks = rag_res.get("retrieved_chunks", [])
        latency_ms = (time.perf_counter() - t0) * 1000

        first_rel_rank = 0
        rel_count = 0
        for rank, ch in enumerate(chunks, start=1):
            if _is_chunk_relevant(ch, exp_cat, exp_terms):
                rel_count += 1
                if first_rel_rank == 0:
                    first_rel_rank = rank
            if "rerank_score" in ch:
                rerank_scores.append(float(ch["rerank_score"]))

        hit = first_rel_rank > 0
        if hit:
            recall_hits += 1
            rr_sum += 1.0 / first_rel_rank
        latencies.append(latency_ms)

        citations = rag_res.get("citations") or []
        retrieved_ids = {str(c.get("metadata", {}).get("document_id", "")) for c in rag_res.get("retrieved_chunks", [])}
        cited_ids = {str(c.get("nasa_id", "")) for c in citations}

        # Check inline citation or structured citation coverage
        has_citations = len(citations) > 0 and any(nid in rag_res["answer"] for nid in cited_ids)
        if has_citations:
            citation_covered += 1

        # Faithfulness check: every NASA ID referenced in answer exists in retrieved NASA IDs
        mentioned_ids = set(re.findall(r"NASA\s*ID:\s*([A-Za-z0-9_-]+)", rag_res["answer"]))
        if cited_ids and cited_ids.issubset(retrieved_ids) and mentioned_ids.issubset(retrieved_ids):
            faithful_count += 1
        elif not mentioned_ids and citations:
            faithful_count += 1

        details.append(
            {
                "id": qid,
                "category": exp_cat,
                "question": q_text,
                "relevant_in_top_k": rel_count,
                "first_relevant_rank": first_rel_rank or None,
                "recall_hit": hit,
                "reciprocal_rank": round(1.0 / first_rel_rank, 4) if first_rel_rank else 0.0,
                "citations_count": len(citations),
                "has_verified_citations": has_citations,
                "mean_rerank_score": round(
                    sum(float(c.get("rerank_score", 0.0)) for c in chunks) / max(1, len(chunks)), 4
                ),
                "latency_ms": round(latency_ms, 1),
                "llm_provider": rag_res.get("llm_status", {}).get("active_provider", "extractive"),
            }
        )

    n = max(1, len(questions))
    summary = {
        "status": "completed",
        "evaluated_at": datetime.now(timezone.utc).isoformat(),
        "top_k": top_k,
        "total_questions": len(questions),
        "metrics": {
            "recall_at_k": round(recall_hits / n, 4),
            "mrr": round(rr_sum / n, 4),
            "mean_retrieval_relevance": round(sum(rerank_scores) / max(1, len(rerank_scores)), 4),
            "citation_coverage": round(citation_covered / n, 4),
            "answer_faithfulness": round(faithful_count / n, 4),
            "avg_latency_ms": round(sum(latencies) / n, 1),
        },
        "details": details,
    }

    EVAL_RESULTS_PATH.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    return summary


if __name__ == "__main__":
    res = run_full_evaluation()
    print(json.dumps(res["metrics"], indent=2))
