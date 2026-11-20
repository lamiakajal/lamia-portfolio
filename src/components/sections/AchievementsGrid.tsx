// ==========================================
// Component: AchievementsGrid
// Cards for achievements / certificates. Click a card to open the certificate full size
// (arrows, Esc and swipe-friendly). Used on the home page (first few + "View all") and on
// the /achievements page (all, with category filters).
// Data: src/data/achievements.ts
// ==========================================

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Outfit } from "next/font/google";
import { ArrowRight, Building2, ChevronLeft, ChevronRight, ShieldCheck, X, ZoomIn } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import type { Achievement, AchievementCategory } from "@/data/achievements";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

interface AchievementsGridProps {
  items: Achievement[];
  /** Show only the first N (the rest stay on the /achievements page) */
  limit?: number;
  /** Show category filter buttons (All, Development, AI, Design) */
  showFilters?: boolean;
  /** Link for the "View all" button (shown when some items are hidden by `limit`) */
  viewAllHref?: string;
}

export default function AchievementsGrid({ items, limit, showFilters = false, viewAllHref }: AchievementsGridProps) {
  const [category, setCategory] = useState<AchievementCategory | "All">("All");
  const [open, setOpen] = useState<number | null>(null);

  const categories = Array.from(new Set(items.map((i) => i.category)));
  const filtered = category === "All" ? items : items.filter((i) => i.category === category);
  const shown = limit ? filtered.slice(0, limit) : filtered;
  const hasMore = Boolean(limit) && filtered.length > shown.length;

  // Keyboard: Esc closes, arrows move between certificates (inside the shown list)
  useEffect(() => {
    if (open === null) return;
    const n = shown.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % n));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + n) % n));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, shown.length]);

  const current = open === null ? null : shown[open];

  const pill = (active: boolean) =>
    `px-5 py-2 rounded-full text-sm font-semibold border transition-all active:scale-95 ${
      active
        ? "bg-pink-500/15 border-pink-500/60 text-strong"
        : "bg-card border-line text-slate-300 hover:text-pink-400 hover:border-pink-500/40"
    }`;

  return (
    <>
      {showFilters && categories.length > 1 && (
        <div className="flex flex-wrap justify-center gap-3 mb-10" role="tablist" aria-label="Filter achievements">
          <button type="button" role="tab" aria-selected={category === "All"} onClick={() => setCategory("All")} className={pill(category === "All")}>
            All ({items.length})
          </button>
          {categories.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={category === c} onClick={() => setCategory(c)} className={pill(category === c)}>
              {c} ({items.filter((i) => i.category === c).length})
            </button>
          ))}
        </div>
      )}

      <div key={category} className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {shown.map((cert, i) => (
          <Reveal key={cert.title} direction="up" delay={(i % 4) * 110}>
            <div
              className="glow-card loop-bob group relative h-full flex flex-col rounded-2xl bg-card border border-line overflow-hidden"
              style={{ "--bob-delay": `${i * 0.5}s`, "--bob-dur": "7s" } as React.CSSProperties}
            >
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open certificate: ${cert.title}`}
                className="relative block aspect-4/3 w-full overflow-hidden bg-white"
              >
                <Image
                  src={cert.imageSmall}
                  alt={`${cert.title} certificate`}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 22vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/35 transition-colors duration-300">
                  <ZoomIn size={30} className="text-white opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300" />
                </span>
                {cert.featured && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-linear-to-r from-pink-600 to-fuchsia-500 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg">
                    Core skill
                  </span>
                )}
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 text-[10px] font-semibold uppercase tracking-widest text-white">
                  {cert.category}
                </span>
              </button>

              <div className="flex flex-col flex-1 p-4">
                <h4 className={`text-sm sm:text-base font-bold text-strong leading-snug mb-2 ${outfit.className}`}>{cert.title}</h4>
                <p className="mt-auto flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5 font-medium text-pink-300">
                    <Building2 size={13} className="shrink-0" />
                    {cert.issuer}
                  </span>
                  <span>{cert.date}</span>
                </p>
                {cert.verifyUrl && (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-emerald-500 hover:underline underline-offset-4"
                  >
                    <ShieldCheck size={14} /> Verify certificate
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      {hasMore && viewAllHref && (
        <Reveal direction="up" delay={100}>
          <div className="flex justify-center mt-10">
            <Link
              href={viewAllHref}
              className="btn-shine group relative overflow-hidden inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full border border-pink-500/50 bg-pink-500/10 text-strong font-semibold text-sm hover:bg-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <span className="relative z-10">View all achievements ({items.length})</span>
              <ArrowRight size={16} className="relative z-10 text-pink-400 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      )}

      {/* Full-size certificate viewer */}
      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          className="animate-fadeIn fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-3 sm:p-8"
          onClick={() => setOpen(null)}
        >
          <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image
              src={current.image}
              alt={`${current.title} certificate`}
              width={1600}
              height={1200}
              sizes="(max-width: 1024px) 96vw, 1024px"
              unoptimized
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl bg-white shadow-2xl"
            />
            <p className="mt-3 text-center text-sm text-white">
              <span className="font-semibold">{current.title}</span> • {current.issuer} • {current.date}
              {current.credentialId ? ` • ID ${current.credentialId}` : ""}
            </p>
            {current.verifyUrl && (
              <p className="mt-1 text-center">
                <a href={current.verifyUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-emerald-400 underline underline-offset-4">
                  Verify this certificate online
                </a>
              </p>
            )}
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute -top-3 -right-1 sm:-right-3 w-10 h-10 rounded-full bg-pink-600 text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-90 transition-transform">
              <X size={20} />
            </button>
            {shown.length > 1 && (
              <>
                <button type="button" onClick={() => setOpen((i) => (i === null ? i : (i - 1 + shown.length) % shown.length))} aria-label="Previous certificate" className="absolute left-1 sm:-left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-pink-600 transition-colors">
                  <ChevronLeft size={22} />
                </button>
                <button type="button" onClick={() => setOpen((i) => (i === null ? i : (i + 1) % shown.length))} aria-label="Next certificate" className="absolute right-1 sm:-right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-pink-600 transition-colors">
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
