"""Vector database abstraction with ChromaDB persistent storage and pgvector-ready interface."""

from __future__ import annotations

from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any, Dict, List, Optional

import chromadb

from backend.config import settings
from backend.embeddings.embedding_model import EmbeddingService
from backend.logging_config import logger


class VectorStoreBase(ABC):
    """Abstract interface enabling seamless backend swaps (e.g. ChromaDB -> PostgreSQL/pgvector)."""

    @abstractmethod
    def upsert_chunks(
        self,
        chunks: List[Dict[str, Any]],
        document_checksum: str = "",
        force: bool = False,
    ) -> int:
        """Index document chunks into the vector store, skipping unchanged documents unless forced."""

    @abstractmethod
    def delete_document(self, document_id: str) -> int:
        """Delete all vectors belonging to a NASA document ID."""

    @abstractmethod
    def similarity_search(
        self,
        query: str,
        top_k: int = 20,
        category: Optional[str] = None,
        publication_year: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Return top_k semantic matches with similarity scores and metadata."""

    @abstractmethod
    def count(self) -> int:
        """Total indexed vector chunks."""

    @abstractmethod
    def get_indexed_document_ids(self) -> set[str]:
        """Return set of NASA document IDs currently present in the store."""


class ChromaVectorStore(VectorStoreBase):
    """Persistent ChromaDB vector store located at data/chroma_db/."""

    def __init__(
        self,
        persist_dir: Optional[Path] = None,
        collection_name: Optional[str] = None,
        embedding_service: Optional[EmbeddingService] = None,
    ) -> None:
        self.persist_dir = persist_dir or settings.chroma_db_dir
        self.persist_dir.mkdir(parents=True, exist_ok=True)
        self.collection_name = collection_name or settings.chroma_collection_name
        self.embedding_service = embedding_service or EmbeddingService.get_instance()

        self.client = chromadb.PersistentClient(path=str(self.persist_dir))
        self.collection = self.client.get_or_create_collection(
            name=self.collection_name,
            metadata={"hnsw:space": "cosine"},
        )

    def count(self) -> int:
        return self.collection.count()

    def get_indexed_document_ids(self) -> set[str]:
        if self.count() == 0:
            return set()
        res = self.collection.get(include=["metadatas"])
        metas = res.get("metadatas") or []
        return {str(m["document_id"]) for m in metas if m and "document_id" in m}

    def is_document_unchanged(self, document_id: str, document_checksum: str) -> bool:
        if not document_checksum:
            return False
        existing = self.collection.get(
            where={"document_id": str(document_id)},
            limit=1,
            include=["metadatas"],
        )
        metas = existing.get("metadatas") or []
        if not metas:
            return False
        return metas[0].get("document_checksum") == document_checksum

    def delete_document(self, document_id: str) -> int:
        existing = self.collection.get(where={"document_id": str(document_id)}, include=[])
        ids = existing.get("ids") or []
        if ids:
            self.collection.delete(ids=ids)
            logger.info("Deleted %d vectors for NASA document %s from ChromaDB", len(ids), document_id)
        return len(ids)

    def upsert_chunks(
        self,
        chunks: List[Dict[str, Any]],
        document_checksum: str = "",
        force: bool = False,
    ) -> int:
        if not chunks:
            return 0
        doc_id = str(chunks[0]["metadata"]["document_id"])
        if not force and self.is_document_unchanged(doc_id, document_checksum):
            logger.info("Skipping unchanged NASA document %s during incremental embedding", doc_id)
            return 0

        if force:
            self.delete_document(doc_id)

        ids = [c["chunk_id"] for c in chunks]
        texts = [c["text"] for c in chunks]
        metadatas = []
        for c in chunks:
            meta = dict(c["metadata"])
            meta["document_checksum"] = document_checksum
            # Chroma requires scalar metadata values (str, int, float, bool)
            clean_meta = {
                k: (v if isinstance(v, (str, int, float, bool)) else str(v))
                for k, v in meta.items()
            }
            metadatas.append(clean_meta)

        embeddings = self.embedding_service.embed_documents(texts)

        batch_size = 100
        for start in range(0, len(ids), batch_size):
            end = start + batch_size
            self.collection.upsert(
                ids=ids[start:end],
                documents=texts[start:end],
                metadatas=metadatas[start:end],
                embeddings=embeddings[start:end],
            )
        logger.info("Upserted %d chunks for NASA document %s into ChromaDB", len(ids), doc_id)
        return len(ids)

    def similarity_search(
        self,
        query: str,
        top_k: int = 20,
        category: Optional[str] = None,
        publication_year: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        total = self.count()
        if total == 0:
            return []

        clauses: List[Dict[str, Any]] = []
        if category and category.lower() != "all":
            clauses.append({"category": category})
        if publication_year and publication_year.lower() != "all":
            clauses.append({"publication_year": str(publication_year)})

        where_filter: Optional[Dict[str, Any]] = None
        if len(clauses) == 1:
            where_filter = clauses[0]
        elif len(clauses) > 1:
            where_filter = {"$and": clauses}

        query_vec = self.embedding_service.embed_query(query)
        n_results = min(max(1, top_k), total)

        res = self.collection.query(
            query_embeddings=[query_vec],
            n_results=n_results,
            where=where_filter,
            include=["documents", "metadatas", "distances"],
        )

        ids = (res.get("ids") or [[]])[0]
        docs = (res.get("documents") or [[]])[0]
        metas = (res.get("metadatas") or [[]])[0]
        dists = (res.get("distances") or [[]])[0]

        results: List[Dict[str, Any]] = []
        for cid, text, meta, dist in zip(ids, docs, metas, dists):
            # Cosine distance in [0, 2] -> similarity in [0, 1]
            sim = max(0.0, 1.0 - float(dist))
            results.append(
                {
                    "chunk_id": cid,
                    "text": text,
                    "metadata": meta,
                    "semantic_score": round(sim, 6),
                }
            )
        return results


def get_vector_store() -> VectorStoreBase:
    """Factory returning configured vector store backend."""
    backend = settings.vector_store_backend.lower().strip()
    if backend == "pgvector":
        raise NotImplementedError(
            "pgvector backend interface is defined via VectorStoreBase; configure VECTOR_STORE_BACKEND=chromadb for local persistent storage."
        )
    return ChromaVectorStore()
