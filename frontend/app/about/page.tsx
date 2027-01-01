"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Server, CheckCircle2, XCircle, ShieldCheck, Database, Plus } from "lucide-react";
import { SOURCE_REGISTRY, type VerifiedSource } from "@/lib/data/sourceRegistry";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";

export default function AboutPage() {
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [sources, setSources] = useState<VerifiedSource[]>(SOURCE_REGISTRY);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newAgency, setNewAgency] = useState("NASA");

  useEffect(() => {
    fetch("/api/sources")
      .then((r) => r.json())
      .then((d) => {
        setBackendOnline(Boolean(d.marsisBackendOnline));
        if (Array.isArray(d.sources)) setSources(d.sources);
      })
      .catch(() => setBackendOnline(false));
  }, []);

  const addCustomSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !/^https?:\/\//i.test(newUrl.trim())) return;
    setSources((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        agency: newAgency,
        title: newTitle.trim(),
        category: "Custom Exhibition Source",
        url: newUrl.trim(),
        adapterStatus: "Reference Portal",
        lastVerified: new Date().toISOString().slice(0, 7),
        notes: "Added via lightweight local admin registry (session preview).",
      },
    ]);
    setNewTitle("");
    setNewUrl("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8 space-y-12">
      <SectionHeader
        eyebrow="Project Architecture & Transparency"
        title="About MARS ATLAS 3D"
        description="A university-level space research platform engineered for live exhibitions, competitions, and scientific outreach — combining WebGL 3D planetary visualization, NASA/ISRO/ESA data integration, and an NTRS RAG backend."
      />

      {/* System Status Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8BDCF5]">
            <Server className="h-4 w-4" /> MARSIS FastAPI RAG Backend
          </div>
          <div className="mt-2 flex items-center gap-2 font-display text-lg font-bold">
            {backendOnline === null ? (
              <span className="text-slate-400">Checking...</span>
            ) : backendOnline ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <span className="text-emerald-400">Online (Port 8000)</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-amber-400" />
                <span className="text-amber-400">Offline (Fallback Active)</span>
              </>
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Start with <code>python run.py</code> to enable ChromaDB semantic RAG synthesis.
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E67E45]">
            <Database className="h-4 w-4" /> Frontend Tech Stack
          </div>
          <div className="mt-2 font-display text-lg font-bold">
            Next.js 15 · React 19 · Three.js
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            React Three Fiber, Drei, Tailwind CSS, Framer Motion, Recharts, TypeScript.
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <ShieldCheck className="h-4 w-4" /> Scientific Verification Policy
          </div>
          <div className="mt-2 font-display text-lg font-bold">Zero Fabrication</div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Every metric cites NASA/ISRO/ESA sources; hypotheses and estimates are explicitly tagged.
          </p>
        </GlassCard>
      </div>

      {/* Verified Source Registry */}
      <section>
        <h2 className="font-display text-2xl font-bold mb-4">
          Verified Source-Adapter Registry ({sources.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {sources.map((s) => (
            <GlassCard key={s.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-200 dark:bg-white/10 px-2.5 py-0.5 text-[10px] font-bold">
                    {s.agency}
                  </span>
                  <EvidenceBadge label={s.adapterStatus} />
                </div>
                <h3 className="mt-2 font-display text-base font-bold">{s.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{s.notes}</p>
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200 dark:border-white/10 pt-3">
                <span>Verified: {s.lastVerified}</span>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#8BDCF5] hover:underline"
                >
                  Open Source <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Lightweight Admin Panel */}
      <GlassCard className="p-6">
        <h3 className="font-display text-xl font-bold">
          Lightweight Source Manager (Admin Preview)
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Add additional verified research portals or agency feeds for your exhibition session. For persistent multi-user storage, connect Supabase/PostgreSQL via <code>.env</code>.
        </p>
        <form onSubmit={addCustomSource} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            placeholder="Agency (e.g., JAXA)"
            value={newAgency}
            onChange={(e) => setNewAgency(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Source title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs"
          />
          <input
            type="url"
            placeholder="https://official-source.gov"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs"
          />
          <button type="submit" className="btn-primary py-2 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Source
          </button>
        </form>
      </GlassCard>
    </div>
  );
}
