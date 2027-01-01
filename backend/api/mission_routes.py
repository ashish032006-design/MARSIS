"""Routes for the five specialized Mars research modules."""

from __future__ import annotations

from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.modules import (
    life_support,
    mission_planning,
    radiation,
    research_assistant,
    spacecraft,
)

router = APIRouter(prefix="/api/modules", tags=["Research Modules"])

MODULE_FACTORIES = {
    "radiation": radiation.get_module,
    "life-support": life_support.get_module,
    "spacecraft": spacecraft.get_module,
    "mission-planning": mission_planning.get_module,
    "research-assistant": research_assistant.get_module,
}


class ModuleAnalyzeRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=2000)
    top_k: int = Field(default=8, ge=1, le=20)


@router.get("")
def list_modules() -> List[Dict[str, Any]]:
    return [factory().get_overview() for factory in MODULE_FACTORIES.values()]


@router.get("/{slug}")
def get_module_overview(slug: str) -> Dict[str, Any]:
    factory = MODULE_FACTORIES.get(slug)
    if not factory:
        raise HTTPException(status_code=404, detail=f"Unknown research module '{slug}'")
    return factory().get_overview()


@router.post("/{slug}/analyze")
def analyze_module_question(slug: str, req: ModuleAnalyzeRequest) -> Dict[str, Any]:
    factory = MODULE_FACTORIES.get(slug)
    if not factory:
        raise HTTPException(status_code=404, detail=f"Unknown research module '{slug}'")
    return factory().analyze(question=req.question, top_k=req.top_k)
