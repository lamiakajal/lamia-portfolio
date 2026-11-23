// ==========================================
// Component: Proof / "Quality & Activity"
// Description: Shows proof of work on the home page:
//              1) Lighthouse scores (only when real numbers are filled in
//                 portfolioData.ts -> `lighthouseReport`; hidden while it is null)
//              2) The GitHub contribution graph (a picture from ghchart.rshah.org;
//                 if the picture cannot load, that card hides itself).
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

"use client";

import React, { useState } from "react";
import { Outfit } from "next/font/google";
import { Activity, ExternalLink, Gauge } from "lucide-react";
import { SiGithub } from "react-icons/si";
import Reveal from "@/components/ui/Reveal";
import { getSocial, lighthouseReport } from "@/data/portfolioData";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const GITHUB_USER = "lamiakajal";

// Same colours Google Lighthouse uses
function scoreColor(score: number) {
  if (score >= 90) return "#0cce6b";
  if (score >= 50) return "#ffa400";
  return "#ff4e42";
}

function ScoreRing({ label, score }: { label: string; score: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const color = scoreColor(score);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90" aria-hidden>
          <circle cx="40" cy="40" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-slate-500/30" />
          <circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - score / 100)}
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center text-xl font-bold"
          style={{ color }}
        >
          {score}
        </span>
      </div>
      <span className="text-xs sm:text-sm font-medium text-slate-300 text-center">
        {label}
      </span>
    </div>
  );
}

export default function Proof() {
  const [chartFailed, setChartFailed] = useState(false);
  const report = lighthouseReport;
  const githubHref = getSocial("github");

  // Nothing to show at all
  if (!report && chartFailed) return null;

  return (
    <section
      id="proof"
      className="relative w-full py-16 sm:py-20 overflow-hidden"
      aria-labelledby="proof-title"
    >
      <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="down">
          <div className="flex flex-col gap-4 items-center text-center mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-xs sm:text-sm font-medium text-pink-300 shadow-lg shadow-pink-500/5 backdrop-blur-md">
              <Activity size={16} />
              <span>Proof of Work</span>
            </div>
            <h2
              id="proof-title"
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-strong leading-tight ${outfit.className}`}
            >
              Quality &amp;{" "}
              <span className="animate-gradient-flow bg-linear-to-r from-pink-400 via-pink-200 to-fuchsia-400 bg-clip-text text-transparent">
                Activity
              </span>
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {report && (
            <Reveal direction="left">
              <div className="h-full p-6 rounded-2xl bg-card border border-line">
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-pink-400 mb-6">
                  <Gauge size={16} /> Lighthouse scores
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <ScoreRing label="Performance" score={report.performance} />
                  <ScoreRing label="Accessibility" score={report.accessibility} />
                  <ScoreRing label="Best Practices" score={report.bestPractices} />
                  <ScoreRing label="SEO" score={report.seo} />
                </div>
                <p className="mt-5 text-xs text-slate-400 text-center">
                  Measured with Google PageSpeed Insights ({report.device},{" "}
                  {report.checkedOn}).
                  {report.reportUrl && (
                    <>
                      {" "}
                      <a
                        href={report.reportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-pink-400"
                      >
                        View report
                      </a>
                    </>
                  )}
                </p>
              </div>
            </Reveal>
          )}

          {!chartFailed && (
            <Reveal direction="right" className={report ? "" : "lg:col-span-2"}>
              <div className="h-full p-6 rounded-2xl bg-card border border-line">
                <h3 className="flex items-center justify-between gap-3 text-sm font-semibold uppercase tracking-widest text-pink-400 mb-6">
                  <span className="flex items-center gap-2">
                    <SiGithub size={16} /> GitHub contributions
                  </span>
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs normal-case tracking-normal text-slate-300 hover:text-pink-400"
                  >
                    @{GITHUB_USER} <ExternalLink size={12} />
                  </a>
                </h3>
                {/* White panel so the chart is readable in light and dark mode */}
                <div className="rounded-xl bg-white p-3 overflow-x-auto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://ghchart.rshah.org/ec4899/${GITHUB_USER}`}
                    alt={`GitHub contribution graph of ${GITHUB_USER} for the last year`}
                    width={720}
                    height={112}
                    loading="lazy"
                    className="min-w-[640px] w-full h-auto"
                    onError={() => setChartFailed(true)}
                  />
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
