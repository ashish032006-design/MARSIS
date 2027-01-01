"use client";

import React, { useEffect, useState } from "react";
import { Play, RefreshCw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/services/api";

export function EvaluationView() {
  const [data, setData] = useState<any>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  const loadResults = async () => {
    try {
      const res = await api.getEvaluationResults();
      setData(res);
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => {
    loadResults();
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setError("");
    try {
      const res = await api.runEvaluation();
      setData(res);
    } catch (e: any) {
      setError(e.message || "Evaluation failed");
    } finally {
      setRunning(false);
    }
  };

  const m = data?.metrics;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Retrieval & RAG Evaluation Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Genuine measured metrics over realistic Mars mission benchmark questions against your indexed NASA corpus.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadResults}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-space-800 border border-slate-700 text-xs text-slate-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reload
          </button>
          <button
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-xs font-semibold text-white"
          >
            <Play className="w-3.5 h-3.5" />
            {running ? "Running Benchmark..." : "Run Evaluation Suite"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {error}
        </div>
      )}

      {!m ? (
        <div className="p-6 rounded-xl bg-space-900/90 border border-slate-800 text-sm text-slate-300">
          {data?.message ||
            "No evaluation results recorded yet. Click 'Run Evaluation Suite' to measure Recall@K, MRR, Citation Coverage, and Answer Faithfulness."}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {[
              { label: `Recall@${data.top_k}`, val: `${(m.recall_at_k * 100).toFixed(1)}%` },
              { label: "Mean Reciprocal Rank", val: m.mrr.toFixed(3) },
              { label: "Retrieval Relevance", val: `${(m.mean_retrieval_relevance * 100).toFixed(1)}%` },
              { label: "Citation Coverage", val: `${(m.citation_coverage * 100).toFixed(1)}%` },
              { label: "Answer Faithfulness", val: `${(m.answer_faithfulness * 100).toFixed(1)}%` },
              { label: "Avg Latency", val: `${m.avg_latency_ms} ms` },
            ].map((card) => (
              <div
                key={card.label}
                className="p-4 rounded-xl bg-space-900/90 border border-slate-800"
              >
                <div className="text-2xl font-bold font-mono text-sky-300">
                  {card.val}
                </div>
                <div className="text-xs text-slate-400 mt-1">{card.label}</div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800">
            <h2 className="text-sm font-semibold text-white mb-3">
              Per-Question Reciprocal Rank & Rerank Relevance
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.details || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="id" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <YAxis domain={[0, 1]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0a1428",
                      borderColor: "#334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="reciprocal_rank" name="Reciprocal Rank" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="mean_rerank_score" name="Mean Rerank Score" fill="#34D399" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Question</th>
                  <th className="py-2 pr-3">1st Rel Rank</th>
                  <th className="py-2 pr-3">RR</th>
                  <th className="py-2 pr-3">Citations</th>
                  <th className="py-2">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {(data.details || []).map((row: any) => (
                  <tr key={row.id}>
                    <td className="py-2 pr-3 font-mono text-sky-300">{row.id}</td>
                    <td className="py-2 pr-3 text-slate-400">{row.category}</td>
                    <td className="py-2 pr-3 text-white">{row.question}</td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {row.first_relevant_rank ?? "—"}
                    </td>
                    <td className="py-2 pr-3 font-mono text-emerald-300">
                      {row.reciprocal_rank}
                    </td>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {row.citations_count}
                    </td>
                    <td className="py-2 font-mono text-slate-400">
                      {row.latency_ms} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
