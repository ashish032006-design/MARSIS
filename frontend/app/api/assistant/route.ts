import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { CURATED_KNOWLEDGE_BASE } from "@/lib/data/knowledgeBase";

const BACKEND_BASE = process.env.MARSIS_BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

interface LocalDoc {
  nasa_id: string;
  title: string;
  authors: string;
  publication_year: string;
  category: string;
  source_url: string;
  abstract?: string;
}

function loadManifestDocs(): LocalDoc[] {
  const candidates = [
    path.resolve(process.cwd(), "..", "data", "metadata", "manifest.json"),
    path.resolve(process.cwd(), "data", "metadata", "manifest.json"),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        const parsed = JSON.parse(fs.readFileSync(p, "utf-8"));
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
  }
  return [];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !["the", "and", "for", "with", "that", "from", "what", "how", "are", "can", "does", "there", "about"].includes(t));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question = String(body?.question || "").trim();
    if (!question) {
      return NextResponse.json({ error: "Question is required." }, { status: 400 });
    }

    // 1. Try live MARSIS FastAPI RAG backend if available
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`${BACKEND_BASE}/api/chat/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, top_k: 5, use_reranker: true }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({
          mode: "live_rag",
          provider: data?.llm_status?.active_provider || "MARSIS FastAPI RAG",
          evidenceLevel: "Grounded in NASA NTRS Corpus",
          answer: data?.answer || "",
          citations: (data?.citations || []).map((c: any) => ({
            title: c.title,
            source: `NASA NTRS ${c.nasa_id}${c.page_number ? ` · p.${c.page_number}` : ""}`,
            year: c.publication_year || "N/A",
            url: c.source_url,
            excerpt: c.excerpt,
          })),
          insufficientEvidence: false,
        });
      }
    } catch {
      // Backend offline — gracefully proceed to local grounded retrieval
    }

    // 2. Grounded local retrieval over curated verified knowledge base + real NTRS manifest.json
    const qTokens = tokenize(question);

    // Score curated KB entries
    const scoredKb = CURATED_KNOWLEDGE_BASE.map((entry) => {
      const hay = `${entry.question} ${entry.keywords.join(" ")} ${entry.answer}`.toLowerCase();
      let score = 0;
      for (const tok of qTokens) {
        if (entry.keywords.some((k) => k.includes(tok) || tok.includes(k))) score += 3;
        if (entry.question.toLowerCase().includes(tok)) score += 2.5;
        if (hay.includes(tok)) score += 1;
      }
      return { entry, score };
    })
      .filter((x) => x.score >= 2.5)
      .sort((a, b) => b.score - a.score);

    // Score real NTRS manifest documents
    const manifestDocs = loadManifestDocs();
    const scoredDocs = manifestDocs
      .map((doc) => {
        const titleL = (doc.title || "").toLowerCase();
        const absL = (doc.abstract || "").toLowerCase();
        const catL = (doc.category || "").toLowerCase();
        let score = 0;
        for (const tok of qTokens) {
          if (titleL.includes(tok)) score += 3;
          if (catL.includes(tok)) score += 2;
          if (absL.includes(tok)) score += 1;
        }
        return { doc, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    if (scoredKb.length > 0) {
      const best = scoredKb[0].entry;
      const docCitations = scoredDocs.map(({ doc }) => ({
        title: doc.title,
        source: `NASA NTRS ${doc.nasa_id} (Local Manifest)`,
        year: doc.publication_year || "N/A",
        url: doc.source_url,
        excerpt: (doc.abstract || "").slice(0, 220),
      }));

      return NextResponse.json({
        mode: "grounded_search",
        provider: "Curated Verified Knowledge Base + Local NASA NTRS Manifest",
        evidenceLevel: best.evidenceLevel,
        answer: best.answer,
        citations: [...best.citations, ...docCitations],
        insufficientEvidence: false,
      });
    }

    if (scoredDocs.length > 0) {
      const top = scoredDocs[0].doc;
      return NextResponse.json({
        mode: "grounded_search",
        provider: "Local NASA NTRS Manifest Search (No Live LLM Connected)",
        evidenceLevel: "Document Excerpt Match",
        answer: `No curated FAQ matched exactly, and the live MARSIS RAG backend is currently offline. Here are the most relevant NASA Technical Reports found directly in your local NTRS repository:\n\n• **${top.title}** (${top.publication_year || "n.d."}): ${(top.abstract || "").slice(0, 420)}...\n\nStart the Python FastAPI backend (\`python run.py\`) for full ChromaDB hybrid semantic + cross-encoder RAG synthesis.`,
        citations: scoredDocs.map(({ doc }) => ({
          title: doc.title,
          source: `NASA NTRS ${doc.nasa_id}`,
          year: doc.publication_year || "N/A",
          url: doc.source_url,
          excerpt: (doc.abstract || "").slice(0, 220),
        })),
        insufficientEvidence: false,
      });
    }

    return NextResponse.json({
      mode: "grounded_search",
      provider: "Grounded Evidence Guard",
      evidenceLevel: "Insufficient Local Evidence",
      answer:
        "Evidence insufficient in the offline verified knowledge base for this specific query. MARS ATLAS 3D never invents scientific claims or discoveries.\n\nTry asking about: water on Mars, breathing Martian air, MOXIE oxygen production, ISRO Mangalyaan, Perseverance discoveries, Mars radiation, growing plants on Mars, or requirements for a human colony — or launch the MARSIS FastAPI backend for full NTRS PDF search.",
      citations: [
        {
          title: "NASA Science — Mars Exploration Portal",
          source: "NASA Official",
          year: "2026",
          url: "https://science.nasa.gov/mars/",
        },
      ],
      insufficientEvidence: true,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Assistant error" }, { status: 500 });
  }
}
