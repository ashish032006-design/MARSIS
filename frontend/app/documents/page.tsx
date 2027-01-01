"use client";

import React, { useEffect, useState } from "react";
import { Search, FileText, ExternalLink, Download, ChevronDown, ChevronUp } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";

interface DocItem {
  nasa_id: string;
  title: string;
  authors: string;
  publication_year: string;
  category: string;
  center?: string;
  source_url: string;
  pdf_url?: string;
  page_count?: number;
  processing_status?: string;
  abstract?: string;
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [totalIndexed, setTotalIndexed] = useState(0);
  const [category, setCategory] = useState("All");
  const [agency, setAgency] = useState("All");
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const qs = new URLSearchParams({ category, agency, q });
      const res = await fetch(`/api/documents?${qs.toString()}`);
      const data = await res.json();
      if (!active) return;
      setDocs(data.documents || []);
      setCategories(data.categories || ["All"]);
      setTotalIndexed(data.totalLocalIndexed || 0);
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, [category, agency, q]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="NASA NTRS · ISRO · ESA Repository"
        title="Mars Research Document Library"
        description={`Browse and search ${totalIndexed} real NASA Technical Reports indexed locally inside this workspace alongside curated ISRO and ESA scientific archives.`}
      />

      {/* Search & Filters */}
      <div className="mt-8 glass-panel grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search report titles, authors, abstracts, NASA ID..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#8BDCF5]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs outline-none"
        >
          {categories.map((c) => (
            <option key={c} value={c}>Topic: {c}</option>
          ))}
        </select>
        <select
          value={agency}
          onChange={(e) => setAgency(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs outline-none"
        >
          <option value="All">Agency: All</option>
          <option value="NASA">NASA</option>
          <option value="ISRO">ISRO</option>
          <option value="ESA">ESA</option>
        </select>
      </div>

      <div className="mt-4 text-xs text-slate-500">
        Showing <strong>{docs.length}</strong> scientific document{docs.length === 1 ? "" : "s"}
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-panel h-28 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {docs.map((doc) => {
            const isOpen = expanded === doc.nasa_id;
            return (
              <GlassCard key={doc.nasa_id} hover className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-3xl space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#8BDCF5]">
                        {doc.nasa_id}
                      </span>
                      <span className="rounded-full bg-slate-200 dark:bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold">
                        {doc.category}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {doc.publication_year}
                      </span>
                      {doc.processing_status === "indexed" && (
                        <EvidenceBadge label="Locally Indexed PDF" />
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold leading-snug">
                      {doc.title}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {doc.authors || "NASA Technical Author"}
                      {doc.center ? ` · ${doc.center}` : ""}
                      {doc.page_count ? ` · ${doc.page_count} pages` : ""}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <BookmarkButton
                      item={{
                        id: `doc-${doc.nasa_id}`,
                        type: "document",
                        title: doc.title,
                        url: doc.source_url,
                        subtitle: `${doc.nasa_id} · ${doc.publication_year}`,
                      }}
                    />
                    <a
                      href={doc.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs font-medium hover:border-[#8BDCF5] inline-flex items-center gap-1"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                    {doc.pdf_url && (
                      <a
                        href={doc.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-[#E67E45]/15 px-3 py-1.5 text-xs font-semibold text-[#E67E45] hover:bg-[#E67E45]/25 inline-flex items-center gap-1"
                      >
                        <Download className="h-3 w-3" /> PDF
                      </a>
                    )}
                  </div>
                </div>

                {doc.abstract && (
                  <div className="mt-3">
                    <p
                      className={`text-xs leading-relaxed text-slate-600 dark:text-slate-300 ${
                        isOpen ? "" : "line-clamp-2"
                      }`}
                    >
                      {doc.abstract}
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : doc.nasa_id)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#8BDCF5] hover:underline"
                    >
                      <FileText className="h-3 w-3" />
                      {isOpen ? "Hide abstract" : "Read full abstract"}
                      {isOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    </button>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
