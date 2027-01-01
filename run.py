"""MARSIS unified runner for backend, frontend, NASA ingestion, evaluation, and tests."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
VENV_PYTHON = ROOT_DIR / ".venv" / "Scripts" / "python.exe"


def get_python_executable() -> str:
    if VENV_PYTHON.exists():
        return str(VENV_PYTHON)
    return sys.executable


def ensure_env_file() -> None:
    env_path = ROOT_DIR / ".env"
    example_path = ROOT_DIR / ".env.example"
    if not env_path.exists() and example_path.exists():
        env_path.write_text(example_path.read_text(encoding="utf-8"), encoding="utf-8")
        print("[MARSIS] Created .env from .env.example")


def run_ingestion(target: int) -> int:
    py = get_python_executable()
    cmd = [
        py,
        "-c",
        f"from backend.ingestion.pipeline import IngestionPipeline; print(IngestionPipeline().run_collection(target_documents={target}))",
    ]
    return subprocess.call(cmd, cwd=str(ROOT_DIR))


def run_evaluation() -> int:
    py = get_python_executable()
    return subprocess.call([py, "-m", "evaluation.retrieval_evaluation"], cwd=str(ROOT_DIR))


def run_tests() -> int:
    py = get_python_executable()
    return subprocess.call([py, "-m", "pytest", "-v", "tests"], cwd=str(ROOT_DIR))


def start_servers(backend_only: bool = False) -> None:
    ensure_env_file()
    py = get_python_executable()
    procs: list[subprocess.Popen] = []

    print(f"[MARSIS] Starting FastAPI backend using {py} on http://localhost:8000 ...")
    backend_proc = subprocess.Popen(
        [py, "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"],
        cwd=str(ROOT_DIR),
    )
    procs.append(backend_proc)

    frontend_dir = ROOT_DIR / "frontend"
    if not backend_only and (frontend_dir / "package.json").exists():
        if not (frontend_dir / "node_modules").exists():
            print("[MARSIS] Installing frontend dependencies (npm install)...")
            subprocess.call("npm install", cwd=str(frontend_dir), shell=True)
        print("[MARSIS] Starting Next.js frontend on http://localhost:3000 ...")
        frontend_proc = subprocess.Popen(
            "npm run dev",
            cwd=str(frontend_dir),
            shell=True,
        )
        procs.append(frontend_proc)
    elif not backend_only:
        print("[MARSIS] Frontend directory not initialized yet; running backend only.")

    print("[MARSIS] System running. Press Ctrl+C to stop.")
    try:
        while all(p.poll() is None for p in procs):
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[MARSIS] Shutting down services...")
    finally:
        for p in procs:
            if p.poll() is None:
                p.terminate()


def main() -> None:
    parser = argparse.ArgumentParser(description="MARSIS - Mars Mission Research & Intelligence System")
    parser.add_argument("--backend-only", action="store_true", help="Start only the FastAPI backend")
    parser.add_argument("--ingest", type=int, metavar="N", help="Run NASA NTRS ingestion for N target documents")
    parser.add_argument("--eval", action="store_true", help="Run retrieval and RAG evaluation")
    parser.add_argument("--test", action="store_true", help="Run pytest test suite")
    args = parser.parse_args()

    ensure_env_file()

    if args.ingest:
        sys.exit(run_ingestion(args.ingest))
    if args.eval:
        sys.exit(run_evaluation())
    if args.test:
        sys.exit(run_tests())

    start_servers(backend_only=args.backend_only)


if __name__ == "__main__":
    main()
