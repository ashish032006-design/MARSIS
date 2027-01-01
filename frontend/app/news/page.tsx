"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, ExternalLink, Search, Newspaper, AlertTriangle } from "lucide-react";
import { NEWS_CATEGORIES, type NewsArticle } from "@/lib/data/newsFallback";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { cn, formatShortDate } from "@/lib/utils";

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [mode, setMode] = useState<"live" | "mixed" | "fallback">("live");
  const [feedErrors, setFeedErrors] = useState<string[]>([]);
  const [category, setCategory] = useState("All");
  const [q, setQ] = useState("");
  const [marsOnly, setMarsOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 9;

  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ category, q, marsOnly: String(marsOnly) });
      const res = await fetch(`/api/news?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      setArticles(data.articles || []);
      setMode(data.mode || "fallback");
      setFeedErrors(data.feedErrors || []);
      setPage(1);
    } catch {
      setMode("fallback");
    } finally {
      setLoading(false);
    }
  }, [category, q, marsOnly]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const totalPages = Math.max(1, Math.ceil(articles.length / pageSize));
  const slice = articles.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow="International Space Newsroom"
          title="Live Mars News & Research Updates"
          description="Aggregated from verified public RSS feeds (NASA JPL, NASA Science, ESA, Space.com) with copyright-safe excerpts and direct outbound publisher links."
        />
        <button
          type="button"
          onClick={fetchNews}
          disabled={loading}
          className="btn-secondary text-xs py-2.5"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh Feeds
        </button>
      </div>

      {/* Live vs Fallback Status Banner */}
      <div
        className={cn(
          "mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs",
          mode === "fallback"
            ? "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200"
            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
        )}
      >
        <div className="flex items-center gap-2">
          {mode === "fallback" ? <AlertTriangle className="h-4 w-4 shrink-0" /> : <Newspaper className="h-4 w-4 shrink-0" />}
          <span>
            {mode === "live" && "Connected to live public space RSS feeds."}
            {mode === "mixed" && `Partial live feed active (temporarily unreachable: ${feedErrors.join(", ")}).`}
            {mode === "fallback" && "Live RSS feeds are currently unreachable — displaying verified official newsroom portals (no fabricated articles)."}
          </span>
        </div>
        <span className="font-mono text-[11px]">{articles.length} entries</span>
      </div>

      {/* Controls */}
      <div className="mt-6 glass-panel rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search headlines, agencies, rovers..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#8BDCF5]"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 dark:border-white/15 px-3 py-2 text-xs">
            <input
              type="checkbox"
              checked={marsOnly}
              onChange={(e) => setMarsOnly(e.target.checked)}
              className="accent-[#E67E45]"
            />
            <span>Focus on Mars-related stories</span>
          </label>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition",
                category === cat
                  ? "border-[#E67E45] bg-[#E67E45]/15 text-[#E67E45]"
                  : "border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-white/30"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-panel h-60 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : slice.length === 0 ? (
        <GlassCard className="mt-8 text-center text-sm text-slate-500">
          No news stories match that filter. Try clearing the search or unchecking Mars-only mode.
        </GlassCard>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((a) => (
            <GlassCard key={a.id} hover className="flex flex-col justify-between p-5">
              <div>
                {a.imageUrl && (
                  <img
                    src={a.imageUrl}
                    alt={a.title}
                    className="mb-3 h-36 w-full rounded-xl object-cover border border-white/10"
                    loading="lazy"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#8BDCF5]/15 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-[#8BDCF5]">
                    {a.category}
                  </span>
                  <span className="text-[10px] text-slate-500">{formatShortDate(a.publishedAt)}</span>
                </div>
                <h3 className="mt-2.5 font-display text-base font-bold leading-snug">
                  {a.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {a.summary}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-3">
                <span className="text-[11px] font-medium text-slate-500">{a.source}</span>
                <div className="flex items-center gap-2">
                  <BookmarkButton
                    item={{
                      id: `news-${a.id}`,
                      type: "news",
                      title: a.title,
                      url: a.url,
                      subtitle: `${a.source} · ${formatShortDate(a.publishedAt)}`,
                    }}
                  />
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#E67E45]/15 px-2.5 py-1.5 text-xs font-semibold text-[#E67E45] hover:bg-[#E67E45]/25"
                  >
                    Read <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-secondary py-1.5 text-xs"
          >
            Previous
          </button>
          <span className="px-3 text-xs text-slate-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-secondary py-1.5 text-xs"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
