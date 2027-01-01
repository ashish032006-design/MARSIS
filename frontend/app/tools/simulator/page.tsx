"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, Droplets, Wind, Utensils, Zap, Package, Calculator } from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { MarsTransferCanvas } from "@/components/three/MarsTransferCanvas";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EvidenceBadge } from "@/components/ui/EvidenceBadge";

export default function MissionSimulatorPage() {
  const [crew, setCrew] = useState(4);
  const [durationDays, setDurationDays] = useState(900); // ~500 surface + ~400 transit
  const [spacecraft, setSpacecraft] = useState("Nuclear Thermal + Heavy Lander");
  const [habitat, setHabitat] = useState("Regolith-Shielded Inflatable");
  const [energySource, setEnergySource] = useState("Fission + Solar Hybrid");
  const [waterRecyclePct, setWaterRecyclePct] = useState(92);
  const [useIsruO2, setUseIsruO2] = useState(true);
  const [hydroponicsPct, setHydroponicsPct] = useState(25);

  const est = useMemo(() => {
    // Transparent NASA BVAD-inspired educational baseline constants per astronaut per day
    const grossWaterKgPerDay = 3.5; // drinking + food rehydration + hygiene baseline
    const oxygenKgPerDay = 0.84; // metabolic O2 consumption
    const foodDryKgPerDay = 0.65; // dehydrated food mass (before water)

    const totalGrossWaterKg = crew * durationDays * grossWaterKgPerDay;
    const netWaterLaunchKg = totalGrossWaterKg * (1 - waterRecyclePct / 100) + crew * 120; // reserve buffer

    const totalOxygenKg = crew * durationDays * oxygenKgPerDay;
    const netOxygenLaunchKg = useIsruO2 ? totalOxygenKg * 0.45 : totalOxygenKg * 1.1; // transit + reserve

    const totalFoodKg = crew * durationDays * foodDryKgPerDay;
    const netFoodLaunchKg = totalFoodKg * (1 - hydroponicsPct / 100);

    // Energy estimates (kW continuous average)
    const habLoadKw =
      habitat === "Subsurface Lava Tube"
        ? 14
        : habitat === "Regolith-Shielded Inflatable"
        ? 18
        : 22;
    const isruLoadKw = useIsruO2 ? 12 : 0;
    const farmLoadKw = (hydroponicsPct / 100) * 14;
    const totalPowerKw = habLoadKw + isruLoadKw + farmLoadKw + crew * 1.5;

    const totalStorageMassKg = netWaterLaunchKg + netOxygenLaunchKg + netFoodLaunchKg + totalPowerKw * 85;
    const totalEnergyMWh = (totalPowerKw * durationDays * 24) / 1000;

    return {
      totalGrossWaterKg: Math.round(totalGrossWaterKg),
      netWaterLaunchKg: Math.round(netWaterLaunchKg),
      totalOxygenKg: Math.round(totalOxygenKg),
      netOxygenLaunchKg: Math.round(netOxygenLaunchKg),
      totalFoodKg: Math.round(totalFoodKg),
      netFoodLaunchKg: Math.round(netFoodLaunchKg),
      totalPowerKw: +totalPowerKw.toFixed(1),
      totalEnergyMWh: Math.round(totalEnergyMWh),
      totalStorageMassTons: +(totalStorageMassKg / 1000).toFixed(1),
    };
  }, [crew, durationDays, habitat, waterRecyclePct, useIsruO2, hydroponicsPct]);

  const massBreakdown = [
    { name: "Net Water (kg)", value: est.netWaterLaunchKg, color: "#8BDCF5" },
    { name: "Net O₂ Reserve (kg)", value: est.netOxygenLaunchKg, color: "#34D399" },
    { name: "Packed Food (kg)", value: est.netFoodLaunchKg, color: "#E67E45" },
    { name: "Power System Mass Est. (kg)", value: Math.round(est.totalPowerKw * 85), color: "#F59E0B" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionHeader
          eyebrow="Interactive Planning Workbench"
          title="Mars Mission Simulator"
          description="Design a hypothetical crewed Mars expedition and inspect illustrative resource mass, power demand, and transfer trajectory estimates."
        />
        <EvidenceBadge label="Educational Estimates Only" />
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Disclaimer:</strong> All values below are simplified <em>educational estimates</em> derived from published nominal daily human consumption baselines (0.84 kg O₂/day, 3.5 kg H₂O/day, 0.65 kg dry food/day). They are <strong>not</strong> certified aerospace flight-planning calculations.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <GlassCard className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E67E45]">
            <Calculator className="h-4 w-4" /> Mission Parameters
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Crew Size (Astronauts)</span>
              <span className="font-mono text-[#E67E45]">{crew} crew</span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              value={crew}
              onChange={(e) => setCrew(Number(e.target.value))}
              className="w-full accent-[#E67E45]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Total Mission Duration</span>
              <span className="font-mono text-[#8BDCF5]">{durationDays} days</span>
            </div>
            <input
              type="range"
              min={360}
              max={1200}
              step={20}
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full accent-[#8BDCF5]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">Spacecraft Concept</label>
              <select
                value={spacecraft}
                onChange={(e) => setSpacecraft(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs"
              >
                <option>Nuclear Thermal + Heavy Lander</option>
                <option>Chemical LOX/CH₄ Architecture</option>
                <option>Solar Electric Cargo + Crew</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">Habitat Architecture</label>
              <select
                value={habitat}
                onChange={(e) => setHabitat(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs"
              >
                <option>Regolith-Shielded Inflatable</option>
                <option>Rigid Metallic Surface Module</option>
                <option>Subsurface Lava Tube</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-500">Primary Energy Source</label>
            <select
              value={energySource}
              onChange={(e) => setEnergySource(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs"
            >
              <option>Fission + Solar Hybrid</option>
              <option>Compact Nuclear Fission (Kilopower class)</option>
              <option>High-Area Solar + Battery Bank</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Closed-Loop Water Recycling (ISS ≈ 98%)</span>
              <span className="font-mono text-sky-600 dark:text-[#8BDCF5]">{waterRecyclePct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={98}
              value={waterRecyclePct}
              onChange={(e) => setWaterRecyclePct(Number(e.target.value))}
              className="w-full accent-[#8BDCF5]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Hydroponic Local Food Fraction</span>
              <span className="font-mono text-emerald-500">{hydroponicsPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={65}
              step={5}
              value={hydroponicsPct}
              onChange={(e) => setHydroponicsPct(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 p-3 text-xs">
            <span>Enable ISRU Oxygen Generation (MOXIE-scale)</span>
            <input
              type="checkbox"
              checked={useIsruO2}
              onChange={(e) => setUseIsruO2(e.target.checked)}
              className="h-4 w-4 accent-[#E67E45]"
            />
          </label>
        </GlassCard>

        {/* Results */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Net Water Launch Mass", value: `${est.netWaterLaunchKg.toLocaleString()} kg`, sub: `Gross demand: ${est.totalGrossWaterKg.toLocaleString()} kg`, icon: Droplets, color: "text-[#8BDCF5]" },
              { label: "Net Oxygen Reserve", value: `${est.netOxygenLaunchKg.toLocaleString()} kg`, sub: `Gross O₂: ${est.totalOxygenKg.toLocaleString()} kg`, icon: Wind, color: "text-emerald-400" },
              { label: "Packed Dry Food", value: `${est.netFoodLaunchKg.toLocaleString()} kg`, sub: `Total food: ${est.totalFoodKg.toLocaleString()} kg`, icon: Utensils, color: "text-[#E67E45]" },
              { label: "Continuous Power", value: `${est.totalPowerKw} kW`, sub: `${est.totalEnergyMWh} MWh cumulative`, icon: Zap, color: "text-amber-400" },
              { label: "Est. Consumables + Power", value: `${est.totalStorageMassTons} t`, sub: "Metric tonnes (excl. hull)", icon: Package, color: "text-purple-400" },
              { label: "Architecture Selected", value: spacecraft.split(" ")[0], sub: energySource.split(" ")[0] + " power", icon: Calculator, color: "text-slate-300" },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <GlassCard key={card.label} className="p-4">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>{card.label}</span>
                    <Icon className={`h-4 w-4 ${card.color}`} />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold">{card.value}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{card.sub}</div>
                </GlassCard>
              );
            })}
          </div>

          <GlassCard className="p-5">
            <h3 className="font-display text-base font-bold">Illustrative Logistics Mass Breakdown</h3>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={massBreakdown} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={3}>
                    {massBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B1220",
                      border: "1px solid rgba(139,220,245,0.25)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="p-5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 space-y-1.5">
            <div className="font-bold uppercase tracking-wider text-[#8BDCF5] text-[11px]">
              Assumptions & Formulas Used
            </div>
            <p className="font-mono text-[11px]">
              Net Water = (Crew × Days × 3.5 kg) × (1 − Recycling%) + (Crew × 120 kg buffer)
            </p>
            <p className="font-mono text-[11px]">
              Net O₂ = (Crew × Days × 0.84 kg) × {useIsruO2 ? "0.45 (ISRU offset)" : "1.10 (full carry + 10% margin)"}
            </p>
            <p className="font-mono text-[11px]">
              Net Food = (Crew × Days × 0.65 kg) × (1 − Hydroponics%)
            </p>
          </GlassCard>
        </div>
      </div>

      {/* Animated Trajectory Visualizer */}
      <div className="mt-8">
        <MarsTransferCanvas durationDays={durationDays} />
      </div>
    </div>
  );
}
