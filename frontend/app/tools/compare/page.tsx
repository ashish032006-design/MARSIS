"use client";

import React, { useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { EARTH_VS_MARS } from "@/lib/data/marsFacts";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/utils";

export default function ComparePage() {
  const [focus, setFocus] = useState<"both" | "earth" | "mars">("both");
  const [cat, setCat] = useState("All");

  const cats = ["All", "Physical", "Orbital", "Environment", "Habitability"];
  const filtered = cat === "All" ? EARTH_VS_MARS : EARTH_VS_MARS.filter((m) => m.category === cat);

  const radarData = EARTH_VS_MARS.slice(0, 6).map((m) => ({
    metric: m.metric.split(" ")[0],
    Earth: m.earthScore,
    Mars: m.marsScore,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow="Comparative Planetology"
          title="Mars vs Earth Comparison Dashboard"
          description="Side-by-side physical, orbital, atmospheric, and habitability parameters sourced directly from NASA NSSDCA, GISS Mars24, and Curiosity RAD."
        />

        {/* Planet Focus Toggle */}
        <div className="inline-flex rounded-xl border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-white/5 p-1">
          {(["both", "earth", "mars"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFocus(f)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                focus === f
                  ? f === "mars"
                    ? "bg-[#E67E45] text-white"
                    : f === "earth"
                    ? "bg-sky-500 text-white"
                    : "bg-slate-900 text-white dark:bg-white dark:text-[#05070D]"
                  : "text-slate-600 dark:text-slate-300"
              )}
            >
              {f === "both" ? "Compare Both" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-5">
          <h3 className="font-display text-lg font-bold">Normalized Planetary Profile (0–100 Index)</h3>
          <div className="mt-3 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.22)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                {(focus === "both" || focus === "earth") && (
                  <Radar name="Earth" dataKey="Earth" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.3} />
                )}
                {(focus === "both" || focus === "mars") && (
                  <Radar name="Mars" dataKey="Mars" stroke="#E67E45" fill="#E67E45" fillOpacity={0.35} />
                )}
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B1220",
                    border: "1px solid rgba(139,220,245,0.25)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <h3 className="font-display text-lg font-bold">Relative Magnitude Comparison</h3>
          <div className="mt-3 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filtered.slice(0, 6)} margin={{ top: 10, right: 10, left: -18, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="id" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B1220",
                    border: "1px solid rgba(139,220,245,0.25)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                {(focus === "both" || focus === "earth") && (
                  <Bar dataKey="earthScore" name="Earth (normalized)" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                )}
                {(focus === "both" || focus === "mars") && (
                  <Bar dataKey="marsScore" name="Mars (normalized)" fill="#E67E45" radius={[6, 6, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Category Filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium",
              cat === c
                ? "border-[#E67E45] bg-[#E67E45]/15 text-[#E67E45]"
                : "border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Comparison Cards */}
      <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <GlassCard key={item.id} hover className="flex flex-col justify-between p-5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                {item.category}
              </div>
              <h4 className="mt-1 font-display text-lg font-bold">{item.metric}</h4>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div
                  className={cn(
                    "rounded-xl border p-3 transition",
                    focus === "mars" ? "opacity-40" : "border-sky-500/25 bg-sky-500/10"
                  )}
                >
                  <div className="text-[10px] font-bold uppercase text-sky-600 dark:text-[#8BDCF5]">Earth</div>
                  <div className="mt-1 text-xs font-bold">{item.earth}</div>
                </div>
                <div
                  className={cn(
                    "rounded-xl border p-3 transition",
                    focus === "earth" ? "opacity-40" : "border-[#E67E45]/30 bg-[#E67E45]/10"
                  )}
                >
                  <div className="text-[10px] font-bold uppercase text-[#E67E45]">Mars</div>
                  <div className="mt-1 text-xs font-bold">{item.mars}</div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {item.notes}
              </p>
            </div>

            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-[10px] font-medium text-[#8BDCF5] hover:underline"
            >
              Source: {item.source} <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
