"use client";

import React, { useEffect, useState } from "react";
import { Clock, Trophy, BookOpen, RotateCw, CheckCircle2, XCircle, Search } from "lucide-react";
import { computeMarsTime, cn } from "@/lib/utils";
import { QUIZ_QUESTIONS, MARS_GLOSSARY, LEARNING_FLASHCARDS } from "@/lib/data/quizAndGlossary";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

interface LeaderEntry {
  name: string;
  score: number;
  total: number;
  difficulty: string;
  date: string;
}

const LB_KEY = "mars_atlas_quiz_leaderboard_v1";

export default function LearnAndTimePage() {
  // Live Mars Time
  const [marsTime, setMarsTime] = useState(() => computeMarsTime(new Date()));
  useEffect(() => {
    const id = setInterval(() => setMarsTime(computeMarsTime(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  // Quiz state
  const [difficulty, setDifficulty] = useState<"All" | "Beginner" | "Intermediate" | "Research">("All");
  const pool = difficulty === "All" ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((q) => q.difficulty === difficulty);
  const [qIdx, setQIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [leaderboard, setLeaderboard] = useState<LeaderEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LB_KEY);
      if (raw) setLeaderboard(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const currentQ = pool[qIdx];

  const handleAnswer = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    if (i === currentQ.correctIndex) setScore((s) => s + 1);
  };

  const nextQ = () => {
    if (qIdx + 1 >= pool.length) {
      setFinished(true);
    } else {
      setQIdx((k) => k + 1);
      setChosen(null);
    }
  };

  const restartQuiz = (diff = difficulty) => {
    setDifficulty(diff);
    setQIdx(0);
    setChosen(null);
    setScore(0);
    setFinished(false);
  };

  const saveScore = () => {
    const entry: LeaderEntry = {
      name: playerName.trim() || "Mars Explorer",
      score,
      total: pool.length,
      difficulty,
      date: new Date().toLocaleDateString(),
    };
    const next = [entry, ...leaderboard].sort((a, b) => b.score / b.total - a.score / a.total).slice(0, 8);
    setLeaderboard(next);
    setPlayerName("");
    try {
      localStorage.setItem(LB_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  // Flashcards & Glossary
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [glossQ, setGlossQ] = useState("");
  const filteredGlossary = MARS_GLOSSARY.filter((g) =>
    `${g.term} ${g.category} ${g.definition}`.toLowerCase().includes(glossQ.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8 space-y-14">
      {/* LIVE MARS TIME CALCULATOR */}
      <section>
        <SectionHeader
          eyebrow="NASA GISS Mars24 Algorithm"
          title="Live Mars Time Calculator & Sol Clock"
          description="One Martian solar day (1 sol) lasts 24h 39m 35s — about 2.75% longer than an Earth day. Live clocks below update every second."
        />

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <GlassCard className="border-[#E67E45]/35 p-5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E67E45]">
              <Clock className="h-3.5 w-3.5" /> Coordinated Mars Time
            </div>
            <div className="mt-2 font-mono text-3xl font-bold">{marsTime.mtc}</div>
            <div className="mt-1 text-[11px] text-slate-500">Prime Meridian (0° Airy-0)</div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8BDCF5]">
              Mars Sol Date (MSD)
            </div>
            <div className="mt-2 font-mono text-2xl font-bold">{marsTime.msd}</div>
            <div className="mt-1 text-[11px] text-slate-500">Earth UTC: {marsTime.earthUtc.slice(11, 19)}</div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Perseverance · Jezero
            </div>
            <div className="mt-2 font-mono text-2xl font-bold">{marsTime.jezeroLmst} LMST</div>
            <div className="mt-1 text-[11px] text-slate-500">Approx. Sol {marsTime.perseveranceSol}</div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Curiosity · Gale Crater
            </div>
            <div className="mt-2 font-mono text-2xl font-bold">{marsTime.galeLmst} LMST</div>
            <div className="mt-1 text-[11px] text-slate-500">Approx. Sol {marsTime.curiositySol}</div>
          </GlassCard>
        </div>
      </section>

      {/* INTERACTIVE QUIZ + LEADERBOARD */}
      <section className="grid gap-6 lg:grid-cols-12">
        <GlassCard className="lg:col-span-8 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="eyebrow">Knowledge Assessment</span>
              <h2 className="mt-2 font-display text-2xl font-bold">Mars Science Quiz</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Beginner", "Intermediate", "Research"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => restartQuiz(d)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-semibold",
                    difficulty === d
                      ? "border-[#E67E45] bg-[#E67E45]/15 text-[#E67E45]"
                      : "border-slate-300 dark:border-white/15"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {finished ? (
            <div className="mt-8 space-y-4 text-center">
              <Trophy className="mx-auto h-12 w-12 text-amber-400" />
              <h3 className="font-display text-3xl font-bold">
                Score: {score} / {pool.length}
              </h3>
              <p className="text-xs text-slate-500">
                Save your result to the local exhibition leaderboard!
              </p>
              <div className="mx-auto flex max-w-sm gap-2">
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] px-3 py-2 text-xs"
                />
                <button type="button" onClick={saveScore} className="btn-primary py-2 text-xs">
                  Save
                </button>
              </div>
              <button type="button" onClick={() => restartQuiz()} className="btn-secondary mt-2 text-xs py-2">
                <RotateCw className="h-3.5 w-3.5" /> Play Again
              </button>
            </div>
          ) : currentQ ? (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Question {qIdx + 1} of {pool.length}</span>
                <span className="rounded-full bg-[#8BDCF5]/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-[#8BDCF5]">
                  {currentQ.difficulty}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold leading-snug">{currentQ.question}</h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {currentQ.options.map((opt, idx) => {
                  const isCorrect = idx === currentQ.correctIndex;
                  const isPicked = idx === chosen;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      className={cn(
                        "flex items-center justify-between rounded-xl border p-3.5 text-left text-xs font-medium transition",
                        chosen === null && "border-slate-300 dark:border-white/15 hover:border-[#8BDCF5]",
                        chosen !== null && isCorrect && "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200",
                        chosen !== null && isPicked && !isCorrect && "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200"
                      )}
                    >
                      <span>{opt}</span>
                      {chosen !== null && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                      {chosen !== null && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {chosen !== null && (
                <div className="rounded-xl border border-[#8BDCF5]/30 bg-[#8BDCF5]/10 p-3.5 text-xs">
                  <strong>Explanation:</strong> {currentQ.explanation}{" "}
                  <span className="text-slate-500">({currentQ.source})</span>
                  <div className="mt-3">
                    <button type="button" onClick={nextQ} className="btn-primary py-1.5 text-xs">
                      {qIdx + 1 >= pool.length ? "See Final Score" : "Next Question →"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </GlassCard>

        {/* Leaderboard */}
        <GlassCard className="lg:col-span-4 p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Trophy className="h-4 w-4" /> Local Leaderboard
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Saved in this browser for live exhibition visitors.
          </p>
          <div className="mt-4 space-y-2">
            {leaderboard.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-6 text-center text-xs text-slate-500">
                Complete a quiz to record the first high score!
              </div>
            ) : (
              leaderboard.map((e, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs">
                  <div>
                    <span className="mr-2 font-mono font-bold text-[#E67E45]">#{i + 1}</span>
                    <span className="font-semibold">{e.name}</span>
                    <div className="text-[10px] text-slate-500">{e.difficulty} · {e.date}</div>
                  </div>
                  <span className="font-mono font-bold text-[#8BDCF5]">
                    {e.score}/{e.total}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </section>

      {/* INTERACTIVE FLASHCARDS */}
      <section>
        <h2 className="font-display text-2xl font-bold mb-4">Quick Mars Fact Cards (Click to Flip)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEARNING_FLASHCARDS.map((card, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
              className="glass-panel-hover min-h-[135px] rounded-2xl p-5 text-left"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#E67E45]">
                {flipped[i] ? "Answer" : "Question · Tap to reveal"}
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug">
                {flipped[i] ? card.back : card.front}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* SCIENTIFIC GLOSSARY */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Reference Index</span>
            <h2 className="mt-2 font-display text-2xl font-bold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#8BDCF5]" /> Scientific Glossary
            </h2>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search glossary terms..."
              value={glossQ}
              onChange={(e) => setGlossQ(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#05070D] py-2 pl-9 pr-3 text-xs"
            />
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGlossary.map((g) => (
            <GlassCard key={g.term} className="p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-bold text-[#E67E45]">{g.term}</h4>
                <span className="rounded-full bg-[#8BDCF5]/15 px-2 py-0.5 text-[10px] text-sky-700 dark:text-[#8BDCF5]">
                  {g.category}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {g.definition}
              </p>
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
}
