"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, Globe2, ShieldAlert, CheckCircle2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { COLONIZATION_MODULES } from "@/lib/data/colonizationData";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { cn } from "@/lib/utils";

const READINESS_DATA = [
  { area: "O₂ ISRU (MOXIE)", score: 82 },
  { area: "Water Recycling", score: 88 },
  { area: "Comms Relay", score: 80 },
  { area: "Fission Power", score: 62 },
  { area: "Aeroponic Food", score: 60 },
  { area: "Regolith Habitats", score: 38 },
  { area: "0.38g Health", score: 28 },
];

export default function ColonizationPage() {
  const [selectedId, setSelectedId] = useState(COLONIZATION_MODULES[0].id);
  const current = COLONIZATION_MODULES.find((m) => m.id === selectedId) || COLONIZATION_MODULES[0];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow="Human Frontier Research"
          title="Can Humanity Live on Mars?"
          description="Seven engineering and biomedical modules analyzing what is already demonstrated in space versus what remains experimental or purely theoretical."
        />
        <Link href="/colony" className="btn-primary">
          <Globe2 className="h-4 w-4" /> Explore 3D Mars Colony
        </Link>
      </div>

      {/* Technology Readiness Chart */}
      <GlassCard className="mt-8 p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold">
              Illustrative Subsystem Readiness Snapshot (Educational Scale)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Relative qualitative maturity inspired by NASA TRL milestones — not an official NASA score.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <EvidenceBadge label="Demonstrated" />
            <EvidenceBadge label="Experimental / Partial" />
            <EvidenceBadge label="Theoretical / Proposed" />
          </div>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={READINESS_DATA} margin={{ top: 10, right: 16, left: -16, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
              <XAxis dataKey="area" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0B1220",
                  border: "1px solid rgba(139,220,245,0.25)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="score" name="Relative Maturity %" fill="#8BDCF5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Module Selector Grid */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {COLONIZATION_MODULES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedId(m.id)}
            className={cn(
              "rounded-2xl border p-4 text-left transition-all",
              selectedId === m.id
                ? "border-[#E67E45] bg-[#E67E45]/12 shadow-md"
                : "glass-panel hover:border-[#8BDCF5]/40"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold text-[#E67E45]">
                MOD 0{m.number}
              </span>
              <span className="h-2 w-2 rounded-full bg-current opacity-50" />
            </div>
            <div className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
              {m.title}
            </div>
            <div className="mt-2 font-mono text-xs text-sky-700 dark:text-[#8BDCF5]">
              {m.keyMetric}
            </div>
          </button>
        ))}
      </div>

      {/* Focused Module Detail */}
      <GlassCard className="mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">Module 0{current.number}</span>
              <EvidenceBadge label={current.trl} />
            </div>
            <h2 className="mt-3 font-display text-3xl font-bold">{current.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{current.subtitle}</p>
          </div>
          <div className="rounded-2xl border border-[#8BDCF5]/30 bg-[#8BDCF5]/10 px-5 py-3 text-right">
            <div className="font-display text-2xl font-bold text-sky-700 dark:text-[#8BDCF5]">
              {current.keyMetric}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              {current.keyMetricLabel}
            </div>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          {current.summary}
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-500 dark:text-rose-300">
              <ShieldAlert className="h-4 w-4" /> Engineering & Survival Challenges
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-200">
              {current.challenges.map((c, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> Mitigation & Emerging Solutions
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-200">
              {current.solutions.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10 pt-4">
          <a
            href={current.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BDCF5] hover:underline"
          >
            Verified Reference: {current.source} <ExternalLink className="h-3 w-3" />
          </a>
          <Link href="/tools/simulator" className="btn-secondary text-xs py-2">
            Model Resources in Mission Simulator →
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
