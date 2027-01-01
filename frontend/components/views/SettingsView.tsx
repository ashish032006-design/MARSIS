"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { api } from "@/services/api";

export function SettingsView() {
  const [data, setData] = useState<any>(null);
  const [topK, setTopK] = useState(8);
  const [semWeight, setSemWeight] = useState(0.55);
  const [bm25Weight, setBm25Weight] = useState(0.45);
  const [llmProvider, setLlmProvider] = useState("auto");
  const [targetDocs, setTargetDocs] = useState(45);
  const [saved, setSaved] = useState(false);

  const loadSettings = async () => {
    const res = await api.getSettings();
    setData(res);
    const c = res.config || {};
    setTopK(c.retrieval_top_k ?? 8);
    setSemWeight(c.retrieval_semantic_weight ?? 0.55);
    setBm25Weight(c.retrieval_bm25_weight ?? 0.45);
    setLlmProvider(c.llm_provider ?? "auto");
    setTargetDocs(c.ntrs_target_documents ?? 45);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async () => {
    const res = await api.updateSettings({
      retrieval_top_k: topK,
      retrieval_semantic_weight: semWeight,
      retrieval_bm25_weight: bm25Weight,
      llm_provider: llmProvider,
      ntrs_target_documents: targetDocs,
    });
    setData(res);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const llm = data?.llm_status;
  const cfg = data?.config || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">System Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Inspect active AI models, vector database configuration, and tune hybrid retrieval parameters.
        </p>
      </div>

      {/* LLM Status Card */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-2">
        <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
          Active Synthesis Engine
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-lg font-bold text-white">
            {llm?.model_name || "Loading..."}
          </span>
          <span
            className={`px-2 py-0.5 rounded text-xs font-semibold ${
              llm?.is_generative_llm
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {llm?.active_provider?.toUpperCase()}
          </span>
        </div>
        <p className="text-xs text-slate-300">{llm?.message}</p>
        <div className="text-[11px] text-slate-400 pt-1">
          API Keys are read securely from `.env` (`DEEPSEEK_API_KEY`, `OPENAI_API_KEY`) or local Ollama (`{cfg.ollama_base_url}`). DeepSeek configured:{" "}
          <span className="font-mono text-slate-200">
            {cfg.deepseek_configured ? "Yes" : "No"}
          </span>{" "}
          | OpenAI configured:{" "}
          <span className="font-mono text-slate-200">
            {cfg.openai_configured ? "Yes" : "No"}
          </span>
        </div>
      </div>

      {/* Runtime Tuning */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-4">
        <h2 className="text-base font-semibold text-white">
          Retrieval & Provider Runtime Controls
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-300 mb-1">LLM Provider Mode</label>
            <select
              value={llmProvider}
              onChange={(e) => setLlmProvider(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-space-950 border border-slate-700 text-white"
            >
              <option value="auto">Auto (DeepSeek → OpenAI → Ollama → Extractive)</option>
              <option value="deepseek">DeepSeek API</option>
              <option value="openai">OpenAI-Compatible API</option>
              <option value="ollama">Local Ollama</option>
              <option value="extractive">Extractive Evidence Mode (No LLM)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 mb-1">
              Default Top-K Retrieved Chunks ({topK})
            </label>
            <input
              type="range"
              min={2}
              max={16}
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1">
              Semantic RRF Weight ({semWeight.toFixed(2)})
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={semWeight}
              onChange={(e) => setSemWeight(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1">
              BM25 Keyword RRF Weight ({bm25Weight.toFixed(2)})
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={bm25Weight}
              onChange={(e) => setBm25Weight(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
          >
            <Save className="w-3.5 h-3.5" />
            Apply Runtime Settings
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Settings updated
            </span>
          )}
        </div>
      </div>

      {/* Read-only System Architecture Config */}
      <div className="p-5 rounded-xl bg-space-900/90 border border-slate-800 space-y-2 text-xs">
        <h2 className="text-sm font-semibold text-white mb-2">
          Environment Configuration Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 font-mono">
          <div className="p-2.5 rounded bg-space-950 border border-slate-800">
            Embedding Model: <span className="text-sky-300">{cfg.embedding_model}</span>
          </div>
          <div className="p-2.5 rounded bg-space-950 border border-slate-800">
            Reranker Model: <span className="text-sky-300">{cfg.reranker_model}</span>
          </div>
          <div className="p-2.5 rounded bg-space-950 border border-slate-800">
            Vector Store: <span className="text-sky-300">{cfg.vector_store_backend}</span>
          </div>
          <div className="p-2.5 rounded bg-space-950 border border-slate-800">
            Chunking: <span className="text-sky-300">{cfg.chunk_size_tokens} tokens / {cfg.chunk_overlap_tokens} overlap</span>
          </div>
        </div>
      </div>
    </div>
  );
}
