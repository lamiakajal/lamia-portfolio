// ==========================================
// Page: Certificate detail  (/certificates/<slug>)
// One page per certificate, all built from the same template. The data is in
// src/data/achievements.ts. Optional parts (skills, takeaways, project examples,
// credential ID, verification link) appear only when they are filled in there.
// Nothing is guessed or invented.
// ==========================================

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  ExternalLink,
  Lightbulb,
  ListChecks,
  Rocket,
  ShieldCheck,
  Tag,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { achievements } from "@/data/achievements";
import { projectsData } from "@/data/portfolioData";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return achievements.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cert = achievements.find((a) => a.slug === slug);
  if (!cert) return { title: "Certificate not found" };
  const title = `${cert.title} | Certificate | Lamia Kajal`;
  const description = `${cert.title}, issued by ${cert.issuer} (${cert.date}). Certificate details of Lamia Kajal, Full Stack Developer.`;
  return {
    title,
    description,
    alternates: { canonical: `/certificates/${cert.slug}` },
    openGraph: {
      title,
      description,
      url: `/certificates/${cert.slug}`,
      type: "article",
      images: [{ url: cert.image, alt: `${cert.title} certificate issued by ${cert.issuer}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [cert.image] },
  };
}

const card = "p-5 sm:p-6 rounded-2xl bg-card border border-line";
const h2 = `flex items-center gap-3 text-xl font-bold text-strong mb-4 ${outfit.className}`;
const iconBox =
  "w-9 h-9 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0";

export default async function CertificatePage({ params }: PageProps) {
  const { slug } = await params;
  const index = achievements.findIndex((a) => a.slug === slug);
  if (index === -1) notFound();
  const cert = achievements[index];

  const alt = `${cert.title} certificate, issued by ${cert.issuer} on ${cert.date}`;

  return (
    <article className="relative w-full pt-6 pb-20 sm:pb-28 overflow-hidden">
      <div className="w-full max-w-5xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="right">
          <Link
            href="/education#certificates"
            className="group inline-flex items-center gap-2 min-h-11 text-sm font-medium text-slate-300 hover:text-pink-400 transition-colors mb-6 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
          >
            <ArrowLeft size={16} aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1" />
            Back to certificates
          </Link>
        </Reveal>

        <header className="mb-8">
          <p className="mb-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/30 text-xs font-semibold uppercase tracking-widest text-pink-300">
            <Tag size={13} aria-hidden /> {cert.category}
          </p>
          <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-strong leading-tight ${outfit.className}`}>
            {cert.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm sm:text-base text-slate-300">
            <span className="inline-flex items-center gap-2">
              <Building2 size={16} aria-hidden className="text-pink-400" />
              <span>
                <span className="sr-only">Issuer: </span>
                {cert.issuer}
              </span>
            </span>
            <span className="inline-flex items-center gap-2">
              <CalendarDays size={16} aria-hidden className="text-pink-400" />
              <span>
                <span className="sr-only">Date: </span>
                {cert.date}
              </span>
            </span>
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-start">
          {/* Certificate picture */}
          <div className="lg:col-span-3">
            <Reveal direction="up">
              <a
                href={cert.image}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl overflow-hidden border border-line bg-white shadow-xl shadow-pink-500/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
              >
                <Image
                  src={cert.image}
                  alt={alt}
                  width={1600}
                  height={1200}
                  priority
                  sizes="(max-width: 1024px) 92vw, 640px"
                  className="w-full h-auto"
                />
                <span className="sr-only"> (opens the full-size picture in a new tab)</span>
              </a>
              <p className="mt-3 text-xs text-slate-400">Click the certificate to open it full size.</p>
            </Reveal>
          </div>

          {/* Details */}
          <div className="lg:col-span-2 space-y-5">
            {(cert.verifyUrl || cert.credentialId) && (
              <Reveal direction="left">
                <section className={card} aria-labelledby="verify-title">
                  <h2 id="verify-title" className={h2}>
                    <span className={iconBox}>
                      <ShieldCheck size={18} aria-hidden />
                    </span>
                    Verification
                  </h2>
                  {cert.credentialId && (
                    <p className="text-sm text-slate-300 mb-4">
                      Credential ID:{" "}
                      <code className="font-mono text-strong break-all">{cert.credentialId}</code>
                    </p>
                  )}
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-full border border-emerald-500/60 bg-emerald-500/10 text-sm font-semibold text-strong hover:bg-emerald-500/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500"
                    >
                      <ShieldCheck size={16} aria-hidden className="text-emerald-500" />
                      Verify certificate
                      <ExternalLink size={14} aria-hidden />
                      <span className="sr-only"> (opens the issuer&apos;s website in a new tab)</span>
                    </a>
                  )}
                </section>
              </Reveal>
            )}

            {cert.skills && cert.skills.length > 0 && (
              <Reveal direction="left" delay={80}>
                <section className={card} aria-labelledby="skills-title">
                  <h2 id="skills-title" className={h2}>
                    <span className={iconBox}>
                      <ListChecks size={18} aria-hidden />
                    </span>
                    Skills &amp; topics learned
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {cert.skills.map((s) => (
                      <li
                        key={s}
                        className="px-3 py-1 rounded-full text-xs font-medium border border-line bg-card text-slate-300"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>
            )}
          </div>
        </div>

        {(cert.takeaways || (cert.projectExamples && cert.projectExamples.length > 0)) && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {cert.takeaways && (
              <Reveal direction="up">
                <section className={`${card} h-full`} aria-labelledby="takeaways-title">
                  <h2 id="takeaways-title" className={h2}>
                    <span className={iconBox}>
                      <Lightbulb size={18} aria-hidden />
                    </span>
                    My experience &amp; takeaways
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-[65ch] wrap-break-word whitespace-pre-line">
                    {cert.takeaways}
                  </p>
                </section>
              </Reveal>
            )}

            {cert.projectExamples && cert.projectExamples.length > 0 && (
              <Reveal direction="up" delay={80}>
                <section className={`${card} h-full`} aria-labelledby="projects-title">
                  <h2 id="projects-title" className={h2}>
                    <span className={iconBox}>
                      <Rocket size={18} aria-hidden />
                    </span>
                    Where I used it
                  </h2>
                  <ul className="space-y-4">
                    {cert.projectExamples.map((ex) => {
                      const linked = ex.projectSlug
                        ? projectsData.find((p) => p.slug === ex.projectSlug)
                        : undefined;
                      return (
                        <li key={ex.title}>
                          <p className="font-semibold text-strong">
                            {linked ? (
                              <Link
                                href={`/projects/${linked.slug}`}
                                className="inline-flex items-center gap-1.5 text-pink-400 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
                              >
                                {ex.title} <ArrowRight size={14} aria-hidden />
                              </Link>
                            ) : (
                              ex.title
                            )}
                          </p>
                          <p className="text-sm text-slate-300 leading-relaxed">{ex.text}</p>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
