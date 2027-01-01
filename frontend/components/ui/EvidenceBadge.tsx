import React from "react";
import { cn } from "@/lib/utils";

interface EvidenceBadgeProps {
  label: string;
  className?: string;
}

export function EvidenceBadge({ label, className }: EvidenceBadgeProps) {
  const l = label.toLowerCase();
  let tone = "border-slate-400/30 bg-slate-500/10 text-slate-600 dark:text-slate-300";

  if (l.includes("confirmed") || l.includes("demonstrated") || l.includes("active") && !l.includes("investigation")) {
    tone = "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  } else if (l.includes("interpretation") || l.includes("strong") || l.includes("experimental") || l.includes("investigation")) {
    tone = "border-[#8BDCF5]/35 bg-[#8BDCF5]/10 text-sky-700 dark:text-[#8BDCF5]";
  } else if (l.includes("hypothesis") || l.includes("proposed") || l.includes("theoretical") || l.includes("estimate")) {
    tone = "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  } else if (l.includes("open") || l.includes("insufficient")) {
    tone = "border-[#E67E45]/40 bg-[#E67E45]/10 text-[#b44b28] dark:text-[#F4B58D]";
  } else if (l.includes("completed") || l.includes("ended")) {
    tone = "border-slate-500/35 bg-slate-500/15 text-slate-700 dark:text-slate-300";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
        tone,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
