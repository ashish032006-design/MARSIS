"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Network, RefreshCw, Search } from "lucide-react";
import { api } from "@/services/api";

export function KnowledgeExplorerView() {
  const [graph, setGraph] = useState<any>(null);
  const [gaps, setGaps] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchRes, setSearchRes] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  const loadAll = async () => {
    const [g, gp] = await Promise.all([
      api.getKnowledgeGraph(),
      api.getResearchGaps(),
    ]);
    setGraph(g);
    setGaps(gp);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const runDirectHybridSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await api.hybridSearch({ query: searchQuery, top_k: 8 });
      setSearchRes(res);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Scientific Knowledge Explorer & Preliminary Gap Analysis
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Cross-disciplinary relationships, direct Hybrid Retrieval inspector, and local corpus coverage gaps.
          </p>
        </div>
        <button
          onClick={loadAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-space-800 border border-slate-700 text-xs text-slate-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Recompute
        </button>
      </div>

      {/* Scientific Knowledge Explorer */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-sky-400" />
          <h2 className="text-base font-semibold text-white">
            Cross-Disciplinary Mars Engineering Relationships
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(graph?.nodes || []).map((n: any) => (
            <div
              key={n.id}
              className="p-3.5 rounded-lg bg-space-950 border border-slate-800"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-sky-300">
                  {n.label}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-200">
                  {n.document_count} docs
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Domain: {n.category}
              </div>
              {n.sample_nasa_ids?.length > 0 && (
                <div className="text-[10px] font-mono text-slate-500 mt-1.5 truncate">
                  IDs: {n.sample_nasa_ids.join(", ")}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-2 pt-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            System Interdependencies
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {(graph?.edges || []).map((e: any, idx: number) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-space-950/70 border border-slate-800/80 text-xs flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-white">
                    {e.source} ↔ {e.target}
                  </div>
                  <div className="text-slate-400 mt-0.5">{e.rationale}</div>
                </div>
                <span className="shrink-0 font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-sky-300">
                  {e.shared_documents} shared
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Research Gap Identification */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Preliminary Corpus Observation: </span>
            {gaps?.disclaimer}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-4">Research Topic</th>
                <th className="py-2 pr-4">Category</th>
                <th className="py-2 pr-4">Matching Reports</th>
                <th className="py-2 pr-4">Coverage</th>
                <th className="py-2">Observation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(gaps?.observations || []).map((obs: any) => (
                <tr key={obs.topic}>
                  <td className="py-2.5 pr-4 font-medium text-white">
                    {obs.topic}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-400">{obs.category}</td>
                  <td className="py-2.5 pr-4 font-mono text-sky-300">
                    {obs.matching_reports_count}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-slate-300">
                    {obs.coverage_percent}%
                  </td>
                  <td className="py-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        obs.status.includes("Under")
                          ? "bg-amber-500/20 text-amber-300"
                          : obs.status.includes("Moderate")
                          ? "bg-sky-500/20 text-sky-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {obs.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hybrid Retrieval Inspector */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-3">
        <h2 className="text-base font-semibold text-white">
          Direct Hybrid Retrieval Inspector (Semantic + BM25 + RRF + Reranker)
        </h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runDirectHybridSearch()}
            placeholder="Inspect raw hybrid retrieval scores (e.g., Sabatier CO2 reduction, GCR polyethylene shielding)..."
            className="flex-1 px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
          />
          <button
            onClick={runDirectHybridSearch}
            disabled={searching}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
          >
            <Search className="w-3.5 h-3.5" />
            {searching ? "Searching..." : "Inspect"}
          </button>
        </div>

        {searchRes && (
          <div className="space-y-2 pt-2">
            {(searchRes.results || []).map((r: any) => (
              <div
                key={r.chunk_id}
                className="p-3 rounded-lg bg-space-950 border border-slate-800 text-xs space-y-1"
              >
                <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px]">
                  <span className="text-sky-300">
                    NASA {r.metadata?.document_id} · p.{r.metadata?.page_number} ·{" "}
                    {r.metadata?.title}
                  </span>
                  <span className="text-emerald-300">
                    Rerank {Number(r.rerank_score || 0).toFixed(3)} | RRF{" "}
                    {Number(r.rrf_score || 0).toFixed(4)} | Sem{" "}
                    {Number(r.semantic_score || 0).toFixed(3)} | BM25{" "}
                    {Number(r.bm25_score || 0).toFixed(2)}
                  </span>
                </div>
                <p className="text-slate-300 line-clamp-3">{r.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
