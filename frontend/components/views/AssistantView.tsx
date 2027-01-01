"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileDown,
  FileText,
  GitCompare,
  History,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { api, Citation, LLMStatus, RetrievedChunk } from "@/services/api";

const SUGGESTED_QUESTIONS = [
  "What are the biggest radiation threats during a human mission to Mars?",
  "How can spacecraft protect astronauts from galactic cosmic radiation?",
  "How do closed-loop life support systems work?",
  "What technologies are used to recycle water in spacecraft?",
  "What are the major challenges associated with Mars entry, descent, and landing?",
  "What are the important considerations when planning a human mission to Mars?",
];

const CATEGORIES = [
  "all",
  "Human Mission to Mars",
  "Space Radiation",
  "Life Support Systems",
  "Spacecraft Design",
  "Mission Planning",
];

export function AssistantView({ initialQuestion }: { initialQuestion?: string }) {
  const [question, setQuestion] = useState(initialQuestion || "");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [topK, setTopK] = useState(8);
  const [useReranker, setUseReranker] = useState(true);
  const [streaming, setStreaming] = useState(false);

  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState<Citation[]>([]);
  const [chunks, setChunks] = useState<RetrievedChunk[]>([]);
  const [retrievalStats, setRetrievalStats] = useState<any>(null);
  const [llmStatus, setLlmStatus] = useState<LLMStatus | null>(null);
  const [historyId, setHistoryId] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const [showEvidence, setShowEvidence] = useState(true);
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfNotice, setPdfNotice] = useState("");
  const [error, setError] = useState("");

  const [history, setHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"chat" | "compare" | "history">("chat");

  // Multi-document comparison state
  const [docs, setDocs] = useState<any[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareFocus, setCompareFocus] = useState(
    "radiation shielding, engineering approaches, and mission limitations"
  );
  const [compareResult, setCompareResult] = useState<any>(null);
  const [comparing, setComparing] = useState(false);

  const loadAuxData = async () => {
    try {
      const [h, d] = await Promise.all([
        api.getHistory(),
        api.listDocuments({ status: "indexed", limit: "100" }),
      ]);
      setHistory(h);
      setDocs(d.documents || []);
    } catch {
      // ignore initial load error
    }
  };

  useEffect(() => {
    loadAuxData();
  }, []);

  useEffect(() => {
    if (initialQuestion) {
      setQuestion(initialQuestion);
      setActiveTab("chat");
    }
  }, [initialQuestion]);

  const handleAsk = async (qOverride?: string) => {
    const q = (qOverride ?? question).trim();
    if (!q || streaming) return;
    setQuestion(q);
    setStreaming(true);
    setError("");
    setPdfNotice("");
    setAnswer("");
    setCitations([]);
    setChunks([]);
    setRetrievalStats(null);
    setHistoryId(null);

    try {
      await api.streamQuestion(
        {
          question: q,
          module: "Human Mission to Mars Research Assistant",
          category_filter: categoryFilter === "all" ? null : categoryFilter,
          top_k: topK,
          use_reranker: useReranker,
        },
        {
          onMetadata: (meta) => {
            setCitations(meta.citations || []);
            setChunks(meta.retrieved_chunks || []);
            setRetrievalStats(meta.retrieval_stats || null);
          },
          onToken: (tok) => {
            setAnswer((prev) => prev + tok);
          },
          onDone: (done) => {
            setHistoryId(done.history_id);
            setLlmStatus(done.llm_status);
            setLatencyMs(done.latency_ms);
          },
        }
      );
      loadAuxData();
    } catch (e: any) {
      setError(e.message || "Query failed");
    } finally {
      setStreaming(false);
    }
  };

  const handleCopy = async () => {
    if (!answer) return;
    await navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPdf = async () => {
    if (!historyId && !question) return;
    setExportingPdf(true);
    setPdfNotice("");
    try {
      const res = await api.generateReport(
        historyId ? { history_id: historyId } : { question }
      );
      setPdfNotice(`Report generated: ${res.filename}`);
      window.open(api.getReportDownloadUrl(res.report_id), "_blank");
    } catch (e: any) {
      setError(e.message || "Failed generating PDF report");
    } finally {
      setExportingPdf(false);
    }
  };

  const toggleCompareId = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const runComparison = async () => {
    if (compareIds.length < 2) return;
    setComparing(true);
    setError("");
    try {
      const res = await api.compareReports(compareIds, compareFocus);
      setCompareResult(res);
    } catch (e: any) {
      setError(e.message || "Comparison failed");
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            AI Mars Research Assistant
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Hybrid Retrieval (ChromaDB + BM25 + RRF + Cross-Encoder Reranking) grounded in NASA NTRS PDFs.
          </p>
        </div>

        <div className="flex gap-2 bg-space-900 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab("chat")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === "chat"
                ? "bg-sky-500/20 text-sky-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Research Q&A
          </button>
          <button
            onClick={() => setActiveTab("compare")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === "compare"
                ? "bg-sky-500/20 text-sky-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            Compare Reports
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition ${
              activeTab === "history"
                ? "bg-sky-500/20 text-sky-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            History ({history.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {error}
        </div>
      )}

      {activeTab === "chat" && (
        <div className="space-y-5">
          {/* Query Bar */}
          <div className="p-4 rounded-xl bg-space-900/90 border border-slate-800 space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAsk();
                }}
                placeholder="Ask a technical question about human Mars missions, GCR radiation, ECLSS, EDL, or trajectories..."
                className="flex-1 px-4 py-2.5 rounded-lg bg-space-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
              <button
                onClick={() => handleAsk()}
                disabled={streaming || !question.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-semibold transition"
              >
                <Send className="w-4 h-4" />
                {streaming ? "Synthesizing..." : "Ask NASA Corpus"}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <label className="flex items-center gap-2">
                <span className="text-slate-400">Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-space-950 border border-slate-700 rounded px-2 py-1 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c === "all" ? "All 5 Mars Categories" : c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-slate-400">Top-K:</span>
                <select
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  className="bg-space-950 border border-slate-700 rounded px-2 py-1 text-xs"
                >
                  {[4, 6, 8, 12].map((k) => (
                    <option key={k} value={k}>
                      {k} chunks
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useReranker}
                  onChange={(e) => setUseReranker(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>Cross-Encoder Reranker</span>
              </label>
            </div>

            {/* Suggested Prompts */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SUGGESTED_QUESTIONS.map((sq) => (
                <button
                  key={sq}
                  onClick={() => handleAsk(sq)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-space-950 hover:bg-space-800 border border-slate-800 text-slate-300 hover:text-sky-300 transition"
                >
                  <Sparkles className="w-3 h-3 inline mr-1 text-sky-400" />
                  {sq}
                </button>
              ))}
            </div>
          </div>

          {/* Answer Panel */}
          {(answer || streaming) && (
            <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold">
                    {llmStatus?.active_provider?.toUpperCase() || "SYNTHESIS"}
                  </span>
                  {retrievalStats && (
                    <span className="text-slate-400 font-mono">
                      Semantic: {retrievalStats.semantic_hits} | BM25:{" "}
                      {retrievalStats.bm25_hits} | Fused:{" "}
                      {retrievalStats.fused_candidates}
                    </span>
                  )}
                  {latencyMs !== null && (
                    <span className="text-slate-500 font-mono">
                      {latencyMs.toFixed(0)} ms
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-space-800 hover:bg-space-700 text-xs text-slate-200 border border-slate-700"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    onClick={handleExportPdf}
                    disabled={exportingPdf || streaming}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-mars-500/20 hover:bg-mars-500/30 text-xs text-mars-400 border border-mars-500/40"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    {exportingPdf ? "Exporting..." : "Export PDF"}
                  </button>
                </div>
              </div>

              {pdfNotice && (
                <div className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded">
                  {pdfNotice}
                </div>
              )}

              <div className="prose prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap text-slate-200">
                {answer}
              </div>

              {/* Citations Badges */}
              {citations.length > 0 && (
                <div className="pt-3 border-t border-slate-800">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Verified NASA NTRS Citations ({citations.length})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {citations.map((c, idx) => (
                      <div
                        key={`${c.nasa_id}-${c.page_number}-${idx}`}
                        className="p-3 rounded-lg bg-space-950/90 border border-slate-800 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono text-sky-300">
                              NASA ID: {c.nasa_id} · p. {c.page_number}
                            </span>
                            <span className="text-[10px] font-mono text-emerald-300">
                              Rerank {(c.rerank_score * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-white mt-1 line-clamp-2">
                            {c.title}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {c.publication_year || "N/A"} · {c.section || c.category}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 pt-1">
                          <a
                            href={`${api.getDocumentPdfUrl(c.nasa_id)}#page=${c.page_number}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
                          >
                            <FileText className="w-3 h-3" />
                            Open Local PDF (p.{c.page_number})
                          </a>
                          <a
                            href={c.source_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white"
                          >
                            <ExternalLink className="w-3 h-3" />
                            NTRS Record
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Expandable Evidence Chunks */}
              {chunks.length > 0 && (
                <div className="pt-2">
                  <button
                    onClick={() => setShowEvidence(!showEvidence)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    {showEvidence ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    Retrieved Passage Evidence & Hybrid Scores ({chunks.length})
                  </button>
                  {showEvidence && (
                    <div className="mt-3 space-y-2.5">
                      {chunks.map((ch) => (
                        <div
                          key={ch.chunk_id}
                          className="p-3 rounded-lg bg-space-950 border border-slate-800/90 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-sky-300">
                              {ch.metadata?.title} (NASA {ch.metadata?.document_id}, p.{" "}
                              {ch.metadata?.page_number})
                            </span>
                            <span className="font-mono text-slate-400">
                              Rerank: {Number(ch.rerank_score || 0).toFixed(3)} · RRF:{" "}
                              {Number(ch.rrf_score || 0).toFixed(4)} · Sem:{" "}
                              {Number(ch.semantic_score || 0).toFixed(3)} · BM25:{" "}
                              {Number(ch.bm25_score || 0).toFixed(2)}
                            </span>
                          </div>
                          <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {ch.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "compare" && (
        <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">
              Multi-Document NASA Report Comparison
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select 2 to 4 indexed NASA reports to compare objectives, methodologies, key findings, technologies, and limitations.
            </p>
          </div>

          <input
            type="text"
            value={compareFocus}
            onChange={(e) => setCompareFocus(e.target.value)}
            placeholder="Comparison focus..."
            className="w-full px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
          />

          <div className="max-h-60 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2 pr-1">
            {docs.map((d) => {
              const checked = compareIds.includes(d.nasa_id);
              return (
                <button
                  key={d.nasa_id}
                  onClick={() => toggleCompareId(d.nasa_id)}
                  className={`text-left p-2.5 rounded-lg border text-xs transition ${
                    checked
                      ? "bg-sky-500/15 border-sky-400/50 text-white"
                      : "bg-space-950 border-slate-800 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <div className="font-mono text-[11px] text-sky-300">
                    {d.nasa_id} · {d.publication_year || "N/A"} · {d.category}
                  </div>
                  <div className="font-medium line-clamp-1 mt-0.5">{d.title}</div>
                </button>
              );
            })}
          </div>

          <button
            onClick={runComparison}
            disabled={compareIds.length < 2 || comparing}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-xs font-semibold text-white"
          >
            {comparing
              ? "Comparing NASA Reports..."
              : `Compare Selected (${compareIds.length}/4)`}
          </button>

          {compareResult && (
            <div className="space-y-4 pt-3 border-t border-slate-800">
              <p className="text-sm text-slate-200">{compareResult.comparison_summary}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(compareResult.reports || []).map((rep: any) => (
                  <div
                    key={rep.nasa_id}
                    className="p-4 rounded-lg bg-space-950 border border-slate-800 space-y-2 text-xs"
                  >
                    <div className="font-mono text-sky-300">
                      NASA {rep.nasa_id} ({rep.publication_year})
                    </div>
                    <div className="font-semibold text-white text-sm">
                      {rep.title}
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold">Objective: </span>
                      <span className="text-slate-300">{rep.research_objective}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold">Methodology: </span>
                      <span className="text-slate-300">{rep.methodology}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold">Key Findings:</span>
                      <ul className="list-disc pl-4 text-slate-300 mt-1 space-y-1">
                        {(rep.key_findings || []).map((kf: string, i: number) => (
                          <li key={i}>{kf}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold">Limitations: </span>
                      <span className="text-amber-300/90">{rep.limitations}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="p-6 rounded-xl bg-space-900/80 border border-slate-800 text-sm text-slate-400">
              No saved research questions yet.
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-space-900/80 border border-slate-800 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {item.question}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {item.module} · {item.llm_provider_used} ·{" "}
                      {(item.citations || []).length} citations · {item.latency_ms} ms
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setQuestion(item.question);
                        setAnswer(item.answer);
                        setCitations(item.citations || []);
                        setChunks(item.retrieved_chunks || []);
                        setHistoryId(item.id);
                        setActiveTab("chat");
                      }}
                      className="px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 text-xs"
                    >
                      Load
                    </button>
                    <button
                      onClick={async () => {
                        await api.deleteHistory(item.id);
                        loadAuxData();
                      }}
                      className="p-1.5 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-300 line-clamp-3">{item.answer}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
