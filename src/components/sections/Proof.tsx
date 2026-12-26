// ==========================================
// Component: Proof  (the "GitHub Activity" section on the home page)
// Description: A full-width DARK section (also in light mode, so the colours stand out) with a
//              heading and the terminal card: the real GitHub contribution graph and the snake.
//              Real data is read on the server (src/lib/githubContributions.ts). If GitHub data
//              cannot be loaded, nothing is shown.
//              The card itself (graph, snake, controls) is src/components/ui/ContributionSnake.tsx.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import { Outfit } from "next/font/google";
import { Activity } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import ContributionSnake from "@/components/ui/ContributionSnake";
import { getSocial } from "@/data/portfolioData";
import { getContributions } from "@/lib/githubContributions";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const GITHUB_USER = "lamiakajal";

/**
 * COLOURS OF THE SQUARES. Edit these 4 numbers.
 * Each number is the smallest number of contributions in ONE day that gets that colour:
 *   1 or more  = blue,   4 or more = green,   10 or more = yellow,   20 or more = pink.
 * A day with 0 contributions stays grey.
 * (A "contribution" is what GitHub counts: commits, pull requests, issues and reviews.)
 */
const LEVEL_MIN = [1, 4, 10, 20];

function levelOf(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count >= LEVEL_MIN[3]) return 4;
  if (count >= LEVEL_MIN[2]) return 3;
  if (count >= LEVEL_MIN[1]) return 2;
  if (count >= LEVEL_MIN[0]) return 1;
  return 0;
}

export default async function Proof() {
  const contributions = await getContributions(GITHUB_USER);
  if (!contributions) return null;

  const { days, total } = contributions;

  return (
    <section
      id="proof"
      aria-labelledby="proof-title"
      className="force-dark relative w-full bg-[#05010a] py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      {/* soft glows, same style as the dark mode of the rest of the site */}
      <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3 w-72 sm:w-[28rem] h-72 sm:h-[28rem] soft-glow soft-glow-pink scale-150 pointer-events-none rounded-full" />
      <div className="absolute bottom-0 left-0 -translate-x-1/3 translate-y-1/3 w-72 sm:w-[28rem] h-72 sm:h-[28rem] soft-glow soft-glow-fuchsia scale-150 pointer-events-none rounded-full" />

      <div className="w-full max-w-4xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="down">
          <div className="flex flex-col gap-4 items-center text-center mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-xs sm:text-sm font-medium text-pink-300 shadow-lg shadow-pink-500/5 backdrop-blur-md">
              <Activity size={16} aria-hidden />
              <span>GitHub Activity</span>
            </div>
            <h2
              id="proof-title"
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-strong leading-tight text-balance ${outfit.className}`}
            >
              My Code,{" "}
              <span className="animate-gradient-flow bg-linear-to-r from-pink-400 via-pink-200 to-fuchsia-400 bg-clip-text text-transparent">
                Day by Day
              </span>
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed text-pretty">
              My real GitHub contributions from the last year. Switch to Play mode and catch the
              colourful squares with the snake yourself.
            </p>
          </div>
        </Reveal>

        <Reveal direction="up">
          <ContributionSnake
            firstDate={days[0].date}
            counts={days.map((d) => d.count)}
            levels={days.map((d) => levelOf(d.count)).join("")}
            levelMin={LEVEL_MIN}
            total={total}
            activeDays={days.filter((d) => d.count > 0).length}
            user={GITHUB_USER}
            githubHref={getSocial("github")}
          />
        </Reveal>
      </div>
    </section>
  );
}
