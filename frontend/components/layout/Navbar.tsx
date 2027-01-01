"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  Sun,
  Moon,
  Sparkles,
  Bookmark,
  Globe2,
  Map,
  FlaskConical,
  Rocket,
  Building2,
  Newspaper,
  Image as ImageIcon,
  FileText,
  Calculator,
  Scale,
  Clock,
  Info,
  Cpu,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useBookmarks } from "@/lib/hooks/useBookmarks";
import { cn } from "@/lib/utils";

interface NavGroup {
  label: string;
  href?: string;
  items?: { label: string; href: string; desc: string; icon: React.ReactNode }[];
}

const NAV_GROUPS: NavGroup[] = [
  { label: "Home", href: "/" },
  {
    label: "Explore Mars",
    items: [
      { label: "3D Planet Explorer", href: "/explore", desc: "Rotate Mars, switch 5 data modes & hotspots", icon: <Globe2 className="h-4 w-4 text-[#E67E45]" /> },
      { label: "Mars Exploration Map", href: "/explore/map", desc: "Interactive surface map & landing sites", icon: <Map className="h-4 w-4 text-[#8BDCF5]" /> },
    ],
  },
  {
    label: "Research",
    items: [
      { label: "Planetary Science", href: "/research#planetary-science", desc: "Formation, core, gravity & volcanism", icon: <FlaskConical className="h-4 w-4 text-[#E67E45]" /> },
      { label: "Water on Mars", href: "/research#water-on-mars", desc: "Ancient lakes, glaciers & polar ice", icon: <FlaskConical className="h-4 w-4 text-[#8BDCF5]" /> },
      { label: "Search for Life", href: "/research#search-for-life", desc: "Organics, methane & evidence status", icon: <FlaskConical className="h-4 w-4 text-emerald-400" /> },
      { label: "Atmosphere & Geology", href: "/research#atmosphere-climate", desc: "CO₂ pressure, dust & mineralogy", icon: <FlaskConical className="h-4 w-4 text-amber-400" /> },
    ],
  },
  {
    label: "Missions",
    items: [
      { label: "All Missions & Timeline", href: "/missions", desc: "NASA, ISRO, ESA, UAE & China missions", icon: <Rocket className="h-4 w-4 text-[#E67E45]" /> },
      { label: "ISRO Mangalyaan Center", href: "/missions?agency=ISRO", desc: "Dedicated India MOM payload showcase", icon: <Rocket className="h-4 w-4 text-amber-400" /> },
    ],
  },
  {
    label: "Colonization",
    items: [
      { label: "Human Life on Mars", href: "/colonization", desc: "7 survival, habitat & life-support modules", icon: <Building2 className="h-4 w-4 text-[#8BDCF5]" /> },
      { label: "Future Mars Colony 3D", href: "/colony", desc: "Interactive 3D Martian research base", icon: <Globe2 className="h-4 w-4 text-[#E67E45]" /> },
    ],
  },
  {
    label: "Media",
    items: [
      { label: "Image Gallery", href: "/gallery", desc: "NASA Images API high-res photography", icon: <ImageIcon className="h-4 w-4 text-[#8BDCF5]" /> },
      { label: "Live Space News", href: "/news", desc: "Public RSS newsroom & official portals", icon: <Newspaper className="h-4 w-4 text-[#E67E45]" /> },
      { label: "Research Documents", href: "/documents", desc: "NASA NTRS indexed technical PDFs", icon: <FileText className="h-4 w-4 text-emerald-400" /> },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "Mission Simulator", href: "/tools/simulator", desc: "Crew resource & trajectory estimator", icon: <Calculator className="h-4 w-4 text-[#E67E45]" /> },
      { label: "Earth vs Mars", href: "/tools/compare", desc: "Interactive planetary comparison charts", icon: <Scale className="h-4 w-4 text-[#8BDCF5]" /> },
      { label: "Mars Time & Quiz", href: "/tools/learn", desc: "Live MSD/MTC clock, quiz & glossary", icon: <Clock className="h-4 w-4 text-amber-400" /> },
      { label: "MARSIS RAG Console", href: "/marsis", desc: "Deep FastAPI NTRS technical console", icon: <Cpu className="h-4 w-4 text-purple-400" /> },
    ],
  },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { bookmarks, removeBookmark } = useBookmarks();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled || pathname !== "/"
            ? "border-b border-slate-200/80 dark:border-white/10 bg-white/85 dark:bg-[#05070D]/85 backdrop-blur-xl shadow-lg shadow-black/5 dark:shadow-black/30"
            : "bg-gradient-to-b from-[#05070D]/85 via-[#05070D]/40 to-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E67E45] via-[#C75B39] to-[#6B2715] shadow-md shadow-[#C75B39]/35 transition-transform group-hover:scale-105">
              <div className="h-5 w-5 rounded-full bg-gradient-to-tr from-[#5d2112] via-[#E67E45] to-[#ffd2b5] ring-1 ring-white/40" />
            </div>
            <div className="leading-none">
              <div className={cn("font-display text-sm font-bold tracking-[0.14em]", pathname === "/" && !scrolled ? "text-white" : "text-slate-900 dark:text-white")}>
                MARS ATLAS <span className="text-[#E67E45]">3D</span>
              </div>
              <div className={cn("mt-0.5 text-[9px] font-medium uppercase tracking-[0.22em]", pathname === "/" && !scrolled ? "text-[#8BDCF5]/80" : "text-slate-500 dark:text-[#8BDCF5]/75")}>
                Planetary Intelligence
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
            {NAV_GROUPS.map((group) =>
              group.items ? (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(group.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu(openMenu === group.label ? null : group.label)}
                    className={cn(
                      "flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                      pathname === "/" && !scrolled
                        ? "text-slate-200 hover:bg-white/10 hover:text-white"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10"
                    )}
                  >
                    {group.label}
                    <ChevronDown className="h-3 w-3 opacity-70" />
                  </button>
                  {openMenu === group.label && (
                    <div className="absolute left-0 top-full pt-2 w-72">
                      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1220]/95 p-2 shadow-2xl backdrop-blur-xl">
                        {group.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
                          >
                            <div className="mt-0.5 rounded-lg bg-slate-100 dark:bg-white/5 p-1.5">
                              {item.icon}
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                                {item.label}
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                {item.desc}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={group.label}
                  href={group.href!}
                  className={cn(
                    "rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                    pathname === group.href
                      ? "bg-[#E67E45]/15 text-[#E67E45]"
                      : pathname === "/" && !scrolled
                      ? "text-slate-200 hover:bg-white/10 hover:text-white"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10"
                  )}
                >
                  {group.label}
                </Link>
              )
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/assistant"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#C75B39] to-[#E67E45] px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-[#C75B39]/25 transition hover:brightness-110"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Assistant</span>
            </Link>

            <button
              type="button"
              onClick={() => setBookmarksOpen(true)}
              aria-label="Open saved bookmarks"
              className={cn(
                "relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                pathname === "/" && !scrolled
                  ? "border-white/15 bg-white/5 text-white hover:bg-white/15"
                  : "border-slate-300 dark:border-white/10 bg-slate-100/70 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-[#8BDCF5]/50"
              )}
            >
              <Bookmark className="h-4 w-4" />
              {bookmarks.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E67E45] px-1 text-[9px] font-bold text-white">
                  {bookmarks.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                pathname === "/" && !scrolled
                  ? "border-white/15 bg-white/5 text-white hover:bg-white/15"
                  : "border-slate-300 dark:border-white/10 bg-slate-100/70 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-[#8BDCF5]/50"
              )}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/about"
              aria-label="About project"
              className={cn(
                "hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                pathname === "/" && !scrolled
                  ? "border-white/15 bg-white/5 text-white hover:bg-white/15"
                  : "border-slate-300 dark:border-white/10 bg-slate-100/70 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:border-[#8BDCF5]/50"
              )}
            >
              <Info className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle mobile menu"
              className={cn(
                "flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                pathname === "/" && !scrolled
                  ? "border-white/15 bg-white/5 text-white"
                  : "border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white"
              )}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="max-h-[82vh] overflow-y-auto border-t border-slate-200 dark:border-white/10 bg-white/98 dark:bg-[#05070D]/98 px-4 pb-6 pt-3 backdrop-blur-xl lg:hidden">
            <div className="space-y-3">
              <Link
                href="/assistant"
                className="btn-primary w-full"
              >
                <Sparkles className="h-4 w-4" />
                AI Research Assistant
              </Link>
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  {group.href ? (
                    <Link
                      href={group.href}
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      {group.label}
                    </Link>
                  ) : (
                    <>
                      <div className="px-3 pt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8BDCF5]">
                        {group.label}
                      </div>
                      {group.items?.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </Link>
                      ))}
                    </>
                  )}
                </div>
              ))}
              <Link
                href="/about"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <Info className="h-4 w-4 text-[#8BDCF5]" />
                About & Sources
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Bookmarks Slide-over Drawer */}
      {bookmarksOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-white dark:bg-[#0B1220] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 p-5">
              <div>
                <h3 className="font-display text-lg font-bold">Saved Research</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {bookmarks.length} bookmarked item{bookmarks.length === 1 ? "" : "s"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookmarksOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {bookmarks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Bookmark news articles, NASA research documents, images, or missions to keep them handy for your presentation.
                </div>
              ) : (
                bookmarks.map((b) => (
                  <div key={b.id} className="glass-panel rounded-xl p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full bg-[#8BDCF5]/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-700 dark:text-[#8BDCF5]">
                        {b.type}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeBookmark(b.id)}
                        className="text-[11px] text-slate-400 hover:text-rose-400"
                      >
                        Remove
                      </button>
                    </div>
                    <a
                      href={b.url}
                      target={b.url.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="mt-2 block text-sm font-semibold hover:text-[#E67E45]"
                    >
                      {b.title}
                    </a>
                    {b.subtitle && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{b.subtitle}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
