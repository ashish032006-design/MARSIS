export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      detail = err.detail || err.message || detail;
    } catch {
      // ignore parse failure
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export interface Citation {
  nasa_id: string;
  title: string;
  author: string;
  publication_year: string;
  page_number: number;
  section: string;
  category: string;
  source_url: string;
  rerank_score: number;
  rrf_score: number;
  semantic_score: number;
  bm25_score: number;
  excerpt: string;
}

export interface RetrievedChunk {
  chunk_id: string;
  text: string;
  metadata: Record<string, string | number>;
  semantic_score?: number;
  bm25_score?: number;
  rrf_score?: number;
  rerank_score?: number;
}

export interface LLMStatus {
  active_provider: string;
  model_name: string;
  configured_mode: string;
  is_generative_llm: boolean;
  message: string;
}

export const api = {
  getHealth: () => request<any>("/api/nasa/health"),
  getStats: () => request<any>("/api/nasa/stats"),
  startIngest: (payload: {
    categories: string[];
    target_documents: number;
    force_reindex?: boolean;
  }) =>
    request<any>("/api/nasa/ingest", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getJobs: () => request<any[]>("/api/nasa/jobs"),
  listDocuments: (params: Record<string, string>) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v && v !== "all")
    ).toString();
    return request<any>(`/api/nasa/documents${qs ? `?${qs}` : ""}`);
  },
  getDocumentDetail: (nasaId: string) =>
    request<any>(`/api/nasa/documents/${encodeURIComponent(nasaId)}`),
  getDocumentPdfUrl: (nasaId: string) =>
    `${API_BASE}/api/nasa/documents/${encodeURIComponent(nasaId)}/pdf`,
  deleteDocument: (nasaId: string) =>
    request<any>(`/api/nasa/documents/${encodeURIComponent(nasaId)}`, {
      method: "DELETE",
    }),
  reindexDocument: (nasaId: string) =>
    request<any>(`/api/nasa/documents/${encodeURIComponent(nasaId)}/reindex`, {
      method: "POST",
    }),

  askQuestion: (payload: {
    question: string;
    module?: string;
    category_filter?: string | null;
    top_k?: number;
    use_reranker?: boolean;
  }) =>
    request<any>("/api/chat/ask", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  async streamQuestion(
    payload: {
      question: string;
      module?: string;
      category_filter?: string | null;
      top_k?: number;
      use_reranker?: boolean;
    },
    handlers: {
      onMetadata: (meta: {
        citations: Citation[];
        retrieved_chunks: RetrievedChunk[];
        retrieval_stats: any;
      }) => void;
      onToken: (token: string) => void;
      onDone: (done: {
        history_id: number;
        llm_status: LLMStatus;
        latency_ms: number;
      }) => void;
    }
  ) {
    const res = await fetch(`${API_BASE}/api/chat/ask/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok || !res.body) {
      throw new Error(`Streaming request failed (HTTP ${res.status})`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith("data:")) continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr) continue;
        const evt = JSON.parse(jsonStr);
        if (evt.type === "metadata") handlers.onMetadata(evt);
        else if (evt.type === "token") handlers.onToken(evt.content || "");
        else if (evt.type === "done") handlers.onDone(evt);
      }
    }
  },

  getHistory: () => request<any[]>("/api/chat/history"),
  deleteHistory: (id: number) =>
    request<any>(`/api/chat/history/${id}`, { method: "DELETE" }),
  compareReports: (nasa_ids: string[], focus_topic?: string) =>
    request<any>("/api/chat/compare", {
      method: "POST",
      body: JSON.stringify({ nasa_ids, focus_topic }),
    }),
  summarizeReport: (nasaId: string) =>
    request<any>(`/api/chat/summarize/${encodeURIComponent(nasaId)}`, {
      method: "POST",
    }),

  hybridSearch: (payload: {
    query: string;
    top_k?: number;
    category?: string | null;
    use_reranker?: boolean;
  }) =>
    request<any>("/api/search", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getResearchGaps: () => request<any>("/api/search/gaps"),
  getKnowledgeGraph: () => request<any>("/api/search/knowledge-graph"),

  getModule: (slug: string) => request<any>(`/api/modules/${slug}`),
  analyzeModule: (slug: string, question: string) =>
    request<any>(`/api/modules/${slug}/analyze`, {
      method: "POST",
      body: JSON.stringify({ question }),
    }),

  generateReport: (payload: {
    title?: string;
    question?: string;
    history_id?: number;
    category_filter?: string;
    limitations?: string;
  }) =>
    request<any>("/api/reports/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listReports: () => request<any[]>("/api/reports/list"),
  getReportDownloadUrl: (id: number) =>
    `${API_BASE}/api/reports/${id}/download`,

  getEvaluationResults: () => request<any>("/api/evaluation/results"),
  runEvaluation: () =>
    request<any>("/api/evaluation/run", { method: "POST" }),

  getSettings: () => request<any>("/api/settings"),
  updateSettings: (payload: Record<string, any>) =>
    request<any>("/api/settings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
