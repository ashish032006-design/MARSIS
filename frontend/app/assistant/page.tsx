"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Send, Sparkles, ExternalLink, ShieldCheck, Cpu, Loader2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";

interface Citation {
  title: string;
  source: string;
  year: string;
  url: string;
  excerpt?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  mode?: string;
  provider?: string;
  evidenceLevel?: string;
  citations?: Citation[];
}

const SUGGESTED_QUESTIONS = [
  "Is there water on Mars?",
  "Can humans breathe on Mars?",
  "How can oxygen be produced on Mars?",
  "What did ISRO's Mangalyaan discover?",
  "What has Perseverance discovered?",
  "How dangerous is Mars radiation?",
  "Can plants grow on Mars?",
  "What would a human Mars colony require?",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      mode: "ready",
      provider: "MARS ATLAS 3D Grounded Engine",
      evidenceLevel: "Citation Verified",
      content:
        "Welcome to the **MARS AI Research Assistant**. Ask any planetary science, mission, or human colonization question.\n\nWhen the Python FastAPI backend (`python run.py`) is running, I synthesize answers via **ChromaDB Hybrid RAG + Cross-Encoder Reranking** across your NASA NTRS PDFs. When offline, I transparently run **Grounded Search** over verified Mars dossiers and the local NTRS manifest — never fabricating discoveries.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: q }]);
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer || "No answer returned.",
          mode: data.mode,
          provider: data.provider,
          evidenceLevel: data.evidenceLevel,
          citations: data.citations || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Failed to contact the research assistant endpoint. Please try again.",
          evidenceLevel: "Insufficient Local Evidence",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow="Retrieval-Augmented Research Computer"
          title="Mars AI Research Assistant"
          description="Evidence-grounded Q&A powered by verified NASA, ISRO, and ESA citations with optional live MARSIS FastAPI RAG integration."
        />
        <Link href="/marsis" className="btn-secondary text-xs py-2">
          <Cpu className="h-3.5 w-3.5 text-purple-400" /> Open Full MARSIS Console
        </Link>
      </div>

      {/* Suggested Prompts */}
      <div className="mt-6 flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            disabled={loading}
            className="rounded-full border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-white/5 px-3.5 py-1.5 text-xs font-medium transition hover:border-[#E67E45] hover:text-[#E67E45]"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <GlassCard className="mt-6 flex min-h-[460px] flex-col p-0 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 px-5 py-3 text-xs">
          <div className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-4 w-4 text-[#E67E45]" />
            <span>MARS-ATLAS Evidence Terminal</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Zero-Fabrication Guard Active
          </span>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 max-h-[58vh]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-gradient-to-r from-[#C75B39] to-[#E67E45] text-white"
                    : "border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#05070D]/80 text-slate-800 dark:text-slate-100"
                }`}
              >
                {m.role === "assistant" && m.evidenceLevel && (
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <EvidenceBadge label={m.evidenceLevel} />
                    {m.provider && (
                      <span className="text-[10px] text-slate-500">{m.provider}</span>
                    )}
                  </div>
                )}
                {m.content}

                {m.citations && m.citations.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-200 dark:border-white/10 pt-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#8BDCF5]">
                      Verified Citations ({m.citations.length})
                    </div>
                    {m.citations.map((c, ci) => (
                      <a
                        key={ci}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-2.5 text-xs transition hover:border-[#8BDCF5]/50"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {c.title}
                          </span>
                          <ExternalLink className="h-3 w-3 shrink-0 text-[#8BDCF5]" />
                        </div>
                        <div className="mt-0.5 text-[10px] text-slate-500">
                          {c.source} · {c.year}
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E67E45]" />
              Retrieving verified sources & citations...
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex gap-2 border-t border-slate-200 dark:border-white/10 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a verified Mars science, mission, or colonization question..."
            className="flex-1 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-4 py-2.5 text-sm outline-none focus:border-[#E67E45]"
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn-primary">
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </GlassCard>
    </div>
  );
}
