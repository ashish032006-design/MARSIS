"""Structured logging setup for MARSIS backend and ingestion pipeline."""

from __future__ import annotations

import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path

from backend.config import settings


def setup_logging() -> logging.Logger:
    """Configure root MARSIS logger writing to console and rotating file."""
    settings.ensure_directories()
    log_file: Path = settings.logs_dir / "marsis.log"

    logger = logging.getLogger("marsis")
    if logger.handlers:
        return logger

    level = getattr(logging, settings.marsis_log_level.upper(), logging.INFO)
    logger.setLevel(level)

    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    console_handler = logging.StreamHandler()
    console_handler.setLevel(level)
    console_handler.setFormatter(formatter)

    file_handler = RotatingFileHandler(
        log_file,
        maxBytes=5 * 1024 * 1024,
        backupCount=3,
        encoding="utf-8",
    )
    file_handler.setLevel(level)
    file_handler.setFormatter(formatter)

    logger.addHandler(console_handler)
    logger.addHandler(file_handler)
    logger.propagate = False
    return logger


logger = setup_logging()
