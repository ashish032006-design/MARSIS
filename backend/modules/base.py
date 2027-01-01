"""Shared domain module base class, gap identification, and scientific knowledge explorer."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from typing import Any, Dict, List

from backend.config import RESEARCH_CATEGORIES
from backend.database.database import db_session
from backend.database.models import Document
from backend.rag.rag_pipeline import RAGPipeline


@dataclass
class ModuleDefinition:
    slug: str
    title: str
    category: str
    purpose: str
    why_it_matters: str
    topics: List[str]
    suggested_questions: List[str]
    disclaimer: str = (
        "Preliminary research intelligence grounded in indexed NASA NTRS reports. "
        "Not a substitute for certified aerospace engineering or medical assessment."
    )
    key_comparisons: List[Dict[str, str]] = field(default_factory=list)


class BaseResearchModule:
    """Reusable domain intelligence module backed by SQLite metadata and RAGPipeline."""

    def __init__(self, definition: ModuleDefinition, rag: RAGPipeline | None = None) -> None:
        self.definition = definition
        self.rag = rag or RAGPipeline()

    def get_overview(self) -> Dict[str, Any]:
        with db_session() as db:
            docs = (
                db.query(Document)
                .filter(Document.category == self.definition.category)
                .order_by(Document.publication_year.desc())
                .all()
            )
            indexed_docs = [d for d in docs if d.processing_status == "indexed"]
            total_reports_count = len(docs)
            indexed_reports_count = len(indexed_docs)
            total_chunks_count = sum(d.chunk_count or 0 for d in indexed_docs)
            reports = [
                {
                    "nasa_id": d.nasa_id,
                    "title": d.title,
                    "authors": d.authors,
                    "publication_year": d.publication_year,
                    "page_count": d.page_count,
                    "chunk_count": d.chunk_count,
                    "download_status": d.download_status,
                    "processing_status": d.processing_status,
                    "source_url": d.source_url,
                    "abstract": d.abstract,
                }
                for d in docs
            ]

        return {
            "slug": self.definition.slug,
            "title": self.definition.title,
            "category": self.definition.category,
            "purpose": self.definition.purpose,
            "why_it_matters": self.definition.why_it_matters,
            "topics": self.definition.topics,
            "suggested_questions": self.definition.suggested_questions,
            "disclaimer": self.definition.disclaimer,
            "key_comparisons": self.definition.key_comparisons,
            "stats": {
                "total_reports": total_reports_count,
                "indexed_reports": indexed_reports_count,
                "total_chunks": total_chunks_count,
            },
            "reports": reports,
        }

    def analyze(self, question: str, top_k: int = 8) -> Dict[str, Any]:
        cat_filter = None if self.definition.slug == "research-assistant" else self.definition.category
        return self.rag.answer_question(
            question=question,
            module=self.definition.title,
            category_filter=cat_filter,
            top_k=top_k,
        )


def analyze_research_gaps() -> Dict[str, Any]:
    """Identify topics that appear under-researched in the local indexed NASA collection.

    Explicitly labeled as preliminary observations of the local corpus, not definitive scientific conclusions.
    """
    topic_probes: List[Dict[str, str]] = [
        {"topic": "Galactic Cosmic Ray (GCR) Active Shielding", "category": "Space Radiation", "pattern": r"active shielding|magnetic shielding|superconducting"},
        {"topic": "Solar Particle Event (SPE) Storm Shelters", "category": "Space Radiation", "pattern": r"storm shelter|solar particle|spe\b"},
        {"topic": "Biological Radiation Countermeasures", "category": "Space Radiation", "pattern": r"radioprotect|countermeasure|biological|carcinogenesis"},
        {"topic": "Closed-Loop Water & Sabatier Oxygen Recovery", "category": "Life Support Systems", "pattern": r"sabatier|water recovery|urine processor|closed.loop"},
        {"topic": "Trace Contaminant & CO2 Scrubber Reliability", "category": "Life Support Systems", "pattern": r"trace contaminant|amine|zeolite|co2 removal|carbon dioxide"},
        {"topic": "Bioregenerative / Crop-Based Life Support", "category": "Life Support Systems", "pattern": r"bioregenerative|plant growth|algae|hydroponic"},
        {"topic": "Mars Entry, Descent, and Landing (EDL) Supersonic Retropropulsion", "category": "Spacecraft Design", "pattern": r"retropropulsion|inflatable aerodynamic|hiad|entry, descent"},
        {"topic": "Nuclear Thermal / Electric Propulsion (NTP/NEP)", "category": "Spacecraft Design", "pattern": r"nuclear thermal|nuclear electric|fission surface power"},
        {"topic": "Mars Dust Mitigation & Surface Habitat Sealing", "category": "Spacecraft Design", "pattern": r"dust mitigation|regolith|perchlorate|airlock"},
        {"topic": "In-Space Abort & Contingency Trajectories", "category": "Mission Planning", "pattern": r"abort|free.return|contingency|conjunction|opposition"},
        {"topic": "In-Situ Resource Utilization (ISRU) Propellant Production", "category": "Mission Planning", "pattern": r"isru|in-situ resource|methane|lox"},
        {"topic": "Crew Behavioral Health & Autonomy Delays", "category": "Human Mission to Mars", "pattern": r"communication delay|autonomy|behavioral|crew psychology"},
    ]

    with db_session() as db:
        docs = db.query(Document).filter(Document.processing_status == "indexed").all()

    corpus_texts: List[tuple[str, str]] = []
    for d in docs:
        text_blob = f"{d.title} {d.abstract} {d.keywords}".lower()
        if d.chunks_file_path:
            try:
                chunks = json.loads(open(d.chunks_file_path, encoding="utf-8").read())
                text_blob += " " + " ".join(c.get("text", "").lower() for c in chunks[:10])
            except Exception:
                pass
        corpus_texts.append((d.nasa_id, text_blob))

    observations: List[Dict[str, Any]] = []
    total_docs = max(1, len(corpus_texts))
    for probe in topic_probes:
        regex = re.compile(probe["pattern"], re.I)
        matched_ids = [nid for nid, txt in corpus_texts if regex.search(txt)]
        coverage_pct = round((len(matched_ids) / total_docs) * 100, 1)
        if len(matched_ids) <= 2:
            gap_level = "Under-represented in local collection"
        elif len(matched_ids) <= 5:
            gap_level = "Moderate coverage"
        else:
            gap_level = "Well represented"
        observations.append(
            {
                "topic": probe["topic"],
                "category": probe["category"],
                "matching_reports_count": len(matched_ids),
                "matching_nasa_ids": matched_ids[:8],
                "coverage_percent": coverage_pct,
                "status": gap_level,
            }
        )

    observations.sort(key=lambda x: x["matching_reports_count"])
    return {
        "disclaimer": (
            "PRELIMINARY OBSERVATION ONLY: Coverage counts reflect only the NASA NTRS documents "
            "currently indexed in this MARSIS instance, not the entirety of NASA or global aerospace research."
        ),
        "indexed_documents_analyzed": len(corpus_texts),
        "observations": observations,
    }


def build_knowledge_graph() -> Dict[str, Any]:
    """Build cross-disciplinary Scientific Knowledge Explorer graph from indexed NASA corpus."""
    domains = [
        {"id": "Radiation", "label": "Space Radiation (GCR / SPE)", "category": "Space Radiation", "keywords": ["radiation", "gcr", "cosmic ray", "solar particle", "shielding", "dose"]},
        {"id": "LifeSupport", "label": "Life Support (ECLSS)", "category": "Life Support Systems", "keywords": ["eclss", "oxygen", "water recovery", "carbon dioxide", "closed loop", "atmosphere"]},
        {"id": "Spacecraft", "label": "Spacecraft & Habitat Design", "category": "Spacecraft Design", "keywords": ["habitat", "propulsion", "thermal", "power", "structural", "edl"]},
        {"id": "MissionPlanning", "label": "Mission Planning & Trajectories", "category": "Mission Planning", "keywords": ["trajectory", "launch window", "abort", "logistics", "architecture", "transit"]},
        {"id": "CrewHealth", "label": "Crew Health & Human Factors", "category": "Human Mission to Mars", "keywords": ["astronaut", "crew", "health", "exposure", "human", "medical"]},
        {"id": "SurfaceOps", "label": "Mars Surface Operations & ISRU", "category": "Human Mission to Mars", "keywords": ["surface", "mars habitat", "isru", "regolith", "dust", "landing"]},
    ]

    with db_session() as db:
        docs = db.query(Document).filter(Document.processing_status == "indexed").all()

    doc_blobs: List[Dict[str, Any]] = []
    for d in docs:
        blob = f"{d.title} {d.abstract} {d.keywords}".lower()
        doc_blobs.append({"nasa_id": d.nasa_id, "category": d.category, "blob": blob})

    nodes: List[Dict[str, Any]] = []
    domain_doc_sets: Dict[str, set[str]] = {}
    for dom in domains:
        matched = {
            db_item["nasa_id"]
            for db_item in doc_blobs
            if db_item["category"] == dom["category"] or any(kw in db_item["blob"] for kw in dom["keywords"])
        }
        domain_doc_sets[dom["id"]] = matched
        nodes.append(
            {
                "id": dom["id"],
                "label": dom["label"],
                "category": dom["category"],
                "document_count": len(matched),
                "sample_nasa_ids": sorted(matched)[:5],
            }
        )

    edge_descriptions = {
        ("Radiation", "Spacecraft"): "Shielding mass, polyethylene/hydrogen materials, and storm shelter integration",
        ("Radiation", "CrewHealth"): "GCR/SPE dose limits, carcinogenesis, and CNS exposure risks",
        ("Radiation", "MissionPlanning"): "Solar cycle timing, fast transit trajectories, and abort windows",
        ("LifeSupport", "Spacecraft"): "Habitat mass, power/thermal budget, and ECLSS rack integration",
        ("LifeSupport", "CrewHealth"): "Breathable O2/N2, CO2 scrubbing, and potable water recovery",
        ("LifeSupport", "SurfaceOps"): "Closed-loop habitat recovery and ISRU water/oxygen extraction",
        ("Spacecraft", "MissionPlanning"): "Propulsion delta-v, EDL payload mass, and staging architectures",
        ("Spacecraft", "SurfaceOps"): "Entry, descent, landing (EDL) and surface habitat deployment",
        ("MissionPlanning", "CrewHealth"): "Transit duration, communication latency, and medical abort options",
        ("MissionPlanning", "SurfaceOps"): "Conjunction vs. opposition surface stay durations and logistics",
    }

    edges: List[Dict[str, Any]] = []
    for (src, dst), rationale in edge_descriptions.items():
        shared = domain_doc_sets.get(src, set()) & domain_doc_sets.get(dst, set())
        edges.append(
            {
                "source": src,
                "target": dst,
                "shared_documents": len(shared),
                "rationale": rationale,
            }
        )

    return {"nodes": nodes, "edges": edges, "total_indexed_documents": len(doc_blobs)}
