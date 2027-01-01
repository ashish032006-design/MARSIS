import React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  children: React.ReactNode;
}

export function GlassCard({ hover = false, className, children, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl p-6",
        hover ? "glass-panel-hover" : "glass-panel",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
