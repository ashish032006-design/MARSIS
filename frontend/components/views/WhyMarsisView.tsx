"use client";

import React from "react";
import { ArrowDown, Cpu, Database, Layers, ShieldAlert } from "lucide-react";

const PIPELINE_STEPS = [
  { name: "NASA NTRS", desc: "Official public REST API (ntrs.nasa.gov/api)" },
  { name: "Research Collection", desc: "5 Mars domains, deduplication & rate-limiting" },
  { name: "PDF Processing", desc: "Validated PDF download & SHA-256 verification" },
  { name: "Text Extraction", desc: "PyMuPDF page-by-page extraction & scan detection" },
  { name: "Document Chunking", desc: "LangChain 900-token chunks, 150-token overlap" },
  { name: "Embedding Generation", desc: "Local CPU SentenceTransformers (BAAI/bge-small-en-v1.5)" },
  { name: "ChromaDB", desc: "Persistent vector storage at data/chroma_db/" },
  { name: "Hybrid Retrieval", desc: "Semantic Search + BM25 + Reciprocal Rank Fusion" },
  { name: "Cross-Encoder Reranking", desc: "ms-marco-MiniLM-L-6-v2 precision reranking" },
  { name: "LLM / RAG", desc: "LangChain DeepSeek / OpenAI / Ollama / Extractive Mode" },
  { name: "MARSIS Research Dashboard", desc: "Traceable answers, citations & PDF reports" },
];

const CHALLENGES = [
  {
    num: "01",
    title: "Protecting Astronauts from Deep-Space Radiation",
    detail:
      "Beyond low-Earth orbit, crews experience chronic Galactic Cosmic Rays (GCR) and intense Solar Particle Events (SPE). MARSIS surfaces NASA shielding material trade-offs and storm shelter studies.",
  },
  {
    num: "02",
    title: "Maintaining Life Support for Long-Duration Missions",
    detail:
      "Multi-year Mars missions cannot rely on frequent cargo resupply. MARSIS synthesizes NASA ECLSS research on closed-loop O2 generation, Sabatier reactors, and water recovery reliability.",
  },
  {
    num: "03",
    title: "Designing Reliable Spacecraft & Habitats",
    detail:
      "From transit habitats and nuclear/solar propulsion to high-mass Mars Entry, Descent, and Landing (EDL), MARSIS connects structural, thermal, and power engineering findings.",
  },
  {
    num: "04",
    title: "Planning Interplanetary Travel & Surface Operations",
    detail:
      "Conjunction vs. opposition trajectories, launch windows, ISRU logistics, and in-space abort contingencies require cross-referencing decades of NASA Design Reference Architectures.",
  },
  {
    num: "05",
    title: "Organizing Large Volumes of NASA Research",
    detail:
      "Thousands of pages of technical reports are difficult to search manually. MARSIS turns raw NTRS PDFs into page-level, scientifically traceable engineering knowledge.",
  },
];

const TECH_STACK = [
  { layer: "Data Source", tech: "NASA Technical Reports Server (NTRS) OpenAPI v1" },
  { layer: "PDF Extraction", tech: "PyMuPDF (primary) + pdfplumber fallback" },
  { layer: "Chunking & RAG", tech: "LangChain RecursiveCharacterTextSplitter + tiktoken" },
  { layer: "Embeddings", tech: "SentenceTransformers (BAAI/bge-small-en-v1.5, local CPU)" },
  { layer: "Vector Database", tech: "ChromaDB persistent store (pgvector-ready interface)" },
  { layer: "Hybrid Retrieval", tech: "ChromaDB Semantic + BM25Okapi + RRF + CrossEncoder" },
  { layer: "LLM Providers", tech: "DeepSeek, OpenAI-compatible, Ollama, or Extractive Mode" },
  { layer: "Backend & Storage", tech: "Python FastAPI, SQLAlchemy SQLite, ReportLab PDF" },
  { layer: "Frontend UI", tech: "Next.js, React, TypeScript, Tailwind CSS, Recharts, Lucide" },
];

export function WhyMarsisView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Why MARSIS Matters & System Architecture
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Connecting authentic NASA research into searchable, verifiable aerospace knowledge.
        </p>
      </div>

      {/* Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
        <div>
          <span className="font-bold block text-sm text-amber-100 mb-0.5">
            Research & Decision-Support Scope Notice
          </span>
          MARSIS is an AI-assisted research and preliminary decision-support platform grounded in public NASA NTRS documents. It is NOT a replacement for NASA engineers, validated flight-dynamics simulations, or professional medical and aerospace engineering assessments.
        </div>
      </div>

      {/* Five Challenges */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
        <h2 className="text-base font-semibold text-white">
          Five Core Challenges of Human Mars Exploration
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {CHALLENGES.map((c) => (
            <div
              key={c.num}
              className="p-4 rounded-lg bg-space-950 border border-slate-800 space-y-1.5"
            >
              <span className="text-xs font-mono text-mars-400 font-bold">
                CHALLENGE {c.num}
              </span>
              <h3 className="text-sm font-semibold text-white">{c.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{c.detail}</p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-sky-500/10 border border-sky-500/20 text-xs text-slate-200 space-y-1">
          <div className="font-semibold text-sky-300">
            How MARSIS Empowers Researchers & Students
          </div>
          <ul className="list-disc pl-4 space-y-1 text-slate-300">
            <li>Reduces literature discovery time across dense NASA technical reports.</li>
            <li>Connects findings across radiation, ECLSS, propulsion, EDL, and mission architecture.</li>
            <li>Preserves strict document-level and page-level traceability to original PDFs.</li>
            <li>Surfaces preliminary coverage gaps and supports structured multi-report trade comparisons.</li>
          </ul>
        </div>
      </div>

      {/* Architecture & Tech Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-sky-400" />
            <h2 className="text-base font-semibold text-white">
              End-to-End MARSIS Architecture Diagram
            </h2>
          </div>
          <div className="flex flex-col items-center space-y-1.5">
            {PIPELINE_STEPS.map((step, i) => (
              <React.Fragment key={step.name}>
                <div className="w-full p-2.5 rounded-lg bg-space-950 border border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-sky-300">
                    {step.name}
                  </span>
                  <span className="text-[11px] text-slate-400 text-right">
                    {step.desc}
                  </span>
                </div>
                {i < PIPELINE_STEPS.length - 1 && (
                  <ArrowDown className="w-3.5 h-3.5 text-slate-600" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-mars-400" />
            <h2 className="text-base font-semibold text-white">
              Technology Stack
            </h2>
          </div>
          <div className="space-y-2">
            {TECH_STACK.map((row) => (
              <div
                key={row.layer}
                className="p-3 rounded-lg bg-space-950 border border-slate-800 flex items-center justify-between gap-4 text-xs"
              >
                <span className="font-semibold text-slate-300">{row.layer}</span>
                <span className="text-sky-300 text-right font-mono text-[11px]">
                  {row.tech}
                </span>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-lg bg-space-950 border border-slate-800 text-xs text-slate-400 flex items-start gap-2.5">
            <Database className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              All retrieved documents are publicly accessible records harvested from{" "}
              <span className="text-slate-200 font-mono">ntrs.nasa.gov/api</span>{" "}
              and stored locally with SHA-256 verification and persistent ChromaDB vectors.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
