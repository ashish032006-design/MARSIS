"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Building2, Wrench, Zap, AlertTriangle } from "lucide-react";
import { COLONY_STRUCTURES, type ColonyStructure } from "@/lib/data/colonizationData";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { cn } from "@/lib/utils";

const MarsColonyScene = dynamic(
  () => import("@/components/three/MarsColonyScene").then((m) => m.MarsColonyScene),
  { ssr: false }
);

export default function FutureColonyPage() {
  const [selected, setSelected] = useState<ColonyStructure>(COLONY_STRUCTURES[0]);

  return (
    <div className="min-h-screen bg-[#05070D] pt-16 text-white">
      <div className="grid min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:grid-cols-12">
        {/* 3D Colony Viewport */}
        <div className="relative h-[58vh] lg:col-span-8 lg:h-full">
          <MarsColonyScene selectedId={selected.id} onSelect={setSelected} />

          <div className="pointer-events-none absolute left-4 top-4 z-10 space-y-1.5">
            <span className="eyebrow bg-[#0B1220]/85 backdrop-blur-md">
              Interactive 3D Concept Visualization
            </span>
            <h1 className="font-display text-2xl font-bold drop-shadow-lg sm:text-3xl">
              Future Mars Research Base
            </h1>
            <p className="max-w-md text-xs text-slate-300 drop-shadow">
              Click any habitat, power plant, greenhouse, or rover to inspect engineering specs and readiness level.
            </p>
          </div>

          {/* Bottom structure quick selector */}
          <div className="absolute bottom-4 left-4 right-4 z-10 flex gap-2 overflow-x-auto pb-1">
            {COLONY_STRUCTURES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelected(s)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition",
                  selected.id === s.id
                    ? "border-[#8BDCF5] bg-[#8BDCF5]/20 text-white"
                    : "border-white/15 bg-[#0B1220]/80 text-slate-300 hover:border-white/35"
                )}
              >
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name.split(" ")[0]} {s.name.split(" ")[1]}
              </button>
            ))}
          </div>
        </div>

        {/* Spec Sidebar */}
        <aside className="flex flex-col overflow-y-auto border-t border-white/10 bg-[#0B1220]/95 p-5 lg:col-span-4 lg:h-full lg:border-l lg:border-t-0">
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                  {selected.category}
                </span>
                <EvidenceBadge label={selected.trl} />
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold">{selected.name}</h2>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E67E45]">
                <Building2 className="h-3.5 w-3.5" /> Purpose
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{selected.purpose}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8BDCF5]">
                <Wrench className="h-3.5 w-3.5" /> How It Works
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{selected.howItWorks}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                <Zap className="h-3.5 w-3.5" /> Required Resources
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selected.resources.map((r) => (
                  <span key={r} className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-200">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" /> Engineering Challenges
              </div>
              <ul className="space-y-1 text-xs text-slate-300">
                {selected.challenges.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-white/10 pt-3 text-[11px] text-slate-400">
              <strong>Reference Basis:</strong> {selected.reference}
            </div>

            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-[11px] text-amber-200">
              Note: This 3D layout is an illustrative concept visualization. Hovering modules clearly indicate whether the underlying technology is <strong>Demonstrated</strong> (e.g., MOXIE, solar), <strong>Experimental</strong> (e.g., Kilopower, hydroponics), or <strong>Proposed</strong> (e.g., sintered landing pads).
            </div>

            <Link href="/colonization" className="btn-secondary w-full">
              Read Full Colonization Research →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
