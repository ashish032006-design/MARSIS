"""Evaluation dashboard routes."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict

from fastapi import APIRouter

from backend.config import ROOT_DIR

router = APIRouter(prefix="/api/evaluation", tags=["Evaluation"])

EVAL_RESULTS_PATH = ROOT_DIR / "evaluation" / "evaluation_results.json"


@router.get("/results")
def get_evaluation_results() -> Dict[str, Any]:
    if not EVAL_RESULTS_PATH.exists():
        return {
            "status": "not_run",
            "message": "Evaluation has not been executed yet. Click 'Run Evaluation' to measure Recall@K, MRR, and Citation Coverage on the indexed corpus.",
            "metrics": None,
            "details": [],
        }
    return json.loads(EVAL_RESULTS_PATH.read_text(encoding="utf-8"))


@router.post("/run")
def trigger_evaluation() -> Dict[str, Any]:
    from evaluation.retrieval_evaluation import run_full_evaluation

    return run_full_evaluation()
