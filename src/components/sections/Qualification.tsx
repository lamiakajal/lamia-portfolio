// ==========================================
// Component: Education Section
// Description: Animated education section with four parts (in this order):
//              1+2) Two tabs: "Professional Learning" (shown first) and
//                 "Academic Background" (BBA, HSC, SSC, Primary, Pre-school and the
//                 Co-Curricular & Cultural Education cards). Nothing is removed. The tabs switch
//                 by themselves every few seconds (AUTO_ROTATE_MS); they wait while the mouse is
//                 over them or the keyboard is inside, stop when the visitor picks a tab or
//                 touches them, and there is a Pause / Play button. Both tabs are always in the page.
//              3) Co-curricular & cultural education (Music & Fine Arts)
//              4) Achievements & certificates (first few here, all on /achievements)
//              The centre line draws itself, cards slide in from alternating sides
//              and every animation replays when you scroll back (up & down).
// Theme: dark (default) and light via the CSS tokens in globals.css
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

"use client";

import ViewMore from "@/components/ui/ViewMore";
import React, { useEffect, useRef, useState } from "react";
import { Outfit } from "next/font/google";
import {
  GraduationCap,
  BookOpen,
  Building2,
  CheckCircle2,
  Rocket,
  School,
  Backpack,
  Baby,
  Music,
  Laptop,
  Award,
  Pause,
  Play,
  type LucideIcon,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import AchievementsGrid from "@/components/sections/AchievementsGrid";
import { achievements, HOME_ACHIEVEMENT_LIMIT } from "@/data/achievements";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

/* ==========================================================================
   CONTENT - add or edit entries here (no need to touch the JSX below)
   ========================================================================== */

interface EducationItem {
  icon: LucideIcon;
  title: string;
  institution?: string;
  /** Education level label, e.g. "College", "Primary", "University" */
  level?: string;
  status?: "Ongoing" | "Completed";
  text?: string;
  tags?: string[];
}

// 1) Academic background (newest first)
const academic: EducationItem[] = [
  {
    icon: GraduationCap,
    title: "Bachelor of Business Administration (Honours)",
    institution: "Govt. Shaheed Suhrawardy College",
    level: "University",
    status: "Ongoing",
    text: "Studying Business Administration alongside my development work. It gives me a solid foundation in how businesses run, which helps me understand the business side of every product I build.",
    tags: ["Business Administration", "Honours Programme"],
  },
  {
    icon: BookOpen,
    title: "Higher Secondary Certificate (HSC)",
    institution: "Rokeya Ahsan College",
    level: "College",
    status: "Completed",
  },
  {
    icon: School,
    title: "Secondary School Certificate (SSC) & Junior Level",
    institution: "Bamoil Ideal High School and College",
    level: "High School",
    status: "Completed",
  },
  {
    icon: Backpack,
    title: "Primary Education",
    institution: "Moniza Rahman Girls' High School & College",
    level: "Primary",
    status: "Completed",
  },
  {
    icon: Baby,
    title: "Early Childhood Education",
    institution: "World Sign International School",
    level: "Elementary (Pre-School)",
    status: "Completed",
  },
];

// 2) Professional learning
const professional: EducationItem[] = [
  {
    icon: Laptop,
    title: "AI-Driven Full Stack Web Engineering",
    institution: "Programming Hero",
    level: "Professional Course",
    status: "Completed",
    text: "Completed a full-stack web engineering course covering modern front-end development, back-end APIs, databases, authentication and AI-assisted development.",
    tags: ["Next.js", "Node.js", "MongoDB", "BetterAuth", "AI-Assisted Coding"],
  },
  {
    icon: Rocket,
    title: "Continuous Self-Learning",
    level: "Every week",
    status: "Ongoing",
    text: "I keep learning through documentation, new tools and hands-on projects, because the best way to learn a technology is to build something with it.",
    tags: ["Hands-on Projects", "Documentation", "New Tools"],
  },
];

// 3) Co-curricular & cultural education
const cultural: EducationItem[] = [
  {
    icon: Music,
    title: "Music & Fine Arts",
    institution: "Bulbul Academy of Fine Arts (BAFA)",
    level: "Co-Curricular",
    text: "Creative training in music and fine arts, the creative side that shapes how I think about design, rhythm and detail in everything I build.",
    tags: ["Music", "Fine Arts"],
  },
];

/* ==========================================================================
   HELPERS
   ========================================================================== */

// Heading used above each part of the section
function GroupHeading({
  icon: Icon,
  title,
}: {
  icon: LucideIcon;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-8">
      <span className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 shadow-lg shadow-pink-500/10">
        <Icon size={20} aria-hidden />
      </span>
      <h3
        className={`text-xl sm:text-2xl font-bold text-strong ${outfit.className}`}
      >
        {title}
      </h3>
      <span className="hidden sm:block h-px flex-1 bg-linear-to-r from-pink-500/40 to-transparent" />
    </div>
  );
}

// One education card (used in the timeline and in the grids)
function EduCard({
  item,
  index = 0,
  headingLevel = "h3",
}: {
  item: EducationItem;
  index?: number;
  /** h3 right under the section title, h4 under a group heading (like Co-Curricular) */
  headingLevel?: "h3" | "h4";
}) {
  const Heading = headingLevel;
  const ongoing = item.status === "Ongoing";

  return (
    <div
      className="glow-card loop-bob group relative h-full p-6 rounded-2xl bg-card border border-line overflow-hidden"
      style={
        {
          "--bob-delay": `${(index % 5) * 0.5}s`,
          "--bob-dur": `${6 + (index % 3) * 0.7}s`,
        } as React.CSSProperties
      }
    >
      {/* Soft glow that appears on hover */}
      <span className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-pink-500/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Status pill + level */}
      <div className="relative flex flex-wrap items-center gap-2 mb-3">
        {item.status && (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${
              ongoing
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                : "bg-pink-500/10 border-pink-500/30 text-pink-400"
            }`}
          >
            {ongoing ? (
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            ) : (
              <CheckCircle2 size={12} aria-hidden />
            )}
            {item.status}
          </span>
        )}
        {item.level && (
          <span className="px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-card border border-line text-slate-400">
            {item.level}
          </span>
        )}
      </div>

      <Heading
        className={`relative text-lg sm:text-xl font-bold text-strong mb-1.5 leading-snug ${outfit.className}`}
      >
        {item.title}
      </Heading>

      {item.institution && (
        <p className="relative flex items-start gap-2 text-sm font-medium text-pink-300 mb-3">
          <Building2 size={15} className="shrink-0 mt-0.5" />
          <span>{item.institution}</span>
        </p>
      )}

      {item.text && (
        <p className="relative text-sm text-slate-300 leading-relaxed mb-4">
          {item.text}
        </p>
      )}

      {item.tags && (
        <div className="relative flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full text-xs font-medium bg-pink-500/10 border border-pink-500/25 text-slate-300 transition-colors duration-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   TABS: "Professional Learning" / "Academic Background"
   Standard accessible tabs: real buttons with role="tab", aria-selected, aria-controls,
   arrow keys / Home / End to move, a visible focus ring. BOTH panels are always in the page
   (the hidden one only has the `hidden` attribute), and without JavaScript both are shown.
   ========================================================================== */

type EduTab = "professional" | "academic";
const EDU_TABS: { id: EduTab; label: string; icon: LucideIcon }[] = [
  { id: "professional", label: "Professional Learning", icon: Laptop },
  { id: "academic", label: "Academic Background", icon: GraduationCap },
];

/** The tabs switch by themselves every few seconds. Change the time here (milliseconds). */
const AUTO_ROTATE_MS = 4000;

function EducationTabs({
  professional,
  academic,
}: {
  professional: React.ReactNode;
  academic: React.ReactNode;
}) {
  const [tab, setTab] = useState<EduTab>("professional");
  // auto = the tabs switch by themselves. It stops when the visitor picks a tab or touches the
  // content, and the Pause / Play button turns it on again.
  const [auto, setAuto] = useState(true);
  // held = the mouse is over the content or the keyboard focus is inside: wait
  const [held, setHeld] = useState(false);
  // inView = the tab buttons are on screen (no switching while nobody can see it)
  const [inView, setInView] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const buttons = useRef<Record<EduTab, HTMLButtonElement | null>>({
    professional: null,
    academic: null,
  });

  // Visitors who asked for reduced motion get tabs that do NOT switch by themselves
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setAuto(false), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.5,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The carousel: after AUTO_ROTATE_MS show the other tab
  useEffect(() => {
    if (!auto || held || !inView) return;
    const id = setTimeout(
      () => setTab((t) => (t === "professional" ? "academic" : "professional")),
      AUTO_ROTATE_MS,
    );
    return () => clearTimeout(id);
  }, [auto, held, inView, tab]);

  const select = (id: EduTab, focus = false) => {
    setTab(id);
    setAuto(false); // the visitor chose, so stop switching by itself
    if (focus) buttons.current[id]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = EDU_TABS.findIndex((t) => t.id === tab);
    let next = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % EDU_TABS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = (i - 1 + EDU_TABS.length) % EDU_TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = EDU_TABS.length - 1;
    else return;
    e.preventDefault();
    select(EDU_TABS[next].id, true);
  };

  const panels: Record<EduTab, React.ReactNode> = { professional, academic };

  return (
    <div
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHeld(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHeld(false);
      }}
      onPointerDown={(e) => {
        // a finger on the content: stop switching (there is no "hover" on a phone)
        if (e.pointerType !== "mouse") setAuto(false);
      }}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div ref={barRef} className="flex flex-wrap items-center justify-center gap-3 mb-10">
        <div role="tablist" aria-label="Education" onKeyDown={onKeyDown} className="flex flex-wrap justify-center gap-3">
          {EDU_TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  buttons.current[id] = el;
                }}
                type="button"
                role="tab"
                id={`edu-tab-${id}`}
                aria-selected={active}
                aria-controls={`edu-panel-${id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => select(id)}
                className={`inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-full text-sm font-semibold border transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400 ${
                  active
                    ? "bg-pink-500/15 border-pink-500/60 text-strong shadow-lg shadow-pink-500/10"
                    : "bg-card border-line text-slate-300 hover:text-pink-400 hover:border-pink-500/40"
                }`}
              >
                <Icon size={16} aria-hidden className="text-pink-400" />
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-edu-pause
          onClick={() => setAuto((a) => !a)}
          aria-label={auto ? "Stop switching the tabs automatically" : "Switch the tabs automatically"}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-line bg-card text-slate-300 hover:text-pink-400 hover:border-pink-500/40 transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
        >
          {auto ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </button>
      </div>

      {/* Both panels are always in the page. The shown one opens and the other one closes
          together (see .edu-panel in globals.css), so the page height glides instead of jumping. */}
      {EDU_TABS.map(({ id }) => {
        const shown = tab === id;
        return (
          <div key={id} className={`edu-panel ${shown ? "is-shown" : ""}`} data-edu-panel>
            <div
              role="tabpanel"
              id={`edu-panel-${id}`}
              aria-labelledby={`edu-tab-${id}`}
              {...(!shown ? ({ inert: true } as object) : {})}
              className="edu-panel-inner space-y-8"
            >
              {panels[id]}
            </div>
          </div>
        );
      })}

      {/* Without JavaScript the tabs cannot switch, so both panels are shown */}
      <noscript>
        <style>{`.edu-panel{grid-template-rows:1fr!important;opacity:1!important;visibility:visible!important}[role="tablist"],[data-edu-pause]{display:none!important}`}</style>
      </noscript>
    </div>
  );
}

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

export default function Education({ preview = false }: { preview?: boolean }) {
  // short version on the home page, full version (with an h1) on its own page
  const Title = preview ? "h2" : "h1";
  return (
    <section
      id="education"
      className="relative w-full py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-0 -translate-x-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-pink-600/10 blur-[130px] pointer-events-none rounded-full animate-pulse-glow" />
      <div className="absolute bottom-1/3 right-0 translate-x-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-fuchsia-600/10 blur-[130px] pointer-events-none rounded-full animate-pulse-glow" />

      <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10 space-y-20 sm:space-y-24">
        {/* ------------------------------------------------------------------
            HEADER
        ------------------------------------------------------------------ */}
        <Reveal direction="down">
          <div className="flex flex-col gap-4 items-center text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-xs sm:text-sm font-medium text-pink-300 shadow-lg shadow-pink-500/5 backdrop-blur-md">
              <GraduationCap size={16} />
              <span>Academic Journey</span>
            </div>
            <Title
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-strong leading-tight ${outfit.className}`}
            >
              Education &amp;{" "}
              <span className="animate-gradient-flow bg-linear-to-r from-pink-400 via-pink-200 to-fuchsia-400 bg-clip-text text-transparent">
                Learning
              </span>
            </Title>
            <p className="max-w-xl text-sm sm:text-base text-slate-400">
              Where I studied, what I have completed and how I keep growing as a
              developer.
            </p>
          </div>
        </Reveal>

        {/* ------------------------------------------------------------------
            1 + 2. TABS: PROFESSIONAL LEARNING (default) and ACADEMIC BACKGROUND
        ------------------------------------------------------------------ */}
        <EducationTabs
          professional={
            <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {professional.map((item, i) => (
              <Reveal key={item.title} direction="up" delay={i * 130}>
                <EduCard item={item} index={i + 1} />
              </Reveal>
            ))}
          </div>
            </>
          }
          academic={
            <>
          <Reveal direction="up" threshold={0.03}>
            <div className="relative">
              {/* Line that draws itself from top to bottom */}
              <span className="tl-line absolute left-4.25 lg:left-1/2 lg:-ml-px top-2 bottom-2 w-0.5 rounded-full bg-linear-to-b from-pink-500 via-fuchsia-500 to-transparent" />
              {/* Glowing light that keeps travelling down the line (loop) */}
              <span
                aria-hidden
                className="absolute left-4.25 lg:left-1/2 lg:-ml-px top-2 bottom-2 w-0.5"
              >
                <span className="tl-pulse" />
              </span>

              <div className="space-y-10 lg:space-y-14">
                {academic.map((item, i) => {
                  const Icon = item.icon;
                  const onLeft = i % 2 === 0;
                  return (
                    <Reveal
                      key={item.title}
                      direction={onLeft ? "left" : "right"}
                      delay={i * 100}
                    >
                      <div className="relative grid grid-cols-1 lg:grid-cols-2 lg:gap-x-20">
                        {/* Timeline dot */}
                        <span className="ring-pulse absolute left-0 lg:left-1/2 lg:-translate-x-1/2 top-0 z-10 w-9 h-9 rounded-full bg-chip border-2 border-pink-500/60 flex items-center justify-center text-pink-400 shadow-[0_0_18px_rgba(236,72,153,0.35)]">
                          <Icon size={16} />
                        </span>

                        {/* Card alternates left / right on large screens */}
                        <div
                          className={`pl-12 lg:pl-0 ${
                            onLeft ? "lg:col-start-1" : "lg:col-start-2"
                          }`}
                        >
                          <EduCard item={item} index={i} />
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Co-curricular & cultural education now lives in this tab (it is part of the academic story) */}
          <div className="pt-6">
            <Reveal direction="left">
              <GroupHeading icon={Music} title="Co-Curricular & Cultural Education" />
            </Reveal>
            <div
              className={`grid grid-cols-1 gap-5 sm:gap-6 ${
                cultural.length > 1 ? "md:grid-cols-2" : "max-w-2xl mx-auto"
              }`}
            >
              {cultural.map((item, i) => (
                <Reveal key={item.title} direction="zoom" delay={i * 130}>
                  <EduCard item={item} index={i + 2} headingLevel="h4" />
                </Reveal>
              ))}
            </div>
          </div>
            </>
          }
        />

        {/* ------------------------------------------------------------------
            3. ACHIEVEMENTS & CERTIFICATES (data: src/data/achievements.ts)
        ------------------------------------------------------------------ */}
        <div id="certificates" className="scroll-mt-24">
          <Reveal direction="left">
            <GroupHeading icon={Award} title="Achievements & Certificates" />
          </Reveal>
          <AchievementsGrid
            items={achievements}
            limit={preview ? HOME_ACHIEVEMENT_LIMIT : undefined}
            showFilters={!preview}
            headingLevel={preview ? "h4" : "h3"}
            columns={3}
          />
          {preview && <ViewMore href="/education" label="All education and certificates" />}
        </div>
      </div>

    </section>
  );
}
