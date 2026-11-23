// ==========================================
// Component: Proof / "Quality & Activity"
// Description: Proof of work on the home page.
//              1) Lighthouse scores: from portfolioData.ts -> `lighthouseReports`
//                 (an empty list hides this card).
//              2) GitHub contribution graph with an animated snake that loops forever and
//                 "eats" the squares (each activity level has its own colour).
//                 Data is read on the server (src/lib/githubContributions.ts); if it cannot be
//                 loaded, the graph card is simply hidden.
//              The snake's CSS lives in src/app/globals.css (search "snake").
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import { Outfit } from "next/font/google";
import { Activity, ExternalLink, Gauge } from "lucide-react";
import { SiGithub } from "react-icons/si";
import Reveal from "@/components/ui/Reveal";
import { getSocial, lighthouseReports } from "@/data/portfolioData";
import { getContributions } from "@/lib/githubContributions";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const GITHUB_USER = "lamiakajal";

// Graph size (px) and speed
const CELL = 12;
const GAP = 3;
const PITCH = CELL + GAP;
const LOOP_SECONDS = 50; // how long the snake needs for one full trip

// Colour of each activity level (0 = no activity ... 4 = very active)
const LEVEL_COLORS = [
  "rgba(148, 163, 184, 0.22)",
  "#38bdf8", // sky
  "#4ade80", // green
  "#facc15", // yellow
  "#f472b6", // pink
];

// Snake: head first, then the body (colour, size in px)
const SNAKE = [
  { color: "#ec4899", size: 14 },
  { color: "#d946ef", size: 12 },
  { color: "#a855f7", size: 11 },
  { color: "#8b5cf6", size: 10 },
  { color: "#6366f1", size: 9 },
  { color: "#38bdf8", size: 8 },
];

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
    <div
      className="flex flex-col items-center gap-2 rounded-2xl py-4 px-2"
      style={{ background: `color-mix(in srgb, ${color} 12%, transparent)` }}
    >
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

export default async function Proof() {
  const contributions = await getContributions(GITHUB_USER);
  const githubHref = getSocial("github");

  if (lighthouseReports.length === 0 && !contributions) return null;

  // ----- Build the graph (weeks = columns, days = rows, Sunday on top) -----
  let graph: React.ReactNode = null;
  if (contributions) {
    const { days, total } = contributions;
    const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const cells = [...Array<null>(firstDow).fill(null), ...days];
    const cols = Math.ceil(cells.length / 7);
    const step = LOOP_SECONDS / (cols * 7); // seconds the snake needs per square

    // The snake goes down column 1, up column 2, down column 3 ... through the square centres
    const mid = CELL / 2;
    const yTop = mid;
    const yBottom = mid + 6 * PITCH;
    let path = `M${mid} ${yTop}`;
    for (let c = 0; c < cols; c++) {
      const x = mid + c * PITCH;
      const down = c % 2 === 0;
      path += ` L${x} ${down ? yBottom : yTop}`;
      if (c < cols - 1) path += ` L${x + PITCH} ${down ? yBottom : yTop}`;
    }

    const width = cols * PITCH - GAP;
    const height = 7 * PITCH - GAP;

    graph = (
      <Reveal direction="right" className="lg:col-span-2">
        <div className="h-full p-6 rounded-2xl bg-card border border-emerald-400/30">
          <h3 className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold uppercase tracking-widest text-emerald-400 mb-6">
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

          <div className="overflow-x-auto pb-2">
            <div
              role="img"
              aria-label={`GitHub contribution graph: ${total} contributions in the last year`}
              className="relative mx-auto"
              style={
                {
                  width,
                  height,
                  "--loop": `${LOOP_SECONDS}s`,
                  "--step": `${step.toFixed(4)}s`,
                  "--snake-path": `path("${path}")`,
                } as React.CSSProperties
              }
            >
              <div
                aria-hidden
                className="grid"
                style={{
                  gridTemplateRows: `repeat(7, ${CELL}px)`,
                  gridAutoFlow: "column",
                  gridAutoColumns: `${CELL}px`,
                  gap: GAP,
                }}
              >
                {cells.map((day, i) => {
                  if (!day) return <span key={`pad-${i}`} />;
                  const col = Math.floor(i / 7);
                  const row = i % 7;
                  const order = col * 7 + (col % 2 === 0 ? row : 6 - row);
                  return (
                    <span
                      key={day.date}
                      title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                      className="snake-cell rounded-[3px]"
                      style={{
                        background: LEVEL_COLORS[day.level],
                        animationDelay: `${(order * step).toFixed(2)}s`,
                      }}
                    />
                  );
                })}
              </div>

              {/* The snake: the head first, then the body following it */}
              {SNAKE.map((seg, k) => (
                <span
                  key={k}
                  aria-hidden
                  className="snake-seg"
                  style={
                    {
                      width: seg.size,
                      height: seg.size,
                      background: seg.color,
                      "--k": k,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>
              <strong className="text-strong">{total}</strong> contributions in the last
              year
            </span>
            <span className="inline-flex items-center gap-1.5" aria-hidden>
              Less
              {LEVEL_COLORS.map((color) => (
                <span
                  key={color}
                  className="inline-block w-3 h-3 rounded-[3px]"
                  style={{ background: color }}
                />
              ))}
              More
            </span>
          </div>
        </div>
      </Reveal>
    );
  }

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
          {lighthouseReports.length > 0 && (
            <Reveal direction="left" className="lg:col-span-2">
              <div className="p-6 rounded-2xl bg-card border border-sky-400/30">
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-sky-400 mb-6">
                  <Gauge size={16} /> Lighthouse scores
                </h3>
                <div className="space-y-6">
                  {lighthouseReports.map((report) => (
                    <div key={report.device}>
                      <p className="mb-3 text-sm font-semibold text-strong">
                        {report.device}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <ScoreRing label="Performance" score={report.performance} />
                        <ScoreRing label="Accessibility" score={report.accessibility} />
                        <ScoreRing label="Best Practices" score={report.bestPractices} />
                        <ScoreRing label="SEO" score={report.seo} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-xs text-slate-400 text-center">
                  Measured with Google PageSpeed Insights on{" "}
                  {lighthouseReports[0].checkedOn}.
                </p>
              </div>
            </Reveal>
          )}

          {graph}
        </div>
      </div>
    </section>
  );
}
