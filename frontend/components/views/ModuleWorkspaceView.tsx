"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  ExternalLink,
  FileText,
  Send,
  Sparkles,
} from "lucide-react";
import { api } from "@/services/api";

export function ModuleWorkspaceView({ slug }: { slug: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setAnalysis(null);
    setSummary(null);
    setQuestion("");
    api
      .getModule(slug)
      .then((res) => {
        setData(res);
        setError("");
      })
      .catch((e) => setError(e.message || "Failed loading module"))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAnalyze = async (qOverride?: string) => {
    const q = (qOverride ?? question).trim();
    if (!q) return;
    setQuestion(q);
    setAnalyzing(true);
    setError("");
    try {
      const res = await api.analyzeModule(slug, q);
      setAnalysis(res);
    } catch (e: any) {
      setError(e.message || "Module analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSummarize = async (nasaId: string) => {
    setSummarizingId(nasaId);
    try {
      const res = await api.summarizeReport(nasaId);
      setSummary(res);
    } catch (e: any) {
      setError(e.message || "Summarization failed");
    } finally {
      setSummarizingId(null);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-400">Loading module intelligence...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
              {data?.category} Module
            </span>
            <h1 className="text-2xl font-bold text-white mt-0.5">{data?.title}</h1>
          </div>
          <div className="flex gap-3 text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-space-950 border border-slate-800">
              <span className="text-slate-400">Indexed Reports: </span>
              <span className="font-mono text-white font-semibold">
                {data?.stats?.indexed_reports ?? 0}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-space-950 border border-slate-800">
              <span className="text-slate-400">Chunks: </span>
              <span className="font-mono text-sky-300 font-semibold">
                {data?.stats?.total_chunks ?? 0}
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300">{data?.purpose}</p>

        <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/20 text-xs text-sky-100">
          <span className="font-semibold text-sky-300">
            Why This Research Matters for Human Mars Exploration:{" "}
          </span>
          {data?.why_it_matters}
        </div>

        <div className="flex flex-wrap gap-2">
          {(data?.topics || []).map((t: string) => (
            <span
              key={t}
              className="px-2.5 py-1 rounded-full bg-space-950 border border-slate-800 text-[11px] text-slate-300"
            >
              {t}
            </span>
          ))}
        </div>

        {data?.disclaimer && (
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{data.disclaimer}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {error}
        </div>
      )}

      {/* Domain Query Box */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-3">
        <h2 className="text-sm font-semibold text-white">
          Domain-Focused Evidence Query
        </h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            placeholder={`Ask a ${data?.category} research question...`}
            className="flex-1 px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-sm text-white"
          />
          <button
            onClick={() => handleAnalyze()}
            disabled={analyzing || !question.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-xs font-semibold text-white"
          >
            <Send className="w-3.5 h-3.5" />
            {analyzing ? "Analyzing..." : "Analyze"}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(data?.suggested_questions || []).map((sq: string) => (
            <button
              key={sq}
              onClick={() => handleAnalyze(sq)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-space-950 hover:bg-space-800 border border-slate-800 text-slate-300 hover:text-sky-300 transition"
            >
              <Sparkles className="w-3 h-3 inline mr-1 text-sky-400" />
              {sq}
            </button>
          ))}
        </div>

        {analysis && (
          <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
            <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
              {analysis.answer}
            </div>
            {(analysis.citations || []).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {analysis.citations.map((c: any, idx: number) => (
                  <a
                    key={idx}
                    href={`${api.getDocumentPdfUrl(c.nasa_id)}#page=${c.page_number}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-space-950 border border-slate-700 text-[11px] text-sky-300 hover:border-sky-400"
                  >
                    <FileText className="w-3 h-3" />
                    NASA {c.nasa_id} (p.{c.page_number})
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Automatic Summary Modal/Card */}
      {summary && (
        <div className="p-5 rounded-xl bg-sky-950/30 border border-sky-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-sky-200">
              AI Report Summary: {summary.title} (NASA {summary.nasa_id})
            </h3>
            <button
              onClick={() => setSummary(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3 rounded-lg bg-space-950 border border-slate-800">
              <div className="font-semibold text-sky-300 mb-1">
                Technical Summary
              </div>
              <p className="text-slate-300 leading-relaxed">
                {summary.technical_summary}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-space-950 border border-slate-800">
              <div className="font-semibold text-emerald-300 mb-1">
                Simplified Summary
              </div>
              <p className="text-slate-300 leading-relaxed">
                {summary.simplified_summary}
              </p>
            </div>
          </div>
          <div className="text-xs">
            <div className="font-semibold text-slate-300 mb-1">Key Takeaways:</div>
            <ul className="list-disc pl-4 space-y-1 text-slate-300">
              {(summary.key_takeaways || []).map((k: string, idx: number) => (
                <li key={idx}>{k}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Module Documents */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-white">
            NASA Technical Reports in {data?.category} ({(data?.reports || []).length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(data?.reports || []).map((r: any) => (
            <div
              key={r.nasa_id}
              className="p-3.5 rounded-lg bg-space-950 border border-slate-800 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-sky-300">NASA ID: {r.nasa_id}</span>
                  <span className="text-slate-400">
                    {r.publication_year || "N/A"} · {r.page_count}p · {r.chunk_count} chunks
                  </span>
                </div>
                <div className="text-xs font-semibold text-white mt-1">
                  {r.title}
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {r.abstract || "No abstract provided in NTRS record."}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                <div className="flex gap-3">
                  <a
                    href={api.getDocumentPdfUrl(r.nasa_id)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-400 hover:underline inline-flex items-center gap-1"
                  >
                    <FileText className="w-3 h-3" />
                    PDF
                  </a>
                  <a
                    href={r.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-white inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    NTRS
                  </a>
                </div>
                <button
                  onClick={() => handleSummarize(r.nasa_id)}
                  disabled={summarizingId === r.nasa_id}
                  className="px-2 py-0.5 rounded bg-space-800 hover:bg-space-700 text-slate-200"
                >
                  {summarizingId === r.nasa_id ? "Summarizing..." : "Summarize"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
