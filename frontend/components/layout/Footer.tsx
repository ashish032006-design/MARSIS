import React from "react";
import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#05070D]/95">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="font-display text-lg font-bold tracking-[0.14em]">
              MARS ATLAS <span className="text-[#E67E45]">3D</span>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              An interactive university-level planetary research, 3D exploration, and human colonization intelligence platform integrating official NASA, ISRO, and ESA scientific references with a local NTRS RAG knowledge engine.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Evidence-labeled science · No fabricated live data or discoveries</span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#8BDCF5]">
              Explore Platform
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li><Link href="/explore" className="hover:text-[#E67E45]">3D Mars Explorer</Link></li>
              <li><Link href="/colony" className="hover:text-[#E67E45]">3D Future Mars Colony</Link></li>
              <li><Link href="/missions" className="hover:text-[#E67E45]">NASA & ISRO Missions</Link></li>
              <li><Link href="/colonization" className="hover:text-[#E67E45]">Human Colonization</Link></li>
              <li><Link href="/tools/simulator" className="hover:text-[#E67E45]">Mission Simulator</Link></li>
              <li><Link href="/assistant" className="hover:text-[#E67E45]">AI Research Assistant</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#8BDCF5]">
              Authoritative Sources
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <a href="https://science.nasa.gov/mars/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#E67E45]">
                  NASA Mars Exploration <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href="https://www.isro.gov.in/ISRO_EN/MarsOrbiterMissionSpacecraft.html" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#E67E45]">
                  ISRO Mangalyaan <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href="https://images.nasa.gov/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#E67E45]">
                  NASA Image Library <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href="https://ntrs.nasa.gov/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#E67E45]">
                  NASA Technical Reports (NTRS) <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href="https://www.esa.int/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-[#E67E45]">
                  European Space Agency <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 dark:border-white/10 pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center">
          <p>
            Educational & research platform. Mission simulator numbers are illustrative educational estimates, not certified flight-engineering plans.
          </p>
          <p>MARS ATLAS 3D · Verified Data Layer (2026-12)</p>
        </div>
      </div>
    </footer>
  );
}
