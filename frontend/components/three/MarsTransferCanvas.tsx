"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";

const PHASES = [
  { id: "launch", label: "Earth Launch", range: [0, 0.12], desc: "Heavy-lift launch & Trans-Mars Injection (TMI) burn from LEO." },
  { id: "cruise", label: "Interplanetary Cruise", range: [0.12, 0.42], desc: "~6–8 month Hohmann ellipse transit; GCR/SPE monitoring." },
  { id: "orbit", label: "Mars Orbit Insertion", range: [0.42, 0.52], desc: "Aerocapture / propulsive braking into Mars parking orbit." },
  { id: "landing", label: "EDL Landing", range: [0.52, 0.62], desc: "Hypersonic entry, supersonic retropropulsion & touchdown." },
  { id: "surface", label: "Surface Exploration", range: [0.62, 0.8], desc: "Long-stay science, ISRU propellant production & habitat ops." },
  { id: "return", label: "Return Journey", range: [0.8, 1.0], desc: "Mars Ascent Vehicle, Trans-Earth Injection & Earth reentry." },
];

export function MarsTransferCanvas({ durationDays }: { durationDays: number }) {
  const [progress, setProgress] = useState(0.28);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setProgress((p) => (p >= 1 ? 0 : +(p + 0.004).toFixed(4)));
    }, 45);
    return () => clearInterval(id);
  }, [playing]);

  const activePhase =
    PHASES.find((ph) => progress >= ph.range[0] && progress <= ph.range[1]) || PHASES[0];

  // Calculate spacecraft SVG position along outbound/return transfer arcs
  const cx = 260;
  const cy = 140;
  let shipX = cx + 82;
  let shipY = cy;
  if (progress < 0.48) {
    const t = progress / 0.48;
    const angle = Math.PI - t * Math.PI;
    shipX = cx + Math.cos(angle) * 126;
    shipY = cy - Math.sin(angle) * 92;
  } else if (progress < 0.8) {
    shipX = cx + 150;
    shipY = cy;
  } else {
    const t = (progress - 0.8) / 0.2;
    const angle = t * Math.PI;
    shipX = cx + Math.cos(angle) * 126;
    shipY = cy + Math.sin(angle) * 92;
  }

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="eyebrow">Animated Trajectory</span>
          <h3 className="mt-1 font-display text-lg font-bold">
            Earth → Mars Round-Trip Profile ({durationDays} Days Total)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium hover:bg-white/10 inline-flex items-center gap-1.5"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => setProgress(0)}
            className="rounded-lg border border-white/15 bg-white/5 p-1.5 hover:bg-white/10"
            aria-label="Restart animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#05070D]">
        <svg viewBox="0 0 520 280" className="h-64 w-full sm:h-72">
          {/* Background star dots */}
          <circle cx="55" cy="40" r="1" fill="#fff" opacity="0.5" />
          <circle cx="445" cy="52" r="1.2" fill="#8BDCF5" opacity="0.5" />
          <circle cx="380" cy="230" r="1" fill="#fff" opacity="0.4" />
          <circle cx="110" cy="215" r="1" fill="#fff" opacity="0.45" />

          {/* Sun */}
          <circle cx={cx} cy={cy} r="18" fill="url(#sunGrad)" />
          <text x={cx} y={cy + 32} textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="600">
            Sun
          </text>

          {/* Earth Orbit */}
          <ellipse cx={cx} cy={cy} rx="98" ry="70" fill="none" stroke="#38BDF8" strokeOpacity="0.22" strokeDasharray="4 4" />
          {/* Mars Orbit */}
          <ellipse cx={cx} cy={cy} rx="154" ry="110" fill="none" stroke="#E67E45" strokeOpacity="0.25" strokeDasharray="4 4" />

          {/* Outbound Hohmann Arc */}
          <path
            d={`M ${cx - 98} ${cy} A 126 92 0 0 1 ${cx + 150} ${cy}`}
            fill="none"
            stroke="#8BDCF5"
            strokeWidth="2.2"
            strokeOpacity="0.65"
          />
          {/* Return Arc */}
          <path
            d={`M ${cx + 150} ${cy} A 126 92 0 0 1 ${cx - 98} ${cy}`}
            fill="none"
            stroke="#E67E45"
            strokeWidth="1.8"
            strokeDasharray="6 4"
            strokeOpacity="0.6"
          />

          {/* Earth */}
          <circle cx={cx - 98} cy={cy} r="9" fill="#38BDF8" />
          <text x={cx - 98} y={cy + 22} textAnchor="middle" fill="#8BDCF5" fontSize="11" fontWeight="600">
            Earth
          </text>

          {/* Mars */}
          <circle cx={cx + 150} cy={cy} r="7.5" fill="#C75B39" />
          <text x={cx + 150} y={cy + 22} textAnchor="middle" fill="#F4B58D" fontSize="11" fontWeight="600">
            Mars
          </text>

          {/* Spacecraft */}
          <g transform={`translate(${shipX}, ${shipY})`}>
            <circle r="10" fill="#E67E45" opacity="0.28" />
            <circle r="4.5" fill="#FFFFFF" />
          </g>

          <defs>
            <radialGradient id="sunGrad">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="65%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Interactive scrubber */}
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={progress}
        onChange={(e) => {
          setPlaying(false);
          setProgress(parseFloat(e.target.value));
        }}
        className="mt-4 w-full accent-[#E67E45]"
        aria-label="Mission timeline progress"
      />

      <div className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {PHASES.map((ph) => {
          const isCurrent = ph.id === activePhase.id;
          return (
            <button
              key={ph.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                setProgress(ph.range[0] + 0.02);
              }}
              className={`rounded-xl border px-2.5 py-2 text-left transition-all ${
                isCurrent
                  ? "border-[#E67E45] bg-[#E67E45]/15 text-slate-900 dark:text-white"
                  : "border-slate-200 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 hover:border-white/25"
              }`}
            >
              <div className="text-[11px] font-semibold">{ph.label}</div>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
        <strong className="text-[#E67E45]">{activePhase.label}:</strong> {activePhase.desc}
      </p>
    </div>
  );
}
