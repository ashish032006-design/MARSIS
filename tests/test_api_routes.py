"""Integration tests for FastAPI backend endpoints."""

from __future__ import annotations

from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_root_health_and_settings() -> None:
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    s = client.get("/api/settings")
    assert s.status_code == 200
    data = s.json()
    assert "config" in data
    assert data["config"]["chunk_size_tokens"] == 900


def test_modules_and_knowledge_endpoints() -> None:
    m = client.get("/api/modules")
    assert m.status_code == 200
    slugs = {item["slug"] for item in m.json()}
    assert {"radiation", "life-support", "spacecraft", "mission-planning", "research-assistant"} == slugs

    kg = client.get("/api/search/knowledge-graph")
    assert kg.status_code == 200
    assert len(kg.json()["nodes"]) == 6

    gaps = client.get("/api/search/gaps")
    assert gaps.status_code == 200
    assert "PRELIMINARY OBSERVATION" in gaps.json()["disclaimer"]


def test_stats_and_library_endpoints() -> None:
    st = client.get("/api/nasa/stats")
    assert st.status_code == 200
    assert len(st.json()["category_distribution"]) == 5

    docs = client.get("/api/nasa/documents")
    assert docs.status_code == 200
    assert "documents" in docs.json()
