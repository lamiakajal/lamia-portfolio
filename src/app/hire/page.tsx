// ==========================================
// Page: Hire me (/hire) - what a recruiter or client needs, in one scan.
// Every claim here comes from data/portfolioData.ts and data/achievements.ts.
// To change the highlighted projects or their proof points, edit WORK below.
// ==========================================

import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Outfit } from "next/font/google";
import { ArrowRight, Award, Briefcase, Check, Clock, Code2, Download, ExternalLink, Globe, Mail, MessageCircle, Send } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { achievements } from "@/data/achievements";
import { contactInfo, getSocial, projectsData } from "@/data/portfolioData";
import { getDemoLogin } from "@/lib/demo-login";

const outfit = Outfit({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  alternates: { canonical: "/hire" },
  title: "Hire Lamia Kajal | Full Stack Developer",
  description:
    "Hire Lamia Kajal, a full-stack developer (Next.js, Node.js, TypeScript, MongoDB). Role fit, project proof, resume and direct contact on one page.",
};

const FACTS = [
  { icon: Briefcase, label: "Role", value: "Full-Stack Developer" },
  { icon: Globe, label: "Work", value: "Remote roles and freelance" },
  { icon: Code2, label: "Core stack", value: "Next.js, Node.js, MongoDB" },
  { icon: Clock, label: "Time zone", value: "GMT+6" },
];

const FIT = [
  { title: "Junior / entry-level full-stack roles", points: ["React and Next.js interfaces", "Express REST APIs", "MongoDB data models"] },
  { title: "Freelance web projects", points: ["E-commerce and booking sites", "Dashboards with sign-in", "Deployment on Vercel"] },
  { title: "Improving an existing site", points: ["Bug fixing", "Speed and SEO work", "Responsive and accessible UI"] },
];

const WORK = [
  { slug: "kova", proof: ["Buyer, seller and admin dashboards", "Separate Express and TypeScript REST API", "Stripe test-mode checkout"] },
  { slug: "pizzahub", proof: ["Next.js client with a separate Express REST API", "Vendors accept or reject order requests", "Stripe test-mode vendor subscriptions"] },
  { slug: "mewazar", proof: ["E-commerce store with Cash on Delivery", "No-code admin panel for products and orders", "Sign-in with NextAuth"] },
  { slug: "codenest-academy", proof: ["Full-stack academy platform", "Built with Next.js 15 and TypeScript", "Data stored in MongoDB Atlas"] },
];

const STACK = [
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML", "CSS"] },
  { group: "Backend and data", items: ["Node.js", "Express.js", "REST APIs", "MongoDB", "Mongoose", "Zod", "Cloudinary"] },
  { group: "Auth and payments", items: ["BetterAuth", "NextAuth", "JWT", "Stripe (test mode)"] },
  { group: "Tools", items: ["Git", "GitHub", "Vercel", "Vitest", "Playwright", "AI-Assisted Coding"] },
];

const primary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-linear-to-r from-pink-600 to-fuchsia-600 px-6 text-sm font-semibold text-white shadow-[0_0_25px_rgba(236,72,153,0.45)] transition-transform duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400";
const secondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-pink-500/50 bg-pink-500/10 px-6 text-sm font-semibold text-strong transition-transform duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400";
const card = "rounded-3xl border border-line bg-card p-5 sm:p-6";

const mail = (subject: string) => `mailto:${contactInfo.email}?subject=${encodeURIComponent(subject)}`;

export default function HirePage() {
  const h2 = `text-2xl sm:text-3xl font-extrabold text-strong mb-5 ${outfit.className}`;
  const certificates = achievements.filter((a) => a.category !== "Design").slice(0, 3);
  const work = WORK.flatMap((w) => {
    const project = projectsData.find((p) => p.slug === w.slug);
    return project ? [{ ...w, project }] : [];
  });

  return (
    <section className="relative w-full pt-6 pb-24">
      <div className="absolute top-24 right-0 w-72 sm:w-96 h-72 sm:h-96 bg-pink-600/10 blur-[130px] pointer-events-none rounded-full" />
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 xs:px-5 sm:px-6 space-y-16">
        <header className="text-center space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /> Open to work
          </p>
          <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold text-strong text-balance ${outfit.className}`}>
            Hire <span className="text-pink-400">Lamia Kajal</span>
          </h1>
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed text-pretty">
            A full-stack developer who builds Next.js and Express apps with sign-in, a database and a clean,
            responsive interface.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3">
            <a href={mail("Job opportunity")} className={primary}>
              <Mail size={16} aria-hidden /> Offer a role
            </a>
            <a href={mail("Freelance project")} className={secondary}>
              <Send size={16} aria-hidden /> Start a project
            </a>
            <a href="/resume.pdf" download className={secondary}>
              <Download size={16} aria-hidden /> Download resume
            </a>
          </div>
        </header>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {FACTS.map((f) => (
            <div key={f.label} className="rounded-2xl border border-line bg-card p-4">
              <dt className="flex items-center gap-2 text-xs text-slate-400">
                <f.icon size={15} className="text-pink-400" aria-hidden /> {f.label}
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-strong">{f.value}</dd>
            </div>
          ))}
        </dl>

        <Reveal direction="up">
          <h2 className={h2}>Where I fit</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {FIT.map((f) => (
              <div key={f.title} className={card}>
                <h3 className={`font-bold text-strong mb-3 ${outfit.className}`}>{f.title}</h3>
                <ul className="space-y-2">
                  {f.points.map((point) => (
                    <li key={point} className="flex gap-2 text-sm text-slate-300">
                      <Check size={15} className="mt-0.5 shrink-0 text-pink-400" aria-hidden /> {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>

        <div>
          <h2 className={h2}>Proof: full-stack projects</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {work.map(({ slug, proof, project }, i) => (
              <Reveal key={slug} direction="up" delay={(i % 2) * 100} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card transition-colors hover:border-pink-500/60">
                  <div className="relative aspect-video overflow-hidden border-b border-line">
                    <Image
                      src={project.imageSmall ?? project.image}
                      alt={`${project.title} screenshot`}
                      fill
                      sizes="(max-width: 767px) 92vw, 480px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <h3 className={`text-lg font-bold text-strong ${outfit.className}`}>{project.title}</h3>
                    <ul className="space-y-1.5">
                      {proof.map((point) => (
                        <li key={point} className="flex gap-2 text-sm text-slate-300">
                          <Check size={15} className="mt-0.5 shrink-0 text-pink-400" aria-hidden /> {point}
                        </li>
                      ))}
                    </ul>
                    {getDemoLogin(slug) && (
                      <p className="self-start rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-500">
                        Demo account available
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm font-semibold text-pink-400">
                      <Link href={`/projects/${slug}`} className="inline-flex min-h-11 items-center gap-1.5 hover:underline">
                        Case study <ArrowRight size={15} aria-hidden />
                      </Link>
                      <a href={project.liveLink} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 hover:underline">
                        Live site <ExternalLink size={14} aria-hidden />
                      </a>
                      <a href={project.githubLink} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 hover:underline">
                        Code <Code2 size={14} aria-hidden />
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal direction="up">
          <h2 className={h2}>Tech stack</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {STACK.map((s) => (
              <div key={s.group} className={card}>
                <h3 className={`text-sm font-bold text-strong mb-3 ${outfit.className}`}>{s.group}</h3>
                <ul className="flex flex-wrap gap-2">
                  {s.items.map((item) => (
                    <li key={item} className="rounded-full border border-line px-3 py-1.5 text-xs text-slate-300">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal direction="up">
          <h2 className={h2}>Training and certificates</h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {certificates.map((c) => (
              <li key={c.slug}>
                <Link href={`/certificates/${c.slug}`} className={`${card} flex h-full gap-3 transition-colors hover:border-pink-500/60`}>
                  <Award size={20} className="shrink-0 text-pink-400" aria-hidden />
                  <span>
                    <span className="block text-sm font-semibold text-strong">{c.title}</span>
                    <span className="block text-xs text-slate-400 mt-1">
                      {c.issuer}, {c.date}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal direction="up">
          <div className="rounded-3xl border border-pink-500/30 bg-card p-6 sm:p-10 text-center">
            <h2 className={`text-2xl sm:text-3xl font-extrabold text-strong ${outfit.className}`}>Let&apos;s talk</h2>
            <p className="mt-2 text-sm text-slate-300">Tell me about the role or the project.</p>
            <div className="mt-6 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
              <Link href="/#contact" className={primary}>
                <Send size={16} aria-hidden /> Send a message
              </Link>
              <a href={mail("Hello from your portfolio")} className={secondary}>
                <Mail size={16} aria-hidden /> Email
              </a>
              <a href={`https://wa.me/${contactInfo.whatsappUsername}`} target="_blank" rel="noreferrer" className={secondary}>
                <MessageCircle size={16} aria-hidden /> WhatsApp
              </a>
            </div>
            <p className="mt-5 flex justify-center gap-6 text-sm font-semibold text-pink-400">
              <a href={getSocial("github")} target="_blank" rel="noreferrer" className="hover:underline">GitHub</a>
              <a href={getSocial("linkedin")} target="_blank" rel="noreferrer" className="hover:underline">LinkedIn</a>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
