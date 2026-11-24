// ==========================================
// Component: Proof  (the "github-activity.tsx" terminal card on the home page)
// Description: A full-width DARK band (also in light mode, so the colours stand out) with the
//              GitHub contribution graph and the snake. Real data is read on the server
//              (src/lib/githubContributions.ts). If GitHub data cannot be loaded, nothing is shown.
//              The card itself (graph, snake, controls) is src/components/ui/ContributionSnake.tsx.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import Reveal from "@/components/ui/Reveal";
import ContributionSnake from "@/components/ui/ContributionSnake";
import { getSocial } from "@/data/portfolioData";
import { getContributions } from "@/lib/githubContributions";

const GITHUB_USER = "lamiakajal";

export default async function Proof() {
  const contributions = await getContributions(GITHUB_USER);
  if (!contributions) return null;

  const { days, total } = contributions;

  return (
    <section
      id="proof"
      aria-labelledby="proof-title"
      className="force-dark relative w-full bg-[#05010a] py-12 sm:py-16 overflow-hidden"
    >
      {/* soft glows, same style as the dark mode of the rest of the site */}
      <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3 w-72 sm:w-[28rem] h-72 sm:h-[28rem] bg-pink-600/20 blur-[130px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 left-0 -translate-x-1/3 translate-y-1/3 w-72 sm:w-[28rem] h-72 sm:h-[28rem] bg-fuchsia-600/15 blur-[130px] pointer-events-none rounded-full" />

      <h2 id="proof-title" className="sr-only">
        GitHub activity
      </h2>

      <div className="w-full max-w-4xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="up">
          <ContributionSnake
            firstDate={days[0].date}
            counts={days.map((d) => d.count)}
            levels={days.map((d) => d.level).join("")}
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
