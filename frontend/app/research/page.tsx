"use client";

import React, { useState } from "react";
import { ExternalLink, AlertCircle, Layers } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  RESEARCH_CATEGORIES,
  INTERIOR_LAYERS,
  INTERNAL_COMPOSITION_CHART,
} from "@/lib/data/researchData";
import { DISCREPANCIES_NOTE } from "@/lib/data/marsFacts";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { cn } from "@/lib/utils";

export default function ResearchLibraryPage() {
  const [activeId, setActiveId] = useState(RESEARCH_CATEGORIES[0].id);
  const activeCat = RESEARCH_CATEGORIES.find((c) => c.id === activeId) || RESEARCH_CATEGORIES[0];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Scientific Knowledge Center"
        title="Mars Science & Research Library"
        description="Structured scientific dossiers separating confirmed discoveries, scientific interpretations, working hypotheses, and open questions across five core planetary disciplines."
      />

      {/* Strict Scientific Integrity Notice */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Scientific Accuracy Statement:</strong> No extraterrestrial life has been confirmed on Mars to date. Organic molecules, ancient river deltas, and seasonal methane variations are labeled explicitly according to current peer-reviewed evidence status.
        </p>
      </div>

      {/* Category Switcher */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {RESEARCH_CATEGORIES.map((cat) => {
          const isActive = cat.id === activeCat.id;
          return (
            <button
              key={cat.id}
              id={cat.id}
              type="button"
              onClick={() => setActiveId(cat.id)}
              className={cn(
                "rounded-2xl border p-4 text-left transition-all",
                isActive
                  ? "border-[#E67E45] bg-[#E67E45]/12 shadow-lg shadow-[#E67E45]/15"
                  : "glass-panel hover:border-[#8BDCF5]/40"
              )}
            >
              <div className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: cat.accent }}>
                {cat.code}
              </div>
              <div className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                {cat.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Category Details */}
      <div className="mt-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="eyebrow">{activeCat.code}</span>
            <h2 className="mt-2 font-display text-3xl font-bold">{activeCat.title}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{activeCat.tagline}</p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {activeCat.sections.map((sec) => (
            <GlassCard key={sec.title} hover className="flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold">{sec.title}</h3>
                  <EvidenceBadge label={sec.evidence} />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {sec.body}
                </p>
                <ul className="mt-4 space-y-2">
                  {sec.keyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: activeCat.accent }}
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={sec.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BDCF5] hover:underline"
              >
                Source: {sec.source}
                <ExternalLink className="h-3 w-3" />
              </a>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Interactive Interior Cross-Section & Comparison Chart */}
      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <GlassCard className="lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E67E45]">
            <Layers className="h-4 w-4" /> Planetary Interior (InSight SEIS)
          </div>
          <h3 className="mt-1 font-display text-xl font-bold">Internal Structure of Mars</h3>
          <div className="mt-5 flex justify-center">
            <div className="relative flex h-56 w-56 items-center justify-center rounded-full bg-[#E67E45] p-3 shadow-inner">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[#C75B39] p-6">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[#8F3A22] p-8">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-center text-[10px] font-bold text-[#05070D] shadow-lg">
                    Molten<br />Fe-Ni Core<br />~1,830 km
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {INTERIOR_LAYERS.map((l) => (
              <div key={l.name} className="flex items-start gap-2.5 text-xs">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: l.color }} />
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">{l.name}</span>{" "}
                  <span className="text-slate-500">({l.depth})</span> —{" "}
                  <span className="text-slate-600 dark:text-slate-300">{l.composition}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-7">
          <div className="text-xs font-bold uppercase tracking-wider text-[#8BDCF5]">
            Quantitative Comparison
          </div>
          <h3 className="mt-1 font-display text-xl font-bold">Mars vs Earth Structural Metrics</h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={INTERNAL_COMPOSITION_CHART} margin={{ top: 10, right: 16, left: -12, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis dataKey="layer" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B1220",
                    border: "1px solid rgba(139,220,245,0.25)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="mars" name="Mars" fill="#E67E45" radius={[6, 6, 0, 0]} />
                <Bar dataKey="earth" name="Earth" fill="#8BDCF5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Scientific Discrepancies Disclosure */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {DISCREPANCIES_NOTE.map((d) => (
          <GlassCard key={d.topic} className="p-5">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8BDCF5]">
              Source Reconciliation Note
            </div>
            <h4 className="mt-1 font-display text-base font-bold">{d.topic}</h4>
            <div className="mt-1 font-mono text-xs text-[#E67E45]">{d.variation}</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {d.explanation}
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-[11px]">
              {d.sources.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#8BDCF5] hover:underline"
                >
                  {s.label} <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
