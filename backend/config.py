"""Centralized environment-driven configuration for MARSIS."""

from __future__ import annotations

from pathlib import Path
from typing import Dict, List
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parent.parent


RESEARCH_CATEGORIES: Dict[str, List[str]] = {
    "Human Mission to Mars": [
        "Human Mission to Mars",
        "Humans to Mars",
        "Mars Design Reference Architecture",
        "Mars Exploration Mission",
        "Human Mars Exploration",
        "Crewed Mars Transportation",
        "Mars Surface Exploration",
        "Deep Space Exploration",
    ],
    "Space Radiation": [
        "Space Radiation Protection",
        "Galactic Cosmic Rays",
        "Solar Particle Events",
        "Radiation Shielding",
        "Astronaut Radiation Exposure",
        "Deep Space Radiation",
        "Radiation Effects on Spacecraft",
    ],
    "Life Support Systems": [
        "Environmental Control and Life Support System",
        "ECLSS",
        "Oxygen Generation Systems",
        "Water Recovery Systems",
        "Carbon Dioxide Removal",
        "Spacecraft Atmosphere Management",
        "Closed Loop Life Support",
        "Mars Habitat Life Support",
    ],
    "Spacecraft Design": [
        "Mars Transit Habitat",
        "Deep Space Habitat",
        "Spacecraft Structural Design",
        "Mars Transportation Architecture",
        "Spacecraft Thermal Control",
        "Space Propulsion Systems",
        "Spacecraft Power Systems",
        "Entry Descent and Landing",
        "Mars Surface Habitat",
    ],
    "Mission Planning": [
        "Mars Mission Planning",
        "Mars Trajectory Design",
        "Interplanetary Trajectory Optimization",
        "Mars Launch Windows",
        "Crew Transportation",
        "Mission Architecture",
        "Spacecraft Logistics",
        "Mars Surface Operations",
        "In-Space Abort Strategies",
    ],
}


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env."""

    model_config = SettingsConfigDict(
        env_file=str(ROOT_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Application
    marsis_host: str = "0.0.0.0"
    marsis_port: int = 8000
    marsis_data_dir: str = "data"
    marsis_log_level: str = "INFO"
    marsis_cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    # NASA NTRS API
    ntrs_base_url: str = "https://ntrs.nasa.gov/api"
    ntrs_request_delay_sec: float = 0.6
    ntrs_timeout_sec: int = 30
    ntrs_max_retries: int = 3
    ntrs_target_documents: int = 45
    ntrs_max_pdf_size_mb: int = 50

    # Chunking
    chunk_size_tokens: int = 900
    chunk_overlap_tokens: int = 150

    # Embeddings & Reranker
    embedding_model: str = "BAAI/bge-small-en-v1.5"
    reranker_model: str = "cross-encoder/ms-marco-MiniLM-L-6-v2"
    embedding_batch_size: int = 32

    # Vector Store
    vector_store_backend: str = "chromadb"
    chroma_collection_name: str = "marsis_nasa_research"
    pgvector_connection_string: str = ""

    # Hybrid Retrieval
    retrieval_semantic_k: int = 20
    retrieval_bm25_k: int = 20
    retrieval_rrf_k: int = 60
    retrieval_top_k: int = 8
    retrieval_semantic_weight: float = 0.55
    retrieval_bm25_weight: float = 0.45

    # LLM Provider
    llm_provider: str = "auto"
    llm_temperature: float = 0.1
    llm_max_tokens: int = 1800

    deepseek_api_key: str = ""
    deepseek_base_url: str = "https://api.deepseek.com/v1"
    deepseek_model: str = "deepseek-chat"

    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4o-mini"

    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "llama3.1:8b"

    @property
    def data_dir(self) -> Path:
        p = Path(self.marsis_data_dir)
        return p if p.is_absolute() else (ROOT_DIR / p)

    @property
    def raw_pdfs_dir(self) -> Path:
        return self.data_dir / "raw_pdfs"

    @property
    def metadata_dir(self) -> Path:
        return self.data_dir / "metadata"

    @property
    def extracted_text_dir(self) -> Path:
        return self.data_dir / "extracted_text"

    @property
    def processed_chunks_dir(self) -> Path:
        return self.data_dir / "processed_chunks"

    @property
    def chroma_db_dir(self) -> Path:
        return self.data_dir / "chroma_db"

    @property
    def logs_dir(self) -> Path:
        return self.data_dir / "logs"

    @property
    def reports_dir(self) -> Path:
        return self.data_dir / "reports"

    @property
    def sqlite_db_path(self) -> Path:
        return self.data_dir / "marsis.db"

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.marsis_cors_origins.split(",") if o.strip()]

    def ensure_directories(self) -> None:
        """Create all required data directories if they do not exist."""
        for folder in (
            self.data_dir,
            self.raw_pdfs_dir,
            self.metadata_dir,
            self.extracted_text_dir,
            self.processed_chunks_dir,
            self.chroma_db_dir,
            self.logs_dir,
            self.reports_dir,
        ):
            folder.mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_directories()
