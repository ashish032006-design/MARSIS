"""Main FastAPI application entry point for MARSIS."""

from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api import (
    chat_routes,
    eval_routes,
    mission_routes,
    nasa_routes,
    report_routes,
    search_routes,
    settings_routes,
)
from backend.config import settings
from backend.database.database import init_db
from backend.logging_config import logger


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    settings.ensure_directories()
    init_db()
    logger.info("MARSIS backend initialized. Data dir: %s", settings.data_dir)
    yield


app = FastAPI(
    title="MARSIS - Mars Mission Research & Intelligence System",
    description="Evidence-grounded NASA NTRS hybrid RAG platform for human Mars exploration research.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(nasa_routes.router)
app.include_router(chat_routes.router)
app.include_router(search_routes.router)
app.include_router(mission_routes.router)
app.include_router(report_routes.router)
app.include_router(eval_routes.router)
app.include_router(settings_routes.router)


@app.get("/health")
def root_health() -> dict[str, str]:
    return {"status": "ok", "service": "MARSIS"}
