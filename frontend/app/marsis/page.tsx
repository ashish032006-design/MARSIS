"use client";

import React, { useEffect, useState } from "react";
import { Sidebar, type NavSection } from "@/components/Sidebar";
import { DashboardView } from "@/components/views/DashboardView";
import { LibraryView } from "@/components/views/LibraryView";
import { AssistantView } from "@/components/views/AssistantView";
import { ModuleWorkspaceView } from "@/components/views/ModuleWorkspaceView";
import { KnowledgeExplorerView } from "@/components/views/KnowledgeExplorerView";
import { ReportsView } from "@/components/views/ReportsView";
import { EvaluationView } from "@/components/views/EvaluationView";
import { WhyMarsisView } from "@/components/views/WhyMarsisView";
import { SettingsView } from "@/components/views/SettingsView";
import { api } from "@/services/api";

export default function MarsisConsolePage() {
  const [activeView, setActiveView] = useState<NavSection>("dashboard");
  const [initialQuestion, setInitialQuestion] = useState<string | undefined>(undefined);
  const [health, setHealth] = useState<{
    ntrs_api_reachable?: boolean;
    indexed_vectors?: number;
    bm25_chunks?: number;
  } | null>(null);

  useEffect(() => {
    api
      .getHealth()
      .then((h) => setHealth(h))
      .catch(() => setHealth(null));
  }, []);

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return (
          <DashboardView
            onAskPrompt={(q) => {
              setInitialQuestion(q);
              setActiveView("assistant");
            }}
          />
        );
      case "library":
        return <LibraryView />;
      case "assistant":
        return <AssistantView initialQuestion={initialQuestion} />;
      case "radiation":
        return <ModuleWorkspaceView slug="radiation" />;
      case "life-support":
        return <ModuleWorkspaceView slug="life-support" />;
      case "spacecraft":
        return <ModuleWorkspaceView slug="spacecraft" />;
      case "mission-planning":
        return <ModuleWorkspaceView slug="mission-planning" />;
      case "knowledge":
        return <KnowledgeExplorerView />;
      case "reports":
        return <ReportsView />;
      case "evaluation":
        return <EvaluationView />;
      case "why-marsis":
        return <WhyMarsisView />;
      case "settings":
        return <SettingsView />;
      default:
        return (
          <DashboardView
            onAskPrompt={(q) => {
              setInitialQuestion(q);
              setActiveView("assistant");
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#05070D] pt-16 text-slate-100">
      <div className="border-b border-amber-500/25 bg-amber-500/10 px-4 py-2 text-center text-[11px] text-amber-200">
        Deep Technical Console — powered by the existing Python FastAPI MARSIS backend (
        <code className="rounded bg-black/40 px-1.5 py-0.5">python run.py</code> on port 8000).
      </div>
      <div className="flex min-h-[calc(100vh-6rem)] flex-col md:flex-row">
        <Sidebar active={activeView} onSelect={setActiveView} health={health} />
        <div className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">{renderView()}</div>
      </div>
    </div>
  );
}
