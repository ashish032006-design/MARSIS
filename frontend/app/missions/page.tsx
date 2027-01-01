"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Search, Rocket, Award } from "lucide-react";
import { MARS_MISSIONS } from "@/lib/data/missionsData";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { cn } from "@/lib/utils";

function MissionsContent() {
  const searchParams = useSearchParams();
  const initialAgency = searchParams.get("agency") || "All";

  const [agency, setAgency] = useState(initialAgency);
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");
  const [q, setQ] = useState("");

  const agencies = ["All", "NASA", "ISRO", "ESA", "CNSA", "MBRSC (UAE)", "NASA/ESA"];
  const statuses = ["All", "Active", "Completed", "Proposed / In Development"];
  const types = ["All", "Orbiter", "Rover", "Lander", "Helicopter", "Flyby", "Orbiter + Lander + Rover"];

  const filtered = useMemo(() => {
    return MARS_MISSIONS.filter((m) => {
      if (agency !== "All" && m.agency !== agency) return false;
      if (status !== "All" && m.status !== status) return false;
      if (type !== "All" && m.type !== type) return false;
      if (q.trim()) {
        const hay = `${m.name} ${m.agency} ${m.country} ${m.instruments.join(" ")} ${m.discoveries.join(" ")}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    }).sort((a, b) => b.launchYear - a.launchYear);
  }, [agency, status, type, q]);

  const mangalyaan = MARS_MISSIONS.find((m) => m.id === "isro-mom")!;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Global Exploration Archive"
        title="NASA, ISRO & International Mission Center"
        description="Verified Mars exploration history, spacecraft payloads, scientific discoveries, and strictly accurate operational statuses across five decades."
      />

      {/* Quick Stats */}
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[
          { label: "Total Catalogued", value: MARS_MISSIONS.length },
          { label: "Currently Active", value: MARS_MISSIONS.filter((m) => m.status === "Active").length },
          { label: "Completed Missions", value: MARS_MISSIONS.filter((m) => m.status === "Completed").length },
          { label: "Proposed / In Study", value: MARS_MISSIONS.filter((m) => m.status === "Proposed / In Development").length },
        ].map((st) => (
          <GlassCard key={st.label} className="p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {st.label}
            </div>
            <div className="mt-1 font-display text-2xl font-bold">{st.value}</div>
          </GlassCard>
        ))}
      </div>

      {/* Dedicated ISRO / Mangalyaan Feature Spotlight */}
      <GlassCard className="mt-8 border-amber-500/35 bg-gradient-to-br from-amber-500/10 via-transparent to-[#C75B39]/10 p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-300">
              <Award className="h-3.5 w-3.5" /> India Research Showcase · ISRO
            </div>
            <h2 className="font-display text-3xl font-bold">
              Mars Orbiter Mission — Mangalyaan
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Launched aboard <strong>PSLV-C25</strong> on November 5, 2013, ISRO&apos;s Mangalyaan entered Martian orbit on September 24, 2014 — making India the <strong>first Asian nation</strong> to reach Mars orbit and the <strong>first space agency worldwide</strong> to succeed on its maiden attempt.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <EvidenceBadge label="Status: Completed (Ended 2022)" />
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                ~8 yrs operation (6-month design life) · ~₹450 Cr budget
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {mangalyaan.statusNote}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={mangalyaan.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                ISRO Mission Page <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a href="https://www.issdc.gov.in/marsmission.html" target="_blank" rel="noopener noreferrer" className="btn-secondary">
                ISSDC Science Data <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-amber-500/25 bg-white/50 dark:bg-[#05070D]/60 p-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-300">
              5 Scientific Payloads
            </h3>
            <ul className="mt-3 space-y-2.5">
              {mangalyaan.instruments.map((inst) => (
                <li key={inst} className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3 py-2 text-xs text-slate-700 dark:text-slate-200">
                  {inst}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GlassCard>

      {/* Filter Bar */}
      <div className="mt-8 glass-panel grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search missions, instruments..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#8BDCF5]"
          />
        </div>
        <select
          value={agency}
          onChange={(e) => setAgency(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs outline-none"
        >
          {agencies.map((a) => (
            <option key={a} value={a}>Agency: {a}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs outline-none"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>Status: {s}</option>
          ))}
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs outline-none"
        >
          {types.map((t) => (
            <option key={t} value={t}>Type: {t}</option>
          ))}
        </select>
      </div>

      {/* Mission Cards & Timeline */}
      <div className="mt-8 relative space-y-5 border-l-2 border-[#E67E45]/30 pl-6">
        {filtered.length === 0 ? (
          <GlassCard className="text-center text-sm text-slate-500">
            No missions match your current filters.
          </GlassCard>
        ) : (
          filtered.map((m) => (
            <div key={m.id} className="relative">
              <span
                className="absolute -left-[33px] top-6 h-4 w-4 rounded-full border-2 border-[#05070D] shadow"
                style={{ backgroundColor: m.badgeColor }}
              />
              <GlassCard hover className={cn("p-5 sm:p-6", m.highlight && "border-[#E67E45]/35")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#E67E45]">{m.launchYear}</span>
                      <span className="rounded-full bg-slate-200 dark:bg-white/10 px-2.5 py-0.5 text-[10px] font-bold">
                        {m.agency} · {m.country}
                      </span>
                      <span className="rounded-full border border-slate-300 dark:border-white/15 px-2.5 py-0.5 text-[10px]">
                        {m.type}
                      </span>
                      <EvidenceBadge label={m.status} />
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold flex items-center gap-2">
                      <Rocket className="h-4 w-4 text-[#E67E45] shrink-0" />
                      {m.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <BookmarkButton
                      item={{
                        id: `mission-${m.id}`,
                        type: "mission",
                        title: m.name,
                        url: m.officialUrl,
                        subtitle: `${m.agency} · ${m.status}`,
                      }}
                    />
                    <a
                      href={m.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs font-medium hover:border-[#8BDCF5] inline-flex items-center gap-1"
                    >
                      Official Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 text-xs text-slate-500 dark:text-slate-400 sm:grid-cols-3">
                  <div><strong>Launch:</strong> {m.launchDate}</div>
                  <div><strong>Mars Arrival:</strong> {m.arrivalDate}</div>
                  {m.launchVehicle && <div><strong>Vehicle:</strong> {m.launchVehicle}</div>}
                </div>

                <p className="mt-2 text-xs italic text-slate-600 dark:text-slate-300">
                  {m.statusNote}
                </p>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8BDCF5]">
                      Key Discoveries & Outcomes
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {m.discoveries.map((d, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#8BDCF5]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E67E45]">
                      Instruments / Payloads
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {m.instruments.map((inst) => (
                        <span
                          key={inst}
                          className="rounded-md border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-2 py-0.5 text-[11px]"
                        >
                          {inst}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function MissionsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-sm">Loading mission center...</div>}>
      <MissionsContent />
    </Suspense>
  );
}
