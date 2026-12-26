// ==========================================
// Page: Hire me (/hire) - everything a recruiter needs on one screen.
// Uses only facts from data/portfolioData.ts.
// ==========================================

import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Outfit } from "next/font/google";
import { ArrowRight, Download, Mail } from "lucide-react";
import { contactInfo, featuredProjects, getSocial, techStack } from "@/data/portfolioData";

const outfit = Outfit({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  alternates: { canonical: "/hire" },
  title: "Hire Lamia Kajal | Full Stack Developer",
  description:
    "Hire Lamia Kajal, a full-stack developer working with Next.js, Node.js, TypeScript and MongoDB. Projects, skills, resume and contact on one page.",
};

const button =
  "inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-transform duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400";

export default function HirePage() {
  const h2 = `text-xl sm:text-2xl font-bold text-strong mb-4 ${outfit.className}`;
  return (
    <section className="w-full pt-6 pb-24">
      <div className="w-full max-w-4xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10 space-y-12">
        <header className="text-center space-y-4">
          <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold text-strong text-balance ${outfit.className}`}>
            Hire <span className="text-pink-400">Lamia Kajal</span>
          </h1>
          <p className="max-w-2xl mx-auto text-base text-slate-300 leading-relaxed text-pretty">
            Full-stack developer who ships Next.js and Express apps with authentication and a database. Open to
            remote roles and freelance work worldwide.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a href="/resume.pdf" download className={`${button} bg-linear-to-r from-pink-600 to-fuchsia-600 text-white`}>
              <Download size={16} aria-hidden /> Download resume
            </a>
            <a href={`mailto:${contactInfo.email}`} className={`${button} border border-pink-500/50 bg-pink-500/10 text-strong`}>
              <Mail size={16} aria-hidden /> Email me
            </a>
          </div>
          <p className="flex flex-wrap justify-center gap-5 text-sm">
            {["github", "linkedin"].map((key) => (
              <a key={key} href={getSocial(key)} target="_blank" rel="noreferrer" className="text-pink-400 hover:underline">
                {key === "github" ? "GitHub" : "LinkedIn"}
              </a>
            ))}
          </p>
        </header>

        <div>
          <h2 className={h2}>Selected work</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {featuredProjects.slice(0, 3).map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="group flex h-full flex-col gap-3 rounded-3xl border border-line bg-card p-5 transition-colors hover:border-pink-500/60"
                >
                  <h3 className={`font-bold text-strong ${outfit.className}`}>{p.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed line-clamp-4">{p.shortDescription}</p>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-pink-400">
                    View project <ArrowRight size={15} aria-hidden className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={h2}>Tech I work with</h2>
          <ul className="flex flex-wrap gap-2">
            {techStack.map((t) => (
              <li key={t} className="rounded-full border border-line bg-card px-3 py-1.5 text-sm text-slate-300">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
