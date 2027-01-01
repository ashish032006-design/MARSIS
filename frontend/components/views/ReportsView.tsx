"use client";

import React, { useEffect, useState } from "react";
import { Download, FileText, PlusCircle } from "lucide-react";
import { api } from "@/services/api";

export function ReportsView() {
  const [reports, setReports] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [question, setQuestion] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [limitations, setLimitations] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const loadReports = async () => {
    try {
      const list = await api.listReports();
      setReports(list);
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleGenerate = async () => {
    if (!question.trim()) {
      setError("Enter a research question to generate a cited PDF brief.");
      return;
    }
    setGenerating(true);
    setError("");
    try {
      const res = await api.generateReport({
        title: title.trim() || undefined,
        question: question.trim(),
        category_filter: categoryFilter === "all" ? undefined : categoryFilter,
        limitations: limitations.trim(),
      });
      await loadReports();
      window.open(api.getReportDownloadUrl(res.report_id), "_blank");
    } catch (e: any) {
      setError(e.message || "Failed generating report");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          NASA Research Report Generator
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Compile downloadable PDF research briefs with executive summary, technical findings, supporting NASA citations, bibliography, and limitations.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {error}
        </div>
      )}

      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Report Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Mars Transit Radiation Shielding Trade Study"
              className="w-full px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Research Category Scope
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
            >
              <option value="all">All Five Mars Categories</option>
              <option value="Human Mission to Mars">Human Mission to Mars</option>
              <option value="Space Radiation">Space Radiation</option>
              <option value="Life Support Systems">Life Support Systems</option>
              <option value="Spacecraft Design">Spacecraft Design</option>
              <option value="Mission Planning">Mission Planning</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">
            Research Question / Brief Scope
          </label>
          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., Compare galactic cosmic ray shielding materials and storm shelter concepts for a human Mars transit habitat."
            className="w-full px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">
            Custom Limitations Note (Optional)
          </label>
          <input
            type="text"
            value={limitations}
            onChange={(e) => setLimitations(e.target.value)}
            placeholder="Leave blank for standard MARSIS scientific & engineering limitation notice."
            className="w-full px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-mars-500 hover:bg-mars-400 disabled:opacity-50 text-white text-xs font-semibold transition"
        >
          <PlusCircle className="w-4 h-4" />
          {generating ? "Generating Grounded PDF..." : "Generate & Download PDF Report"}
        </button>
      </div>

      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-3">
        <h2 className="text-base font-semibold text-white">
          Generated PDF Research Briefs ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="text-xs text-slate-400">
            No PDF reports generated yet.
          </p>
        ) : (
          <div className="space-y-2">
            {reports.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-lg bg-space-950 border border-slate-800 flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-mars-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-white">
                      {r.title}
                    </div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">
                      {r.question}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                      {r.filename} · {r.source_count} NASA sources
                    </div>
                  </div>
                </div>
                {r.exists && (
                  <a
                    href={api.getReportDownloadUrl(r.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
