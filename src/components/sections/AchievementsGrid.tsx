// ==========================================
// Component: AchievementsGrid
// Cards for achievements / certificates. Every card is a real link to its own page:
// /certificates/<slug> (the whole card is clickable, the title is the link text for
// keyboard and screen-reader users). Used on the home page (first few + "View all")
// and on the /achievements page (all, with category filters).
// Data: src/data/achievements.ts
// ==========================================

"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Outfit } from "next/font/google";
import { ArrowRight, Building2, ShieldCheck } from "lucide-react";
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
  /** Heading level of each card title: h4 under a group heading on the home page, h2 on /achievements */
  headingLevel?: "h2" | "h3" | "h4";
  /** Columns on large screens: 4 (the /achievements page) or 3 (the home page preview) */
  columns?: 3 | 4;
}

export default function AchievementsGrid({
  items,
  limit,
  showFilters = false,
  viewAllHref,
  headingLevel = "h3",
  columns = 4,
}: AchievementsGridProps) {
  const Heading = headingLevel;
  const [category, setCategory] = useState<AchievementCategory | "All">("All");

  const categories = Array.from(new Set(items.map((i) => i.category)));
  const filtered = category === "All" ? items : items.filter((i) => i.category === category);
  const shown = limit ? filtered.slice(0, limit) : filtered;
  const hasMore = Boolean(limit) && filtered.length > shown.length;

  const pill = (active: boolean) =>
    `min-h-11 px-5 py-2 rounded-full text-sm font-semibold border transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400 ${
      active
        ? "bg-pink-500/15 border-pink-500/60 text-strong"
        : "bg-card border-line text-slate-300 hover:text-pink-400 hover:border-pink-500/40"
    }`;

  return (
    <>
      {showFilters && categories.length > 1 && (
        <div className="flex flex-wrap justify-center gap-3 mb-10" role="group" aria-label="Filter achievements by category">
          <button type="button" aria-pressed={category === "All"} onClick={() => setCategory("All")} className={pill(category === "All")}>
            All ({items.length})
          </button>
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={pill(category === c)}>
              {c} ({items.filter((i) => i.category === c).length})
            </button>
          ))}
        </div>
      )}

      <ul
        key={category}
        className={`grid grid-cols-1 gap-5 sm:gap-6 ${
          columns === 3 ? "sm:grid-cols-3" : "xs:grid-cols-2 lg:grid-cols-4"
        }`}
      >
        {shown.map((cert, i) => (
          <li key={cert.slug}>
            <Reveal direction="up" delay={(i % 4) * 110} className="h-full">
              <div
                className="glow-card loop-bob group relative h-full flex flex-col rounded-2xl bg-card border border-line overflow-hidden focus-within:ring-2 focus-within:ring-pink-400"
                style={{ "--bob-delay": `${i * 0.5}s`, "--bob-dur": "7s" } as React.CSSProperties}
              >
                <div className="relative block aspect-4/3 w-full overflow-hidden bg-white">
                  {/* The title below is the link, so the picture itself is decorative */}
                  <Image
                    src={cert.imageSmall}
                    alt={`${cert.title} certificate, ${cert.issuer}, awarded to Lamia Kajal`}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 22vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {cert.featured && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-linear-to-r from-pink-600 to-fuchsia-500 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg">
                      Core skill
                    </span>
                  )}
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 text-[10px] font-semibold uppercase tracking-widest text-white">
                    {cert.category}
                  </span>
                </div>

                <div className="flex flex-col flex-1 p-4">
                  <Heading className={`text-sm sm:text-base font-bold text-strong leading-snug mb-2 ${outfit.className}`}>
                    {/* "Stretched link": the whole card is clickable, only this link is announced */}
                    <Link
                      href={`/certificates/${cert.slug}`}
                      className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                    >
                      {cert.title}
                      <span className="sr-only"> (certificate details)</span>
                    </Link>
                  </Heading>
                  <p className="mt-auto flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5 font-medium text-pink-300">
                      <Building2 size={13} className="shrink-0" aria-hidden />
                      {cert.issuer}
                    </span>
                    <span>{cert.date}</span>
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-pink-400" aria-hidden>
                    View details
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </p>
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 mt-3 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-emerald-500 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500"
                    >
                      <ShieldCheck size={14} aria-hidden /> Verify certificate
                      <span className="sr-only"> for {cert.title} (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>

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
    </>
  );
}
