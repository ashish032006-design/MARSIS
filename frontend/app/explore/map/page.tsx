"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Globe2, ExternalLink, MapPin } from "lucide-react";
import { MARS_HOTSPOTS, type MarsHotspot } from "@/lib/data/marsHotspots";
import { getMarsTextures, type MarsViewMode } from "@/components/three/ProceduralMarsMaps";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Volcano", "Canyon", "Crater", "Basin", "Polar", "Volcanic Province", "River Valley"];

export default function MarsMapPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [layer, setLayer] = useState<MarsViewMode>("topographic");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<MarsHotspot>(MARS_HOTSPOTS[2]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const tex = getMarsTextures().maps[layer];
    const src = tex.image as HTMLCanvasElement;
    if (!src) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = src.width;
    canvas.height = src.height;
    ctx.drawImage(src, 0, 0);

    // Draw subtle graticule grid
    ctx.strokeStyle = "rgba(139, 220, 245, 0.2)";
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = ((90 - lat) / 180) * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    for (let lon = -150; lon <= 150; lon += 30) {
      const x = ((lon + 180) / 360) * canvas.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
  }, [layer]);

  const filtered = filter === "All" ? MARS_HOTSPOTS : MARS_HOTSPOTS.filter((h) => h.category === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow="Cartography & Landing Sites"
          title="Interactive Mars Exploration Map"
          description="Equirectangular global projection displaying major volcanoes, canyons, river deltas, impact basins, and rover landing zones. Map layers are illustrative procedural renders aligned to real planetocentric coordinates."
        />
        <Link href="/explore" className="btn-primary">
          <Globe2 className="h-4 w-4" /> Open 3D Globe
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                filter === c
                  ? "border-[#E67E45] bg-[#E67E45]/15 text-[#E67E45]"
                  : "border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-white/30"
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {(["natural", "topographic", "geological", "scientific"] as MarsViewMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setLayer(m)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-[11px] font-semibold capitalize",
                layer === m
                  ? "border-[#8BDCF5] bg-[#8BDCF5]/15 text-sky-700 dark:text-[#8BDCF5]"
                  : "border-slate-300 dark:border-white/10 text-slate-500 dark:text-slate-400"
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Map Canvas */}
        <div className="lg:col-span-8">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/15 bg-[#05070D] shadow-2xl">
            <canvas ref={canvasRef} className="block w-full h-auto" />
            {/* Marker Pins */}
            {filtered.map((spot) => {
              const left = `${((spot.lon + 180) / 360) * 100}%`;
              const top = `${((90 - spot.lat) / 180) * 100}%`;
              const active = selected.id === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelected(spot)}
                  style={{ left, top }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                  title={spot.name}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform",
                      active ? "scale-150 ring-4 ring-[#8BDCF5]/50" : "group-hover:scale-125"
                    )}
                    style={{ backgroundColor: spot.color }}
                  />
                  <span className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap rounded bg-[#05070D]/90 px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-95 shadow">
                    {spot.name.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>-180°W ← Equirectangular Projection (0° Prime Meridian) → +180°E</span>
            <span>{filtered.length} features plotted</span>
          </div>
        </div>

        {/* Location Card */}
        <GlassCard className="lg:col-span-4 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="eyebrow">{selected.category}</span>
              <h3 className="mt-2 font-display text-xl font-bold">{selected.name}</h3>
            </div>
            <MapPin className="h-5 w-5 text-[#E67E45] shrink-0" />
          </div>

          <img
            src={selected.imageUrl}
            alt={selected.name}
            className="h-40 w-full rounded-xl object-cover border border-white/10"
          />

          <div className="flex flex-wrap items-center gap-2">
            <EvidenceBadge label={selected.evidenceLevel} />
            <span className="font-mono text-[11px] text-slate-500 dark:text-[#8BDCF5]">
              {selected.lat.toFixed(2)}°N, {selected.lon.toFixed(2)}°E
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {selected.summary}
          </p>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {selected.geologicalHistory}
          </p>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Missions Visited / Studying
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selected.missions.map((m) => (
                <span key={m} className="rounded-md bg-slate-200/70 dark:bg-white/10 px-2 py-0.5 text-[11px]">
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
            Official NASA Record <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </GlassCard>
      </div>
    </div>
  );
}
