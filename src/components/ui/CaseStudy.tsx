// ==========================================
// Component: CaseStudy
// Description: The "Case Study" block on a project page (/projects/[slug]).
//              Shows only the parts that exist in the project's `caseStudy` data
//              (role, duration, problem, solution, architecture diagram, demo login,
//              screenshots and demo video). Edit the content in src/data/portfolioData.ts.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import Image from "next/image";
import { Outfit } from "next/font/google";
import {
  ArrowLeftRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  KeyRound,
  Network,
  Play,
  Puzzle,
  User,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import type { CaseStudy as CaseStudyData } from "@/data/portfolioData";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const iconBox =
  "w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0";

export default function CaseStudy({ data }: { data: CaseStudyData }) {
  const facts: { icon: React.ReactNode; label: string; value: string }[] = [];
  if (data.role)
    facts.push({ icon: <User size={18} />, label: "My role", value: data.role });
  if (data.duration)
    facts.push({ icon: <Clock size={18} />, label: "Time taken", value: data.duration });

  const flow = data.architecture?.flow ?? [];
  const services = data.architecture?.services ?? [];

  return (
    <section aria-labelledby="case-study-title">
      <Reveal direction="left">
        <h2
          id="case-study-title"
          className={`flex items-center gap-3 text-xl sm:text-2xl font-bold text-strong mb-5 ${outfit.className}`}
        >
          <span className={iconBox}>
            <BookOpenCheck size={20} />
          </span>
          Case Study
        </h2>
      </Reveal>

      <div className="space-y-5">
        {facts.length > 0 && (
          <Reveal direction="left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {facts.map((f) => (
                <div
                  key={f.label}
                  className="flex items-center gap-4 p-5 rounded-2xl bg-card border border-line"
                >
                  <span className={iconBox}>{f.icon}</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-pink-400">
                      {f.label}
                    </p>
                    <p className="text-sm sm:text-base text-strong font-medium">
                      {f.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        )}

        {(data.problem || data.solution) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.problem && (
              <Reveal direction="left">
                <div className="h-full p-5 rounded-2xl bg-card border border-line">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-pink-400 mb-2">
                    <Puzzle size={15} /> The problem
                  </p>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    {data.problem}
                  </p>
                </div>
              </Reveal>
            )}
            {data.solution && (
              <Reveal direction="right">
                <div className="h-full p-5 rounded-2xl bg-card border border-line">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-pink-400 mb-2">
                    <CheckCircle2 size={15} /> My solution
                  </p>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    {data.solution}
                  </p>
                </div>
              </Reveal>
            )}
          </div>
        )}

        {flow.length > 1 && (
          <Reveal direction="left">
            <div className="p-5 rounded-2xl bg-card border border-line">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-pink-400 mb-4">
                <Network size={15} /> Architecture
              </p>
              <ol className="flex flex-col md:flex-row md:items-stretch gap-2">
                {flow.map((node, i) => (
                  <React.Fragment key={node}>
                    <li className="flex-1 flex items-center justify-center text-center rounded-xl border border-pink-500/30 bg-pink-500/10 px-3 py-3 text-sm font-semibold text-strong">
                      {node}
                    </li>
                    {i < flow.length - 1 && (
                      <li
                        aria-hidden
                        className="flex items-center justify-center text-pink-400"
                      >
                        <ArrowLeftRight
                          size={18}
                          className="rotate-90 md:rotate-0"
                        />
                      </li>
                    )}
                  </React.Fragment>
                ))}
              </ol>
              {services.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-400">Also connected:</span>
                  {services.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-full text-xs font-medium border border-line bg-card text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        )}

        {data.demoLogin && (
          <Reveal direction="left">
            <div className="p-5 rounded-2xl border border-pink-500/30 bg-pink-500/10">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-pink-400 mb-3">
                <KeyRound size={15} /> Try it yourself: {data.demoLogin.label}
              </p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-slate-400">Email</dt>
                <dd className="font-mono text-strong break-all">
                  {data.demoLogin.email}
                </dd>
                <dt className="text-slate-400">Password</dt>
                <dd className="font-mono text-strong break-all">
                  {data.demoLogin.password}
                </dd>
              </dl>
              {data.demoLogin.note && (
                <p className="mt-3 text-xs text-slate-400">{data.demoLogin.note}</p>
              )}
            </div>
          </Reveal>
        )}

        {data.gallery && data.gallery.length > 0 && (
          <Reveal direction="up">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.gallery.map((img) => (
                <Image
                  key={img.src}
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 380px"
                  className="w-full h-auto rounded-2xl border border-line"
                />
              ))}
            </div>
          </Reveal>
        )}

        {data.videoUrl && (
          <Reveal direction="up">
            <a
              href={data.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full border border-pink-500/50 bg-pink-500/10 text-strong font-semibold text-sm hover:bg-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <Play size={16} className="text-pink-400" />
              Watch the demo video
            </a>
          </Reveal>
        )}
      </div>
    </section>
  );
}
