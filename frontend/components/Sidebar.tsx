"use client";

import React from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  FileText,
  Info,
  LayoutDashboard,
  MessageSquare,
  Network,
  Radiation,
  Rocket,
  Settings,
  Wind,
} from "lucide-react";

export type NavSection =
  | "dashboard"
  | "assistant"
  | "radiation"
  | "life-support"
  | "spacecraft"
  | "mission-planning"
  | "library"
  | "knowledge"
  | "reports"
  | "evaluation"
  | "why-marsis"
  | "settings";

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "core" | "modules" | "intelligence";
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Mission Dashboard", icon: LayoutDashboard, group: "core" },
  { id: "assistant", label: "AI Research Assistant", icon: MessageSquare, group: "core" },
  { id: "radiation", label: "Radiation Research", icon: Radiation, group: "modules" },
  { id: "life-support", label: "Life Support Research", icon: Wind, group: "modules" },
  { id: "spacecraft", label: "Spacecraft Design", icon: Rocket, group: "modules" },
  { id: "mission-planning", label: "Mission Planning", icon: Compass, group: "modules" },
  { id: "library", label: "NASA Research Library", icon: BookOpen, group: "intelligence" },
  { id: "knowledge", label: "Knowledge & Gaps", icon: Network, group: "intelligence" },
  { id: "reports", label: "Report Generator", icon: FileText, group: "intelligence" },
  { id: "evaluation", label: "Evaluation Metrics", icon: BarChart3, group: "intelligence" },
  { id: "why-marsis", label: "Why MARSIS Matters", icon: Info, group: "intelligence" },
  { id: "settings", label: "System Settings", icon: Settings, group: "intelligence" },
];

interface SidebarProps {
  active: NavSection;
  onSelect: (id: NavSection) => void;
  health: {
    ntrs_api_reachable?: boolean;
    indexed_vectors?: number;
    bm25_chunks?: number;
  } | null;
}

export function Sidebar({ active, onSelect, health }: SidebarProps) {
  const renderGroup = (title: string, group: NavItem["group"]) => (
    <div className="mb-4">
      <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        {title}
      </div>
      <div className="space-y-1">
        {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-sky-500/15 text-sky-300 border border-sky-400/30 shadow-sm"
                  : "text-slate-300 hover:bg-space-800/80 hover:text-white border border-transparent"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? "text-sky-400" : "text-slate-400"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="w-64 shrink-0 bg-space-900/90 backdrop-blur border-r border-slate-800/80 flex flex-col min-h-screen">
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-mars-500 to-nasa-blue flex items-center justify-center shadow-lg shadow-mars-500/20">
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold tracking-wider text-white text-base">
              MARSIS
            </div>
            <div className="text-[11px] text-slate-400 leading-tight">
              Mars Research Intelligence
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto">
        {renderGroup("Command Center", "core")}
        {renderGroup("Research Modules", "modules")}
        {renderGroup("Corpus & Engineering", "intelligence")}
      </nav>

      <div className="p-3 border-t border-slate-800/80 bg-space-950/60">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            NASA NTRS
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
              health?.ntrs_api_reachable
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {health?.ntrs_api_reachable ? "LIVE" : "CHECKING"}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Indexed Chunks</span>
          <span className="text-slate-200 font-mono">
            {health?.indexed_vectors ?? 0}
          </span>
        </div>
      </div>
    </aside>
  );
}
