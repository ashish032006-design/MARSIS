"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  ExternalLink,
  X,
  ZoomIn,
  ZoomOut,
  Download,
  Image as ImageIcon,
} from "lucide-react";
import { GALLERY_CATEGORIES, type GalleryImageItem } from "@/lib/data/galleryFallback";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { cn } from "@/lib/utils";

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryImageItem[]>([]);
  const [mode, setMode] = useState<"live" | "fallback">("live");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<GalleryImageItem | null>(null);
  const [zoom, setZoom] = useState(1);

  const loadImages = useCallback(async (cat: string, q: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ category: cat });
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/nasa-images?${params.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
      setMode(data.mode || "fallback");
    } catch {
      setMode("fallback");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadImages(category, query);
  }, [category, loadImages]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow="Official Public Imagery"
          title="Mars Image & Media Gallery"
          description="High-resolution photographs powered directly by the official NASA Image and Video Library API (images-api.nasa.gov) with verified credits and original source links."
        />
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold",
            mode === "live"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
          )}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          {mode === "live" ? "Live NASA Images API" : "Verified Local Fallback Collection"}
        </span>
      </div>

      {/* Search + Category Pills */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadImages(category, query);
        }}
        className="mt-6 glass-panel rounded-2xl p-4 space-y-3"
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search NASA archive (e.g. 'sunset Gale', 'Olympus Mons', 'Ingenuity')..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#8BDCF5]"
            />
          </div>
          <button type="submit" className="btn-primary py-2 text-xs">
            Search
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {GALLERY_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCategory(c);
                setQuery("");
              }}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition",
                category === c
                  ? "border-[#8BDCF5] bg-[#8BDCF5]/15 text-sky-700 dark:text-[#8BDCF5]"
                  : "border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-300"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </form>

      {/* Masonry Layout */}
      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="glass-panel h-56 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="mt-8 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3 xl:columns-4">
          {items.map((img) => (
            <div
              key={img.id}
              onClick={() => {
                setLightbox(img);
                setZoom(1);
              }}
              className="group break-inside-avoid cursor-pointer overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1220] shadow-md transition-all hover:border-[#E67E45]/50 hover:shadow-xl"
            >
              <div className="relative overflow-hidden bg-black">
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  loading="lazy"
                  className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute right-2 top-2">
                  <BookmarkButton
                    item={{
                      id: `img-${img.id}`,
                      type: "gallery",
                      title: img.title,
                      url: img.sourceUrl,
                      subtitle: img.credit,
                    }}
                  />
                </div>
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#8BDCF5]">
                  <span className="font-semibold uppercase">{img.agency}</span>
                  <span>{img.dateCreated}</span>
                </div>
                <h3 className="mt-1 text-xs font-bold leading-snug text-slate-900 dark:text-white line-clamp-2">
                  {img.title}
                </h3>
                <p className="mt-1 text-[10px] text-slate-500 truncate">{img.credit}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md">
          <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B1220] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="truncate pr-4">
                <div className="font-display text-sm font-bold truncate">{lightbox.title}</div>
                <div className="text-[11px] text-slate-400">
                  {lightbox.credit} · {lightbox.dateCreated} · ID: {lightbox.id}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(1)))}
                  className="rounded-lg border border-white/15 p-1.5 hover:bg-white/10"
                  title="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs px-1">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.3).toFixed(1)))}
                  className="rounded-lg border border-white/15 p-1.5 hover:bg-white/10"
                  title="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <a
                  href={lightbox.imageUrl}
                  target="_blank"
                  download
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 p-1.5 hover:bg-white/10"
                  title="Open full image"
                >
                  <Download className="h-4 w-4" />
                </a>
                <a
                  href={lightbox.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[#8BDCF5]/40 bg-[#8BDCF5]/15 px-2.5 py-1.5 text-xs font-semibold text-[#8BDCF5] inline-flex items-center gap-1"
                >
                  NASA <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="rounded-lg border border-white/15 p-1.5 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-black flex items-center justify-center p-4">
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title}
                style={{ transform: `scale(${zoom})` }}
                className="max-h-[65vh] w-auto object-contain transition-transform duration-200"
              />
            </div>

            {lightbox.description && (
              <div className="border-t border-white/10 px-5 py-3 text-xs leading-relaxed text-slate-300 max-h-28 overflow-y-auto">
                {lightbox.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
