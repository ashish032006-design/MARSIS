"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileCheck2,
  Layers,
  Play,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/services/api";

const ALL_CATEGORIES = [
  "Human Mission to Mars",
  "Space Radiation",
  "Life Support Systems",
  "Spacecraft Design",
  "Mission Planning",
];

const CHART_COLORS = ["#38BDF8", "#E05D3A", "#34D399", "#A78BFA", "#FBBF24"];

export function DashboardView({
  onAskPrompt,
}: {
  onAskPrompt: (question: string) => void;
}) {
  const [stats, setStats] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedCats, setSelectedCats] = useState<string[]>(ALL_CATEGORIES);
  const [targetDocs, setTargetDocs] = useState<number>(40);
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [s, j] = await Promise.all([api.getStats(), api.getJobs()]);
      setStats(s);
      setJobs(j);
      setError("");
    } catch (e: any) {
      setError(e.message || "Failed loading dashboard metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      loadData();
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const toggleCat = (cat: string) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleStartIngest = async () => {
    if (selectedCats.length === 0) {
      setError("Select at least one NASA research category.");
      return;
    }
    setLaunching(true);
    setError("");
    try {
      await api.startIngest({
        categories: selectedCats,
        target_documents: targetDocs,
      });
      await loadData();
    } catch (e: any) {
      setError(e.message || "Could not start ingestion job");
    } finally {
      setLaunching(false);
    }
  };

  const counts = stats?.counts || {};
  const activeJob = jobs.find((j) => j.status === "running" || j.status === "queued");

  const kpis = [
    {
      label: "NASA Reports Discovered",
      value: counts.discovered ?? 0,
      icon: Search,
      accent: "text-sky-400",
    },
    {
      label: "Downloaded PDFs",
      value: counts.downloaded ?? 0,
      icon: Download,
      accent: "text-cyan-400",
    },
    {
      label: "Processed Reports",
      value: counts.processed ?? 0,
      icon: FileCheck2,
      accent: "text-emerald-400",
    },
    {
      label: "Generated Chunks",
      value: counts.total_chunks ?? 0,
      icon: Layers,
      accent: "text-violet-400",
    },
    {
      label: "ChromaDB Embeddings",
      value: counts.indexed_embeddings ?? 0,
      icon: Database,
      accent: "text-amber-400",
    },
    {
      label: "Failed / Missing PDFs",
      value: counts.failed ?? 0,
      icon: AlertTriangle,
      accent: "text-rose-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Mission Research Command Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Live telemetry across NASA NTRS ingestion, PyMuPDF extraction, ChromaDB indexing, and RAG intelligence.
          </p>
        </div>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-space-800 hover:bg-space-700 border border-slate-700 text-xs font-medium text-slate-200 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Telemetry
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-4 rounded-xl bg-space-900/80 border border-slate-800 hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-5 h-5 ${kpi.accent}`} />
                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                  Live
                </span>
              </div>
              <div className="text-2xl font-bold text-white font-mono">
                {kpi.value.toLocaleString()}
              </div>
              <div className="text-xs text-slate-400 mt-1">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 rounded-xl bg-space-900/80 border border-slate-800">
          <h2 className="text-sm font-semibold text-white mb-1">
            Indexed Research Distribution Across Five Mars Domains
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Number of NASA reports and searchable chunks indexed per domain
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.category_distribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="category"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  interval={0}
                  angle={-10}
                  textAnchor="end"
                  height={48}
                />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a1428",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="documents" name="NASA Reports" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-space-900/80 border border-slate-800">
          <h2 className="text-sm font-semibold text-white mb-1">
            Chunk Share by Category
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Vector corpus composition in ChromaDB
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.category_distribution || []}
                  dataKey="chunks"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {(stats?.category_distribution || []).map((_: any, i: number) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a1428",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ingestion Launcher + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-space-900/80 border border-slate-800 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">
              NASA NTRS Research Collection Job
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Query the official NASA Technical Reports Server API (`ntrs.nasa.gov/api`) for public Mars documents, extract PDFs, and update ChromaDB + BM25.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">
              Research Categories
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => {
                const active = selectedCats.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCat(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                      active
                        ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                        : "bg-space-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300">Target Documents</span>
              <span className="font-mono text-sky-300">{targetDocs} reports</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={targetDocs}
              onChange={(e) => setTargetDocs(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>

          {activeJob && (
            <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/30 text-xs space-y-1">
              <div className="font-semibold text-sky-300">
                Job #{activeJob.id} ({activeJob.status.toUpperCase()})
              </div>
              <div className="text-slate-300">{activeJob.current_step}</div>
              <div className="text-slate-400 font-mono">
                Discovered: {activeJob.discovered_count} | Downloaded:{" "}
                {activeJob.downloaded_count} | Indexed: {activeJob.indexed_count} |
                Failed: {activeJob.failed_count}
              </div>
            </div>
          )}

          <button
            onClick={handleStartIngest}
            disabled={launching || Boolean(activeJob)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-nasa-blue to-sky-600 hover:from-sky-600 hover:to-sky-500 disabled:opacity-50 text-white text-sm font-semibold transition"
          >
            <Play className="w-4 h-4" />
            {activeJob
              ? "Collection Job Running..."
              : launching
              ? "Launching..."
              : "Start NASA NTRS Collection"}
          </button>
        </div>

        {/* Recent Questions & Jobs */}
        <div className="p-5 rounded-xl bg-space-900/80 border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Recent Research Queries & Ingestion History
          </h2>

          <div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
              Latest Questions
            </div>
            {(stats?.recent_questions || []).length === 0 ? (
              <p className="text-xs text-slate-500">
                No questions asked yet. Open the AI Research Assistant to query NASA reports.
              </p>
            ) : (
              <div className="space-y-1.5">
                {stats.recent_questions.map((q: any) => (
                  <button
                    key={q.id}
                    onClick={() => onAskPrompt(q.question)}
                    className="w-full text-left p-2 rounded-lg bg-space-950/70 hover:bg-space-800 border border-slate-800/80 text-xs text-slate-200 flex items-center justify-between gap-2 transition"
                  >
                    <span className="truncate">{q.question}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                      {q.llm_provider_used}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
              Recent Ingestion Jobs
            </div>
            {jobs.length === 0 ? (
              <p className="text-xs text-slate-500">No ingestion jobs recorded yet.</p>
            ) : (
              <div className="space-y-1.5">
                {jobs.slice(0, 4).map((j: any) => (
                  <div
                    key={j.id}
                    className="p-2 rounded-lg bg-space-950/70 border border-slate-800/80 text-xs flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          j.status === "completed"
                            ? "text-emerald-400"
                            : j.status === "failed"
                            ? "text-rose-400"
                            : "text-sky-400"
                        }`}
                      />
                      <span className="text-slate-200">
                        Job #{j.id} ({j.status})
                      </span>
                    </div>
                    <span className="font-mono text-slate-400">
                      {j.indexed_count} indexed / {j.discovered_count} found
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
