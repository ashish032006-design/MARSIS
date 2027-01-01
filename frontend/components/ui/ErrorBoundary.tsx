"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  message?: string;
}

export class ErrorBoundary extends React.Component<
  { fallback?: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { fallback?: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="glass-panel flex flex-col items-center justify-center rounded-2xl p-8 text-center">
          <AlertTriangle className="mb-3 h-8 w-8 text-[#E67E45]" />
          <h3 className="font-display text-lg font-semibold">Interactive Module Fallback</h3>
          <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            This visualization encountered a rendering issue ({this.state.message || "WebGL unavailable"}).
            You can continue exploring all scientific data and mission records.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
