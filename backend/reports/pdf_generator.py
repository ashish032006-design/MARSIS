"""ReportLab-based scientific PDF report generator with NASA NTRS bibliography."""

from __future__ import annotations

import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from backend.config import settings
from backend.database.database import db_session
from backend.database.models import GeneratedReport


def _clean_for_pdf(text: str) -> str:
    safe = escape(text or "")
    # Convert basic markdown bold **x** to <b>x</b>
    safe = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", safe)
    safe = safe.replace("\n", "<br/>")
    return safe


def generate_research_pdf(
    title: str,
    question: str,
    answer: str,
    citations: List[Dict[str, Any]],
    limitations: str = "",
) -> Dict[str, Any]:
    """Generate a formatted PDF research brief in data/reports/ and record it in SQLite."""
    settings.ensure_directories()
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    safe_slug = re.sub(r"[^a-zA-Z0-9]+", "_", title.lower()).strip("_")[:40] or "marsis_report"
    out_path: Path = settings.reports_dir / f"MARSIS_{safe_slug}_{timestamp}.pdf"

    doc = SimpleDocTemplate(
        str(out_path),
        pagesize=LETTER,
        leftMargin=0.75 * inch,
        rightMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "MARSISTitle",
        parent=styles["Heading1"],
        fontSize=18,
        textColor=colors.HexColor("#0B1F3A"),
        spaceAfter=8,
    )
    h2_style = ParagraphStyle(
        "MARSISH2",
        parent=styles["Heading2"],
        fontSize=13,
        textColor=colors.HexColor("#1D4ED8"),
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "MARSISBody",
        parent=styles["Normal"],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=6,
    )
    small_style = ParagraphStyle(
        "MARSISSmall",
        parent=styles["Normal"],
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#475569"),
    )

    story: List[Any] = []
    story.append(Paragraph("MARSIS - Mars Mission Research & Intelligence System", small_style))
    story.append(Paragraph(escape(title), title_style))
    story.append(
        Paragraph(
            f"Generated UTC: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')} | Grounded in NASA NTRS Public Documents",
            small_style,
        )
    )
    story.append(Spacer(1, 12))

    story.append(Paragraph("1. Research Question", h2_style))
    story.append(Paragraph(_clean_for_pdf(question), body_style))

    story.append(Paragraph("2. Executive Summary & Technical Findings", h2_style))
    for block in (answer or "").split("\n\n"):
        if block.strip():
            story.append(Paragraph(_clean_for_pdf(block.strip()), body_style))

    story.append(Paragraph("3. Supporting NASA NTRS Sources", h2_style))
    if citations:
        table_data = [["NASA ID", "Report Title", "Year", "Page", "Score"]]
        for c in citations:
            table_data.append(
                [
                    Paragraph(escape(str(c.get("nasa_id", ""))), small_style),
                    Paragraph(escape(str(c.get("title", ""))[:95]), small_style),
                    Paragraph(escape(str(c.get("publication_year") or "N/A")), small_style),
                    Paragraph(escape(f"p. {c.get('page_number', '?')}"), small_style),
                    Paragraph(escape(f"{float(c.get('rerank_score', 0.0)):.3f}"), small_style),
                ]
            )
        tbl = Table(table_data, colWidths=[1.0 * inch, 3.6 * inch, 0.6 * inch, 0.6 * inch, 0.7 * inch])
        tbl.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0F172A")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTSIZE", (0, 0), (-1, 0), 9),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
                ]
            )
        )
        story.append(tbl)
    else:
        story.append(Paragraph("No supporting NASA citations were attached to this query.", body_style))

    story.append(Paragraph("4. Bibliography", h2_style))
    seen_ids: set[str] = set()
    for c in citations:
        nid = str(c.get("nasa_id", ""))
        if nid in seen_ids:
            continue
        seen_ids.add(nid)
        bib_line = (
            f"NASA NTRS {nid} ({c.get('publication_year') or 'N/A'}). "
            f"{c.get('title', 'Untitled')}. "
            f"Author(s): {c.get('author') or 'NASA'}. "
            f"URL: {c.get('source_url', '')}"
        )
        story.append(Paragraph(escape(bib_line), small_style))
        story.append(Spacer(1, 4))

    story.append(Paragraph("5. Identified Limitations & Scientific Notice", h2_style))
    lim_text = limitations or (
        "This report was compiled by MARSIS from locally indexed NASA NTRS technical documents. "
        "It is intended solely as a research and decision-support brief and does not replace NASA "
        "engineering reviews, validated mission simulations, or certified aerospace/medical assessments."
    )
    story.append(Paragraph(_clean_for_pdf(lim_text), body_style))

    doc.build(story)

    with db_session() as db:
        rec = GeneratedReport(
            title=title,
            question=question,
            file_path=str(out_path),
            source_count=len(seen_ids),
        )
        db.add(rec)
        db.flush()
        report_id = int(rec.id)

    return {
        "report_id": report_id,
        "title": title,
        "filename": out_path.name,
        "file_path": str(out_path),
        "source_count": len(seen_ids),
    }
