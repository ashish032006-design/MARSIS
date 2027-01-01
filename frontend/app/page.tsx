"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Globe2,
  FlaskConical,
  Rocket,
  Building2,
  Newspaper,
  Image as ImageIcon,
  Sparkles,
  Calculator,
  Clock,
  ExternalLink,
  ShieldCheck,
  FileText,
  Scale,
} from "lucide-react";
import { MARS_KEY_STATS, ATMOSPHERE_COMPOSITION } from "@/lib/data/marsFacts";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";

const MarsGlobe = dynamic(
  () => import("@/components/three/MarsGlobe").then((m) => m.MarsGlobe),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#05070D]">
        <div className="h-56 w-56 animate-pulse rounded-full bg-gradient-to-br from-[#E67E45]/40 via-[#C75B39]/30 to-[#0B1220] blur-sm sm:h-72 sm:w-72" />
      </div>
    ),
  }
);

const PORTALS = [
  {
    title: "3D Mars Explorer",
    desc: "Rotate Mars, switch 5 planetary data modes (Natural, Topographic, Geological, Elevation, Scientific), and inspect 8 major regions.",
    href: "/explore",
    icon: Globe2,
    tag: "Interactive WebGL",
    accent: "text-[#E67E45]",
  },
  {
    title: "Future Mars Colony 3D",
    desc: "Explore a clickable 3D Martian research base: domes, greenhouses, MOXIE plant, ice drills, fission reactor & rovers.",
    href: "/colony",
    icon: Building2,
    tag: "TRL Annotated",
    accent: "text-[#8BDCF5]",
  },
  {
    title: "NASA & ISRO Missions",
    desc: "Complete interactive mission timeline featuring Perseverance, Curiosity, MRO, and a dedicated India Mangalyaan (MOM) showcase.",
    href: "/missions",
    icon: Rocket,
    tag: "Verified Statuses",
    accent: "text-amber-400",
  },
  {
    title: "Science & Research Library",
    desc: "Five deep modules covering planetary formation, water evidence, search for life, atmosphere, and mineralogy.",
    href: "/research",
    icon: FlaskConical,
    tag: "5 Research Tracks",
    accent: "text-emerald-400",
  },
  {
    title: "Live Space Newsroom",
    desc: "Public RSS headlines from NASA/JPL, ESA, and Space.com with graceful offline fallback and copyright-safe links.",
    href: "/news",
    icon: Newspaper,
    tag: "Live RSS",
    accent: "text-[#E67E45]",
  },
  {
    title: "Mars Image Gallery",
    desc: "Real high-resolution photographs pulled dynamically from the official NASA Images API with lightbox zoom.",
    href: "/gallery",
    icon: ImageIcon,
    tag: "NASA Images API",
    accent: "text-[#8BDCF5]",
  },
  {
    title: "Mission Simulator",
    desc: "Estimate crew water, oxygen, food, and energy demands with an animated Earth → Mars Hohmann transfer.",
    href: "/tools/simulator",
    icon: Calculator,
    tag: "Interactive Tool",
    accent: "text-purple-400",
  },
  {
    title: "AI Research Assistant",
    desc: "Ask science questions grounded in verified NASA NTRS reports (connects live to the MARSIS FastAPI RAG backend).",
    href: "/assistant",
    icon: Sparkles,
    tag: "Citation Grounded",
    accent: "text-[#E67E45]",
  },
  {
    title: "Research Document Library",
    desc: "Search and filter 36 real NASA NTRS Mars technical reports indexed directly inside this workspace.",
    href: "/documents",
    icon: FileText,
    tag: "NASA NTRS",
    accent: "text-emerald-400",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-x-hidden">
      {/* FULL-SCREEN CINEMATIC 3D HERO */}
      <section className="relative flex min-h-screen items-center bg-[#05070D] pt-16 text-white">
        {/* Background radial glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(199,91,57,0.28),transparent_48%),radial-gradient(circle_at_20%_25%,rgba(139,220,245,0.12),transparent_45%)]" />

        {/* Interactive 3D Mars Canvas (right side on desktop, background on mobile) */}
        <div className="absolute inset-0 z-0 lg:left-[24%]">
          <MarsGlobe mode="natural" autoRotate showOrbit />
        </div>

        {/* Left scrim for crystal-clear typography */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#05070D] via-[#05070D]/80 to-transparent lg:via-[#05070D]/45" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-t from-[#05070D] to-transparent" />

        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="max-w-2xl space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8BDCF5]/30 bg-[#0B1220]/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8BDCF5] backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              NASA · ISRO · ESA Scientific Research Portal
            </div>

            <h1 className="font-display text-5xl font-bold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="block text-white">EXPLORE THE</span>
              <span className="mars-gradient-text block">RED PLANET</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover the science, mysteries, technological challenges, and future possibilities of humanity&apos;s next frontier — powered by interactive 3D WebGL, verified mission data, and NASA NTRS research intelligence.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/explore" className="btn-primary">
                <Globe2 className="h-4 w-4" />
                Enter Mars Exploration
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/research"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-[#8BDCF5]/50 hover:bg-white/10"
              >
                <FlaskConical className="h-4 w-4 text-[#8BDCF5]" />
                Explore Research
              </Link>
              <Link
                href="/colonization"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0B1220]/70 px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md transition hover:border-[#E67E45]/50 hover:text-white"
              >
                <Building2 className="h-4 w-4 text-[#E67E45]" />
                Discover Human Colonization
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3 text-[11px] text-slate-400">
              <span>Drag to rotate 3D Mars · Scroll to zoom</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Cited Scientific Data
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SCIENTIFIC STATISTICS STRIP */}
      <section className="relative z-20 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Verified Planetary Telemetry"
          title="Mars by the Numbers"
          description="Every primary metric below is sourced from official NASA NSSDCA, NASA Science, and NASA GISS Mars24 references with transparent citation links."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MARS_KEY_STATS.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
            >
              <GlassCard hover className="flex h-full flex-col justify-between p-5">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-[#8BDCF5]">
                    {stat.label}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {stat.value}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {stat.detail}
                  </p>
                </div>
                <a
                  href={stat.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-[#E67E45] dark:text-slate-400"
                >
                  Source: {stat.source} · {stat.lastVerified}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </GlassCard>
            </motion.div>
          ))}

          {/* Quick Live Mars Time Tile */}
          <GlassCard hover className="flex flex-col justify-between border-[#E67E45]/30 p-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E67E45]">
                <Clock className="h-3.5 w-3.5" /> Live Tools & Quizzes
              </div>
              <div className="mt-2 font-display text-2xl font-bold">
                Martian Sol Clock
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Track live Coordinated Mars Time (MTC), Perseverance & Curiosity local solar times, and test your knowledge.
              </p>
            </div>
            <Link
              href="/tools/learn"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E67E45] hover:underline"
            >
              Open Mars Time & Quiz <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </GlassCard>
        </div>

        {/* Atmosphere Strip */}
        <GlassCard className="mt-6 p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold">Atmospheric Composition</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mean surface pressure ~6.1 mbar (less than 1% of Earth&apos;s sea-level pressure)
              </p>
            </div>
            <EvidenceBadge label="Confirmed — NASA NSSDCA" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ATMOSPHERE_COMPOSITION.map((gas) => (
              <div key={gas.gas} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{gas.gas}</span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {gas.percent}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(gas.percent, 2.5)}%`,
                      backgroundColor: gas.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* MISSION CONTROL PORTAL GRID */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Platform Architecture"
          title="Mission Intelligence Modules"
          description="Nine interconnected scientific workstations built for live college exhibitions, competitions, and research demonstrations."
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PORTALS.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.href}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.04 }}
              >
                <Link href={p.href} className="block h-full">
                  <GlassCard hover className="group flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-white/5">
                          <Icon className={`h-5 w-5 ${p.accent}`} />
                        </div>
                        <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:border-white/15 dark:text-slate-300">
                          {p.tag}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold transition-colors group-hover:text-[#E67E45]">
                        {p.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {p.desc}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E67E45]">
                      Launch Module
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </GlassCard>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Highlight Banner: India's ISRO + Earth vs Mars */}
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <GlassCard className="relative overflow-hidden border-amber-500/30 p-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-amber-500/15 blur-3xl" />
            <span className="eyebrow border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
              India Spotlight · ISRO
            </span>
            <h3 className="mt-3 font-display text-2xl font-bold">
              Mars Orbiter Mission (Mangalyaan)
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Explore PSLV-C25 launch engineering, maiden-attempt Mars Orbit Insertion (Sep 24, 2014), all 5 scientific payloads (MCC, MSM, TIS, LAP, MENCA), and India&apos;s interplanetary legacy.
            </p>
            <Link href="/missions?agency=ISRO" className="btn-primary mt-5">
              Open ISRO Research Hub <ArrowRight className="h-4 w-4" />
            </Link>
          </GlassCard>

          <GlassCard className="relative overflow-hidden border-[#8BDCF5]/30 p-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#8BDCF5]/15 blur-3xl" />
            <span className="eyebrow">Planetary Comparison</span>
            <h3 className="mt-3 font-display text-2xl font-bold">
              Mars vs Earth Dashboard
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Compare gravity, atmospheric pressure, radiation dose, orbit length, temperature, water availability, and magnetic shielding with interactive Recharts visualizations.
            </p>
            <Link href="/tools/compare" className="btn-secondary mt-5">
              <Scale className="h-4 w-4 text-[#8BDCF5]" /> Compare Planets
            </Link>
          </GlassCard>
        </div>
      </section>
    </div>
  );
}
