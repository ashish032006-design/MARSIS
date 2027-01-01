"""Tests for BM25, ChromaVectorStore, RRF Hybrid Retrieval, and RAG provenance."""

from __future__ import annotations

import json
from pathlib import Path
from typing import List

from backend.embeddings.vector_store import ChromaVectorStore
from backend.rag.llm_provider import LLMProviderManager
from backend.rag.rag_pipeline import RAGPipeline
from backend.retrieval.bm25_search import BM25Retriever, tokenize_technical_text
from backend.retrieval.hybrid_search import HybridRetriever
from backend.retrieval.semantic_search import SemanticRetriever


class DummyEmbeddingService:
    """Deterministic lightweight bag-of-hash embeddings for fast isolated unit tests."""

    def embed_documents(self, texts: List[str], batch_size: int = 32) -> List[List[float]]:
        return [self.embed_query(t) for t in texts]

    def embed_query(self, query: str) -> List[float]:
        vec = [0.0] * 16
        for tok in tokenize_technical_text(query):
            vec[hash(tok) % 16] += 1.0
        norm = sum(v * v for v in vec) ** 0.5 or 1.0
        return [v / norm for v in vec]


def test_bm25_and_chroma_hybrid_retrieval(tmp_path: Path) -> None:
    chunks_dir = tmp_path / "chunks"
    chunks_dir.mkdir(parents=True)
    chroma_dir = tmp_path / "chroma"

    sample_chunks = [
        {
            "chunk_id": "DOC1_p3_c1",
            "text": "The Sabatier reactor reduces carbon dioxide with hydrogen to produce water and methane in ECLSS.",
            "metadata": {
                "document_id": "DOC1",
                "title": "Closed Loop ECLSS Architecture",
                "author": "NASA Engineer",
                "publication_year": "2021",
                "page_number": 3,
                "section": "CO2 Reduction",
                "category": "Life Support Systems",
                "source": "NASA NTRS",
                "source_url": "https://ntrs.nasa.gov/citations/DOC1",
                "chunk_id": "DOC1_p3_c1",
            },
        },
        {
            "chunk_id": "DOC2_p7_c1",
            "text": "Polyethylene shielding attenuates Galactic Cosmic Rays (GCR) secondary neutrons in Mars transit habitats.",
            "metadata": {
                "document_id": "DOC2",
                "title": "Deep Space GCR Shielding",
                "author": "NASA Physicist",
                "publication_year": "2022",
                "page_number": 7,
                "section": "Radiation Shielding",
                "category": "Space Radiation",
                "source": "NASA NTRS",
                "source_url": "https://ntrs.nasa.gov/citations/DOC2",
                "chunk_id": "DOC2_p7_c1",
            },
        },
    ]
    (chunks_dir / "DOC_chunks.json").write_text(json.dumps(sample_chunks), encoding="utf-8")

    bm25 = BM25Retriever(chunks_dir=chunks_dir)
    assert bm25.chunk_count == 2

    vs = ChromaVectorStore(
        persist_dir=chroma_dir,
        collection_name="test_marsis",
        embedding_service=DummyEmbeddingService(),  # type: ignore[arg-type]
    )
    upserted = vs.upsert_chunks([sample_chunks[0]], document_checksum="chk1")
    assert upserted == 1
    # Unchanged checksum skips re-embedding
    assert vs.upsert_chunks([sample_chunks[0]], document_checksum="chk1") == 0
    assert vs.upsert_chunks([sample_chunks[1]], document_checksum="chk2") == 1
    assert vs.count() == 2

    hybrid = HybridRetriever(
        semantic_retriever=SemanticRetriever(vector_store=vs),
        bm25_retriever=bm25,
    )
    res = hybrid.retrieve("How does Sabatier CO2 reduction work in ECLSS?", top_k=2, use_reranker=False)
    assert len(res["results"]) >= 1
    assert res["results"][0]["metadata"]["document_id"] == "DOC1"

    # Verify RAG extractive mode cites exact NASA ID and page
    rag = RAGPipeline(retriever=hybrid, llm_manager=LLMProviderManager())
    ans = rag.answer_question(
        "How does Sabatier CO2 reduction work in ECLSS?",
        provider_override="extractive",
        use_reranker=False,
    )
    assert "DOC1" in ans["answer"]
    assert ans["citations"][0]["page_number"] == 3

    # Verify document deletion
    deleted = vs.delete_document("DOC1")
    assert deleted == 1
    assert vs.count() == 1
