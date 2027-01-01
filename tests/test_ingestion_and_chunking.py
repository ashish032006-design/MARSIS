"""Tests for NTRS normalization, PDF validation, PyMuPDF extraction, and LangChain chunking."""

from __future__ import annotations

from pathlib import Path
import pymupdf

from backend.ingestion.chunker import DocumentChunker
from backend.ingestion.nasa_client import NTRSClient
from backend.ingestion.pdf_downloader import PDFDownloader
from backend.ingestion.pdf_extractor import PDFExtractor


def test_ntrs_normalize_citation(tmp_path: Path) -> None:
    client = NTRSClient(cache_dir=tmp_path)
    sample = {
        "id": 19980218778,
        "title": "Human Exploration of Mars Reference Mission",
        "abstract": "Design reference architecture for crewed Mars exploration.",
        "distribution": "PUBLIC",
        "disseminated": "DOCUMENT_AND_METADATA",
        "distributionDate": "1998-10-03T04:00:00Z",
        "authorAffiliations": [
            {"sequence": 1, "meta": {"author": {"name": "Second Author"}}},
            {"sequence": 0, "meta": {"author": {"name": "Bret G Drake"}}},
        ],
        "center": {"name": "Johnson Space Center"},
        "downloadsAvailable": True,
        "downloads": [
            {
                "draft": False,
                "type": "STI",
                "mimetype": "application/pdf",
                "name": "19980218778.pdf",
                "links": {"pdf": "/api/citations/19980218778/downloads/19980218778.pdf"},
            }
        ],
    }
    norm = client.normalize_citation(sample, category="Human Mission to Mars", search_keyword="Humans to Mars")
    assert norm["nasa_id"] == "19980218778"
    assert norm["publication_year"] == "1998"
    assert norm["authors"] == "Bret G Drake; Second Author"
    assert norm["pdf_url"] == "https://ntrs.nasa.gov/api/citations/19980218778/downloads/19980218778.pdf"
    assert norm["source_url"] == "https://ntrs.nasa.gov/citations/19980218778"


def test_pdf_extraction_and_chunking(tmp_path: Path) -> None:
    pdf_path = tmp_path / "sample_radiation.pdf"
    doc = pymupdf.open()
    p1 = doc.new_page()
    p1.insert_text(
        (72, 72),
        "1. RADIATION SHIELDING ANALYSIS\n\n"
        "Galactic Cosmic Rays (GCR) present a chronic radiation hazard for human Mars transit habitats. "
        "Polyethylene and hydrogen-rich shielding reduce secondary neutron production compared to aluminum.",
    )
    p2 = doc.new_page()
    p2.insert_text(
        (72, 72),
        "2. SOLAR PARTICLE EVENTS\n\n"
        "Solar Particle Events (SPE) require dedicated storm shelters using water walls and food stores "
        "to keep crew blood-forming organ doses below NASA limits.",
    )
    doc.save(str(pdf_path))
    doc.close()

    meta = {
        "nasa_id": "TEST2026001",
        "title": "Mars Radiation Shielding Study",
        "authors": "A. Researcher",
        "publication_year": "2024",
        "category": "Space Radiation",
        "source_url": "https://ntrs.nasa.gov/citations/TEST2026001",
    }

    extractor = PDFExtractor(output_dir=tmp_path / "extracted")
    ext_res = extractor.extract(pdf_path, meta)
    assert ext_res.success is True
    assert ext_res.page_count == 2
    assert ext_res.is_scanned_suspect is False
    assert Path(ext_res.extracted_text_path).exists()

    chunker = DocumentChunker(chunk_size_tokens=200, chunk_overlap_tokens=30, output_dir=tmp_path / "chunks")
    chunks = chunker.chunk_document(ext_res.pages, meta)
    assert len(chunks) >= 2
    first_meta = chunks[0]["metadata"]
    assert first_meta["document_id"] == "TEST2026001"
    assert first_meta["page_number"] == 1
    assert first_meta["source"] == "NASA NTRS"
    assert first_meta["category"] == "Space Radiation"


def test_downloader_rejects_missing_pdf_url(tmp_path: Path) -> None:
    dl = PDFDownloader(output_dir=tmp_path)
    res = dl.download_pdf("12345", "", "Space Radiation")
    assert res.status == "no_pdf"
