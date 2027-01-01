"use client";

import React, { useEffect, useState } from "react";
import {
  ExternalLink,
  Eye,
  FileText,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { api } from "@/services/api";

export function LibraryView() {
  const [docs, setDocs] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [years, setYears] = useState<string[]>([]);

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [year, setYear] = useState("all");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const res = await api.listDocuments({
        q,
        category,
        year,
        author,
        status,
        limit: "200",
      });
      setDocs(res.documents || []);
      setCategories(res.available_categories || []);
      setYears(res.available_years || []);
      setError("");
    } catch (e: any) {
      setError(e.message || "Failed loading library");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [category, year, status]);

  const handleInspect = async (nasaId: string) => {
    setBusyId(nasaId);
    setSummary(null);
    try {
      const detail = await api.getDocumentDetail(nasaId);
      setSelectedDoc(detail);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleSummarize = async (nasaId: string) => {
    setBusyId(nasaId);
    try {
      const res = await api.summarizeReport(nasaId);
      setSummary(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleReindex = async (nasaId: string) => {
    setBusyId(nasaId);
    try {
      await api.reindexDocument(nasaId);
      await fetchDocs();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (nasaId: string) => {
    if (!confirm(`Delete NASA report ${nasaId} and its ChromaDB vectors?`)) return;
    setBusyId(nasaId);
    try {
      await api.deleteDocument(nasaId);
      if (selectedDoc?.nasa_id === nasaId) setSelectedDoc(null);
      await fetchDocs();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">NASA Research Library</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Browse, filter, inspect extracted text, summarize, re-index, or open original NASA NTRS PDFs.
        </p>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl bg-space-900/90 border border-slate-800 grid grid-cols-1 md:grid-cols-6 gap-3">
        <div className="md:col-span-2 flex gap-2">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchDocs()}
            placeholder="Search title, abstract, NASA ID..."
            className="flex-1 px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
          />
          <button
            onClick={fetchDocs}
            className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-2.5 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-slate-200"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="px-2.5 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-slate-200"
        >
          <option value="all">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchDocs()}
          placeholder="Filter author..."
          className="px-2.5 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-white"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-2.5 py-2 rounded-lg bg-space-950 border border-slate-700 text-xs text-slate-200"
        >
          <option value="all">All Statuses</option>
          <option value="indexed">Indexed</option>
          <option value="failed">Failed</option>
          <option value="extraction_failed">Extraction Failed</option>
        </select>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {error}
        </div>
      )}

      {/* Summary Card */}
      {summary && (
        <div className="p-4 rounded-xl bg-sky-950/30 border border-sky-500/30 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="font-semibold text-sky-200">
              Summary — {summary.title} (NASA {summary.nasa_id})
            </span>
            <button
              onClick={() => setSummary(null)}
              className="text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <p className="text-slate-200">{summary.simplified_summary}</p>
          <p className="text-slate-400">{summary.technical_summary}</p>
        </div>
      )}

      {/* Inspector Drawer */}
      {selectedDoc && (
        <div className="p-5 rounded-xl bg-space-900 border border-sky-500/40 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-sky-300">
                NASA ID: {selectedDoc.nasa_id} · {selectedDoc.publication_year || "N/A"} ·{" "}
                {selectedDoc.center || "NASA"}
              </div>
              <h2 className="text-base font-bold text-white mt-0.5">
                {selectedDoc.title}
              </h2>
              <div className="text-xs text-slate-400 mt-0.5">
                Authors: {selectedDoc.authors || "N/A"}
              </div>
            </div>
            <button
              onClick={() => setSelectedDoc(null)}
              className="text-xs px-2.5 py-1 rounded bg-space-800 text-slate-300"
            >
              Close Inspector
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {selectedDoc.abstract}
          </p>

          {selectedDoc.text_preview && (
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-1">
                Extracted Text Preview (PyMuPDF):
              </div>
              <pre className="max-h-56 overflow-y-auto p-3 rounded-lg bg-space-950 border border-slate-800 text-[11px] text-slate-300 whitespace-pre-wrap font-mono">
                {selectedDoc.text_preview}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Documents List */}
      <div className="text-xs text-slate-400">
        Showing {docs.length} NASA NTRS records
      </div>

      {loading ? (
        <div className="text-sm text-slate-400">Loading NASA library...</div>
      ) : docs.length === 0 ? (
        <div className="p-6 rounded-xl bg-space-900/80 border border-slate-800 text-sm text-slate-400">
          No matching NASA documents found. Start a collection job from the Mission Dashboard.
        </div>
      ) : (
        <div className="space-y-3">
          {docs.map((d) => (
            <div
              key={d.nasa_id}
              className="p-4 rounded-xl bg-space-900/80 border border-slate-800 hover:border-slate-700 transition space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono text-sky-300 font-semibold">
                      NASA {d.nasa_id}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-space-950 border border-slate-800 text-slate-300">
                      {d.category}
                    </span>
                    <span className="text-slate-400">
                      {d.publication_year || "Year N/A"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        d.processing_status === "indexed"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {d.processing_status}
                    </span>
                    {d.is_scanned_suspect && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">
                        Scanned PDF Suspect
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-white">{d.title}</h3>
                  {d.authors && (
                    <div className="text-xs text-slate-400 truncate">
                      {d.authors}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {d.has_local_pdf && (
                    <a
                      href={api.getDocumentPdfUrl(d.nasa_id)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/15 text-sky-300 hover:bg-sky-500/25"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Open PDF
                    </a>
                  )}
                  <a
                    href={d.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-space-950 border border-slate-700 text-slate-300 hover:text-white"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    NTRS
                  </a>
                  <button
                    onClick={() => handleInspect(d.nasa_id)}
                    disabled={busyId === d.nasa_id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-space-800 hover:bg-space-700 text-slate-200"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect
                  </button>
                  <button
                    onClick={() => handleSummarize(d.nasa_id)}
                    disabled={busyId === d.nasa_id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-space-800 hover:bg-space-700 text-slate-200"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Summarize
                  </button>
                  <button
                    onClick={() => handleReindex(d.nasa_id)}
                    disabled={busyId === d.nasa_id || !d.has_local_pdf}
                    title="Re-extract and re-index"
                    className="p-1.5 rounded bg-space-800 hover:bg-space-700 text-slate-300 disabled:opacity-40"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(d.nasa_id)}
                    disabled={busyId === d.nasa_id}
                    title="Delete from ChromaDB and Library"
                    className="p-1.5 rounded bg-space-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-300 line-clamp-2">
                {d.abstract || d.error_message || "No abstract available."}
              </p>

              <div className="text-[11px] font-mono text-slate-500">
                Download: {d.download_status} · Pages: {d.page_count} (empty:{" "}
                {d.empty_pages_count}) · Indexed Chunks: {d.chunk_count}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
