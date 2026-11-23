// ==========================================
// Component: Proof / "Quality & Activity"
// Description: Proof of work on the home page.
//              1) Lighthouse scores: from portfolioData.ts -> `lighthouseReports`
//                 (an empty list hides this card).
//              2) GitHub contribution graph with an animated snake that loops forever and
//                 "eats" the squares (each activity level has its own colour). It sits in a
//                 full-width DARK band (also in light mode) so the colours stand out.
//                 It is drawn as an SVG, so it scales to any screen width (on small phones it
//                 scrolls sideways instead of getting tiny).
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

// Graph size (SVG units, the picture scales to the screen) and speed
const CELL = 20;
const GAP = 5;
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
  { color: "#ec4899", size: 23 },
  { color: "#d946ef", size: 21 },
  { color: "#a855f7", size: 19 },
  { color: "#8b5cf6", size: 17 },
  { color: "#6366f1", size: 15 },
  { color: "#38bdf8", size: 13 },
];
// Each body piece follows the one in front of it by this many squares
const SNAKE_GAP = 1.1;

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
    const gapSeconds = step * SNAKE_GAP; // distance between two snake pieces, in seconds
    const lead = (SNAKE.length - 1) * SNAKE_GAP; // how many squares the head is ahead of the tail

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
      <div className="force-dark relative w-full bg-[#05010a] py-12 sm:py-16 overflow-hidden">
        {/* soft glows, same style as the rest of the site's dark mode */}
        <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3 w-72 sm:w-[28rem] h-72 sm:h-[28rem] bg-pink-600/20 blur-[130px] pointer-events-none rounded-full" />
        <div className="absolute bottom-0 left-0 -translate-x-1/3 translate-y-1/3 w-72 sm:w-[28rem] h-72 sm:h-[28rem] bg-fuchsia-600/15 blur-[130px] pointer-events-none rounded-full" />

        <div className="w-full max-w-[1400px] mx-auto px-4 xs:px-5 sm:px-8 relative z-10">
          <Reveal direction="up">
            <h3 className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold uppercase tracking-widest text-emerald-400 mb-6">
              <span className="flex items-center gap-2">
                <SiGithub size={18} /> GitHub contributions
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

            {/* On small phones the graph keeps a readable size and scrolls sideways */}
            <div className="overflow-x-auto pb-3">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-label={`GitHub contribution graph: ${total} contributions in the last year`}
                className="block w-full h-auto min-w-[760px]"
                style={{ "--loop": `${LOOP_SECONDS}s` } as React.CSSProperties}
              >
                <defs>
                  <path id="snake-path" d={path} fill="none" />
                </defs>

                {cells.map((day, i) => {
                  if (!day) return null;
                  const col = Math.floor(i / 7);
                  const row = i % 7;
                  const order = col * 7 + (col % 2 === 0 ? row : 6 - row);
                  return (
                    <rect
                      key={day.date}
                      x={col * PITCH}
                      y={row * PITCH}
                      width={CELL}
                      height={CELL}
                      rx={4}
                      fill={LEVEL_COLORS[day.level]}
                      className="snake-cell"
                      style={{
                        animationDelay: `${((order - lead) * step).toFixed(2)}s`,
                      }}
                    >
                      <title>{`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}</title>
                    </rect>
                  );
                })}

                {/* The snake: drawn tail first so the head is on top */}
                <g className="snake-svg" aria-hidden>
                  {[...SNAKE].reverse().map((seg, r) => {
                    const k = SNAKE.length - 1 - r; // 0 = head
                    return (
                      <rect
                        key={k}
                        x={-seg.size / 2}
                        y={-seg.size / 2}
                        width={seg.size}
                        height={seg.size}
                        rx={6}
                        fill={seg.color}
                      >
                        <animateMotion
                          dur={`${LOOP_SECONDS}s`}
                          begin={`${(-(SNAKE.length - 1 - k) * gapSeconds).toFixed(2)}s`}
                          repeatCount="indefinite"
                        >
                          <mpath href="#snake-path" />
                        </animateMotion>
                      </rect>
                    );
                  })}
                </g>
              </svg>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-400">
              <span>
                <strong className="text-strong">{total}</strong> contributions in the
                last year
              </span>
              <span className="inline-flex items-center gap-1.5" aria-hidden>
                Less
                {LEVEL_COLORS.map((color) => (
                  <span
                    key={color}
                    className="inline-block w-3.5 h-3.5 rounded-[3px]"
                    style={{ background: color }}
                  />
                ))}
                More
              </span>
            </div>
          </Reveal>
        </div>
      </div>
    );
  }

  return (
    <section
      id="proof"
      className="relative w-full pt-16 sm:pt-20 overflow-hidden"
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

        {lighthouseReports.length > 0 && (
          <Reveal direction="left">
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
      </div>

      {/* Full-width dark band (edge to edge) */}
      {graph && <div className={lighthouseReports.length > 0 ? "mt-14 sm:mt-16" : ""}>{graph}</div>}
    </section>
  );
}
