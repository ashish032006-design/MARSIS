"""Text normalization and cleaning utilities preserving page structure."""

from __future__ import annotations

import re


class DocumentCleaner:
    """Cleans raw PDF-extracted page text for chunking and retrieval."""

    @staticmethod
    def clean_page_text(text: str) -> str:
        if not text:
            return ""
        # Normalize Windows/Mac line endings
        cleaned = text.replace("\r\n", "\n").replace("\r", "\n")
        # Rejoin hyphenated line breaks (e.g., "radia-\ntion" -> "radiation")
        cleaned = re.sub(r"([A-Za-z])-\n([a-z])", r"\1\2", cleaned)
        # Remove isolated page number lines like "12" or "- 12 -" or "Page 12 of 40"
        cleaned = re.sub(r"(?im)^\s*(?:page\s+\d+(?:\s+of\s+\d+)?|-\s*\d+\s*-|\d{1,4})\s*$", "", cleaned)
        # Collapse 3+ blank lines to 2
        cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
        # Collapse excessive horizontal spaces/tabs
        cleaned = re.sub(r"[ \t]{2,}", " ", cleaned)
        return cleaned.strip()
