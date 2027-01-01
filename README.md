# MARS ATLAS 3D
## The Ultimate Mars Research, Exploration & Human Colonization Intelligence Platform

**MARS ATLAS 3D** combines a cinematic, competition-ready **Next.js 15 + Three.js / React Three Fiber** planetary research platform with this repository's existing **MARSIS FastAPI + ChromaDB + NASA NTRS RAG** backend.

---

## Key Features Built

- **Cinematic 3D Homepage (`/`)**: Full-screen rotating 3D Mars globe with GLSL atmospheric Fresnel scattering, starfield, Phobos orbit, verified NASA statistics strip, and atmospheric composition charts.
- **Interactive 3D Mars Explorer (`/explore`)**: 5 viewing modes (*Natural Color*, *Topographic MOLA*, *Geological*, *Elevation*, *Scientific Grid*), 8 clickable hotspots anchored to real planetocentric coordinates (Olympus Mons, Valles Marineris, Jezero Crater, Gale Crater, Hellas Planitia, North Polar Cap, Tharsis Province, Ares Vallis), auto-rotate/labels/fullscreen controls, and WebGL fallback.
- **Interactive Mars Exploration Map (`/explore/map`)**: Equirectangular surface map with region filters, layer switcher, and NASA research links.
- **Mars Science & Research Library (`/research`)**: 5 structured tracks (Planetary Science, Water on Mars, Search for Life, Atmosphere & Climate, Geology & Mineralogy) with strict evidence-status tags (*Confirmed Discovery*, *Scientific Interpretation*, *Working Hypothesis*, *Open Question*) and internal structure visualizations.
- **NASA, ISRO & International Mission Center (`/missions`)**: Dedicated **India / ISRO Mangalyaan (MOM)** showcase (all 5 instruments: MCC, MSM, TIS, LAP, MENCA), NASA historical & active missions, ESA, UAE Hope, and China Tianwen-1 with verified operational statuses and interactive timeline filters.
- **Live Mars Newsroom (`/news`)**: Next.js API route (`/api/news`) aggregating public RSS feeds (NASA JPL, NASA Science, ESA, Space.com) with copyright-safe excerpts, outbound publisher links, search, bookmarks, pagination, and honest offline fallback portals.
- **Mars Image Gallery (`/gallery`)**: Live official NASA Image Library API proxy (`/api/nasa-images` -> `https://images-api.nasa.gov/search`) with verified fallback collection, masonry grid, full-screen lightbox zoom, credits, and original links.
- **Human Colonization Research (`/colonization`)**: 7 detailed modules (Survival, Habitats, Oxygen/MOXIE, Water Extraction, Food Production, Energy Systems, Human Health) with Technology Readiness Level badges.
- **Future Mars Colony 3D (`/colony`)**: Interactive 3D Martian research base featuring 10 clickable modules (pressurized hab dome, hydroponic greenhouse, ISRU O₂ plant, Rodwell ice extractor, solar farm, Kilopower fission reactor, comms dish, landing pad, rover, subsurface bunker).
- **Mars Mission Simulator (`/tools/simulator`)**: Interactive crew/duration/ISRU/recycling estimator with transparent formulas, mass breakdown chart, animated Earth → Mars Hohmann transfer trajectory, and clear educational-estimate disclaimer.
- **Mars vs Earth Comparison (`/tools/compare`)**: 12+ physical, orbital, and habitability comparisons with Earth/Mars focus toggle and Recharts radar/bar visualizations.
- **Live Mars Time Calculator & Learning Hub (`/tools/learn`)**: Real-time NASA GISS Mars24 MTC, MSD, Jezero/Gale LMST clocks, multi-difficulty quiz with local leaderboard, flip flashcards, and searchable glossary.
- **Research Document Library (`/documents`)**: Searches all **36 real NASA NTRS PDFs** indexed locally in `data/metadata/manifest.json` plus curated ISRO/ESA references.
- **AI Research Assistant (`/assistant`)**: Connects live to the MARSIS FastAPI RAG backend (`http://localhost:8000`) when running, and seamlessly falls back to **Grounded Search** over verified Mars dossiers + `manifest.json` when offline. Never invents discoveries.
- **Deep MARSIS Technical Console (`/marsis`)**: Preserves all original FastAPI/ChromaDB/NTRS evaluation, PDF report export, and ingestion views.
- **About & Source-Adapter Registry (`/about`)**: Live backend status check, verified NASA/ISRO/ESA source registry, and lightweight source manager preview.

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts
- **3D Engine**: Three.js, React Three Fiber v9, @react-three/drei v10, custom GLSL atmospheric shaders, procedural anatomically positioned Mars equirectangular maps (works 100% offline with zero broken texture links)
- **Backend (Optional Deep RAG)**: Python FastAPI (`backend/`), ChromaDB, BM25Okapi, Cross-Encoder Reranking, NASA NTRS PDF ingestion, SQLite/PostgreSQL-ready

---

## Quick Start (Windows / macOS / Linux)

### Option A — Frontend Only (Instant Live Demo Mode)
No API keys or Python backend required. All 3D scenes, scientific libraries, simulator, NASA Images API, RSS newsroom, document library (`manifest.json`), and grounded AI search work immediately.

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```
Open **http://localhost:3000**

### Option B — Full Stack (Frontend + MARSIS Python FastAPI RAG Backend)
```powershell
# Terminal 1: Start existing MARSIS backend (port 8000)
python run.py

# Terminal 2: Start MARS ATLAS 3D frontend (port 3000)
cd frontend
npm run dev
```
- **MARS ATLAS 3D**: http://localhost:3000
- **Deep MARSIS Console**: http://localhost:3000/marsis
- **FastAPI Docs**: http://localhost:8000/docs

### Optional: Real NASA High-Resolution Mars Texture Override
Procedural equirectangular Mars textures work instantly offline. If you wish to mount NASA's official public-domain Mars textures, consult:
- https://science.nasa.gov/3d-resources/mars/
- https://science.nasa.gov/resource/planet-mars-3d-model/

---

## Environment Variables (`frontend/.env.local`)

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | No | `http://localhost:8000` | Client-side URL for `/marsis` deep console |
| `MARSIS_BACKEND_URL` | No | `http://localhost:8000` | Server-side proxy URL for `/api/assistant` and `/api/sources` |
| `DATABASE_URL` | No | — | Optional PostgreSQL/Supabase persistence |

Backend LLM keys (`DEEPSEEK_API_KEY`, `OPENAI_API_KEY`, `OLLAMA_BASE_URL`) belong **only** in the root `.env` file and are never exposed to the browser.

---

## Production Build & Testing

```powershell
cd frontend
npm run build
npm run start
```

Backend automated tests (if Python venv is active):
```powershell
python run.py --test
python run.py --eval
```

---

## Deployment

- **Frontend (Vercel)**: Set Root Directory to `frontend/`, build command `npm run build`, and optionally set `MARSIS_BACKEND_URL` to your hosted FastAPI instance.
- **Backend (Render / Railway / Docker / VPS)**: Deploy `backend/` with `uvicorn backend.main:app --host 0.0.0.0 --port 8000`.

---

## Scientific Integrity & Disclaimer

1. No extraterrestrial life has been confirmed on Mars. Organic molecules, ancient river deltas, and seasonal methane signals are explicitly tagged according to current peer-reviewed evidence status.
2. Mission statuses distinguish **Active**, **Completed** (e.g., ISRO Mangalyaan, Ingenuity, InSight, Phoenix), and **Proposed / In Development** missions accurately.
3. All **Mission Simulator** outputs are simplified educational estimates and not certified flight-engineering plans.
4. Newsroom feeds display headlines, permitted short excerpts, publisher attributions, and direct links to original sources without reproducing copyrighted articles.
