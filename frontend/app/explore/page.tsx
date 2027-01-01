"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Tag,
  ExternalLink,
  MapPin,
  Layers,
  Map as MapIcon,
  X,
} from "lucide-react";
import { MARS_HOTSPOTS, type MarsHotspot } from "@/lib/data/marsHotspots";
import type { MarsViewMode } from "@/components/three/ProceduralMarsMaps";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { cn } from "@/lib/utils";

const MarsGlobe = dynamic(
  () => import("@/components/three/MarsGlobe").then((m) => m.MarsGlobe),
  { ssr: false }
);

const VIEW_MODES: { id: MarsViewMode; label: string; note: string }[] = [
  { id: "natural", label: "Natural Color", note: "Illustrative albedo & iron-oxide surface" },
  { id: "topographic", label: "Topographic", note: "Illustrative MOLA-style elevation palette" },
  { id: "geological", label: "Geological", note: "Illustrative province classification" },
  { id: "elevation", label: "Elevation", note: "Thermal height contours" },
  { id: "scientific", label: "Scientific Grid", note: "Lat/lon graticule & polar ice highlights" },
];

export default function ExploreMarsPage() {
  const [mode, setMode] = useState<MarsViewMode>("natural");
  const [selected, setSelected] = useState<MarsHotspot | null>(MARS_HOTSPOTS[2]); // Jezero default
  const [autoRotate, setAutoRotate] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <div className={cn("min-h-screen bg-[#05070D] text-white", fullscreen ? "fixed inset-0 z-50" : "pt-16")}>
      <div className={cn("relative grid w-full", fullscreen ? "h-screen" : "min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)]", "lg:grid-cols-12")}>
        {/* 3D Canvas Viewport */}
        <div className="relative h-[58vh] lg:col-span-8 lg:h-full">
          <MarsGlobe
            mode={mode}
            showHotspots
            selectedHotspotId={selected?.id || null}
            onSelectHotspot={(h) => {
              setSelected(h);
              setAutoRotate(false);
            }}
            autoRotate={autoRotate}
            showLabels={showLabels}
            showOrbit
          />

          {/* Top-left Mode HUD */}
          <div className="pointer-events-auto absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/15 bg-[#0B1220]/80 p-1.5 backdrop-blur-xl">
              {VIEW_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-all",
                    mode === m.id
                      ? "bg-gradient-to-r from-[#C75B39] to-[#E67E45] text-white shadow-md"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0B1220]/80 p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setAutoRotate(!autoRotate)}
                title={autoRotate ? "Pause rotation" : "Resume rotation"}
                className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
              >
                {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowLabels(!showLabels)}
                title="Toggle labels"
                className={cn("rounded-lg p-2 hover:bg-white/10", showLabels ? "text-[#8BDCF5]" : "text-slate-400")}
              >
                <Tag className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(!fullscreen)}
                title={fullscreen ? "Exit full screen" : "Full screen exploration"}
                className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
              >
                {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Bottom-left Quick Hotspot Selector + Illustrative Notice */}
          <div className="absolute bottom-4 left-4 right-4 z-20 space-y-2">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {MARS_HOTSPOTS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setSelected(h);
                    setAutoRotate(false);
                  }}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition",
                    selected?.id === h.id
                      ? "border-[#8BDCF5] bg-[#8BDCF5]/20 text-white"
                      : "border-white/15 bg-[#0B1220]/75 text-slate-300 hover:border-white/35"
                  )}
                >
                  <span
                    className="mr-1.5 inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: h.color }}
                  />
                  {h.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 backdrop-blur">
                <Layers className="h-3 w-3 text-[#8BDCF5]" />
                {VIEW_MODES.find((m) => m.id === mode)?.note} — procedural globe anchored to real coordinates
              </span>
              <Link href="/explore/map" className="inline-flex items-center gap-1 rounded-full border border-[#8BDCF5]/30 bg-[#0B1220]/80 px-2.5 py-1 text-[#8BDCF5] hover:bg-[#8BDCF5]/15">
                <MapIcon className="h-3 w-3" /> Open 2D Map View
              </Link>
            </div>
          </div>
        </div>

        {/* Right Side Information Panel */}
        <aside className="flex flex-col overflow-y-auto border-t border-white/10 bg-[#0B1220]/95 p-5 lg:col-span-4 lg:h-full lg:border-l lg:border-t-0">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="eyebrow">{selected.category}</span>
                  <h1 className="mt-2 font-display text-2xl font-bold text-white">
                    {selected.name}
                  </h1>
                </div>
                <div className="flex items-center gap-1.5">
                  <BookmarkButton
                    item={{
                      id: `hotspot-${selected.id}`,
                      type: "hotspot",
                      title: selected.name,
                      url: selected.nasaUrl,
                      subtitle: `${selected.lat}°, ${selected.lon}° · ${selected.category}`,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Clear selection"
                    className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/10 bg-black/50">
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="h-44 w-full object-cover"
                  loading="lazy"
                />
                <div className="px-3 py-1.5 text-[10px] text-slate-400">
                  Credit: {selected.imageCredit}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Coordinates</div>
                  <div className="mt-1 font-mono font-semibold text-[#8BDCF5]">
                    {selected.lat.toFixed(2)}°N, {selected.lon.toFixed(2)}°E
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Elevation</div>
                  <div className="mt-1 font-semibold text-white">{selected.elevation}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <EvidenceBadge label={selected.evidenceLevel} />
                <span className="text-[11px] text-slate-400">{selected.dimensions}</span>
              </div>

              <p className="text-xs leading-relaxed text-slate-200">{selected.summary}</p>

              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#E67E45]">
                  Geological History
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">{selected.geologicalHistory}</p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#8BDCF5]">
                  Scientific Importance
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">{selected.scientificImportance}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Key Discoveries
                </h3>
                <ul className="space-y-1.5">
                  {selected.discoveries.map((d, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Related Missions
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selected.missions.map((m) => (
                    <span
                      key={m}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <a
                href={selected.nasaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full"
              >
                View Official NASA Research
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center p-6">
              <MapPin className="mb-3 h-10 w-10 text-[#E67E45]" />
              <h2 className="font-display text-lg font-bold">Select a Martian Location</h2>
              <p className="mt-2 text-xs text-slate-400">
                Click any glowing beacon on the 3D globe or choose a region below to inspect its geology, discoveries, and NASA imagery.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
