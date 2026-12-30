// ==========================================
// Component: ServicesMarquee  (the "Services" section on the home page)
// Description: A looping row of service chips, four service cards (each linking to a real project as
//              proof) and a short "How I work" strip. A ribbon pauses on hover and stays
//              still for visitors who asked for reduced motion (see globals.css).
//              To change the words, edit SERVICES, CARDS and STEPS below.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import Link from "next/link";
import ViewMore from "@/components/ui/ViewMore";
import { Outfit } from "next/font/google";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  Check,
  Code2,
  Lightbulb,
  ShieldCheck as TestIcon,
  Layers,
  LayoutDashboard,
  Network,
  Rocket,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const SERVICES = [
  { label: "Full-Stack Web Apps", icon: Layers, color: "#ec4899" },
  { label: "E-commerce Stores", icon: ShoppingCart, color: "#f59e0b" },
  { label: "Admin Dashboards", icon: LayoutDashboard, color: "#8b5cf6" },
  { label: "Auth & Payments", icon: ShieldCheck, color: "#10b981" },
  { label: "REST APIs", icon: Network, color: "#0ea5e9" },
  { label: "Booking Platforms", icon: CalendarCheck, color: "#f43f5e" },
  { label: "SaaS Landing Pages", icon: Rocket, color: "#d946ef" },
];

// Each proof must be a slug from portfolioData.ts, and the project must really show the service
const CARDS = [
  {
    title: "Full-Stack Web Apps",
    icon: Layers,
    text: "From an idea to a live product: interface, server, database and deployment in one place.",
    tech: ["Next.js", "TypeScript", "MongoDB"],
    included: ["Responsive UI", "Database and API", "Deployment"],
    proof: { slug: "codenest-academy", name: "CodeNest Academy" },
    lead: true,
  },
  {
    title: "E-commerce Stores",
    icon: ShoppingCart,
    text: "Sell online and run daily orders yourself, without editing code.",
    tech: ["Next.js", "MongoDB", "NextAuth"],
    included: ["Cart and orders", "Product management", "Cash on Delivery"],
    proof: { slug: "mewazar", name: "Mewazar" },
  },
  {
    title: "Dashboards & Auth",
    icon: LayoutDashboard,
    text: "Give each signed-in user a private space to manage what is theirs.",
    tech: ["Next.js", "OAuth", "REST API"],
    included: ["Secure sign-in", "Protected pages", "Create, edit and delete"],
    proof: { slug: "unitypulse", name: "UnityPulse" },
  },
  {
    title: "REST APIs & Ordering",
    icon: Network,
    text: "A separate API that keeps ordering flows and data organised.",
    tech: ["Express.js", "MongoDB", "Stripe (test)"],
    included: ["REST endpoints", "Order requests", "Payment testing"],
    proof: { slug: "pizzahub", name: "PizzaHub" },
  },
];

const STEPS = [
  { title: "Idea", icon: Lightbulb, text: "We agree on the goal and the pages." },
  { title: "Design & Build", icon: Code2, text: "You see progress on a preview link." },
  { title: "Test & Polish", icon: TestIcon, text: "Phones, forms and edge cases." },
  { title: "Launch", icon: Rocket, text: "Deployed and handed over." },
];

function Card({ card }: { card: (typeof CARDS)[number] }) {
  const Icon = card.icon;
  return (
    <article
      className={`svc-card group relative overflow-hidden flex h-full flex-col gap-4 rounded-3xl border bg-card p-5 sm:p-6 transition-[border-color,box-shadow,translate] duration-300 motion-safe:hover:-translate-y-1.5 hover:border-pink-500/60 hover:shadow-[0_0_30px_rgba(236,72,153,0.18)] focus-within:border-pink-500/60 focus-within:shadow-[0_0_30px_rgba(236,72,153,0.18)] ${
        card.lead ? "border-pink-500/30" : "border-line"
      }`}
    >
      <Icon
        aria-hidden
        className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 text-pink-500 opacity-[0.07] transition-transform duration-500 motion-safe:group-hover:rotate-12 motion-safe:group-hover:scale-110"
      />
      <div className="flex items-center gap-3">
        <span className="transition-transform duration-300 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-pink-500/30 bg-pink-500/10 text-pink-400">
          <Icon size={20} aria-hidden />
        </span>
        <h3 className={`font-bold text-strong leading-snug ${card.lead ? "text-xl sm:text-2xl" : "text-lg"} ${outfit.className}`}>
          {card.title}
        </h3>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed">{card.text}</p>
      <ul className="flex flex-wrap gap-2" aria-label="Technologies">
        {card.tech.map((t) => (
          <li key={t} className="rounded-full border border-line px-2.5 py-1 text-xs text-slate-300">
            {t}
          </li>
        ))}
      </ul>
      <ul
        className={`grid gap-2 ${card.lead ? "sm:grid-cols-3" : ""}`}
        aria-label="What is included"
      >
        {card.included.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm text-slate-300">
            <Check
              size={15}
              aria-hidden
              className="shrink-0 text-pink-400 transition-transform duration-300 motion-safe:group-hover:scale-125 motion-safe:group-focus-within:scale-125"
            />
            {item}
          </li>
        ))}
      </ul>
      <Link
        href={`/projects/${card.proof.slug}`}
        className="mt-auto inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-pink-400 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
      >
        See proof: {card.proof.name}
        <ArrowRight size={15} aria-hidden />
      </Link>
    </article>
  );
}

// Same card style as the "My everyday toolkit" band in the About section
function Row({ items }: { items: typeof SERVICES }) {
  return (
    <div className="service-marquee marquee-wrap overflow-hidden mask-[linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <div
        className="marquee-track py-2"
        style={{ animationDuration: "46s" }}
      >
        {/* Four copies, so the loop is seamless even on very wide screens (-50% needs an even number) */}
        {[0, 1, 2, 3].flatMap((copy) =>
          items.map(({ label, icon: Icon, color }) => (
            <span
              key={`${copy}-${label}`}
              // only the first copy is read by screen readers
              aria-hidden={copy > 0 || undefined}
              data-dup={copy > 0 || undefined}
              className="mr-4 shrink-0 inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-card border border-line text-sm sm:text-base font-semibold text-slate-300 shadow-sm hover:text-pink-400 hover:border-pink-500/50 hover:-translate-y-0.5 transition-all duration-300"
            >
              <Icon size={24} aria-hidden style={{ color }} />
              {label}
            </span>
          )),
        )}
      </div>
    </div>
  );
}

export default function ServicesMarquee({ preview = false }: { preview?: boolean }) {
  const Title = preview ? "h2" : "h1";
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="relative w-full py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      <div className="absolute top-[352px] left-0 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-pink-600/10 blur-[130px] pointer-events-none rounded-full" />

      <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="down">
          <div className="flex flex-col gap-4 items-center text-center mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-xs sm:text-sm font-medium text-pink-300 shadow-lg shadow-pink-500/5 backdrop-blur-md">
              <Briefcase size={16} aria-hidden />
              <span>Services</span>
            </div>
            <Title
              id="services-title"
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-strong leading-tight text-balance ${outfit.className}`}
            >
              What I Can Build{" "}
              <span className="animate-gradient-flow bg-linear-to-r from-pink-400 via-pink-200 to-fuchsia-400 bg-clip-text text-transparent">
                for You
              </span>
            </Title>
            <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed text-pretty">
              From the first idea to a live product: a clean interface, a secure login, a solid
              API and a database that keeps everything remembered.
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal direction="up">
        <div className="flex flex-col gap-2">
          <Row items={SERVICES} />
        </div>
      </Reveal>

      <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {CARDS.map((card, i) => (
            <React.Fragment key={card.title}>
            <Reveal
              direction="up"
              delay={i * 90}
              className={card.lead ? "md:col-span-2 lg:col-span-3" : i === CARDS.length - 1 ? "md:col-span-2 lg:col-span-1" : ""}
            >
              <Card card={card} />
            </Reveal>
            {preview && card.lead && (
              <div className="md:col-span-2 lg:col-span-3 flex justify-center">
                <Link
                  href="/#contact"
                  className="btn-shine group relative overflow-hidden inline-flex min-h-12 items-center gap-2.5 px-8 rounded-full bg-linear-to-r from-pink-600 to-fuchsia-600 text-white font-semibold text-sm shadow-[0_0_25px_rgba(236,72,153,0.45)] hover:scale-105 active:scale-95 transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
                >
                  <span className="relative z-10">Start a project</span>
                  <ArrowRight size={16} aria-hidden className="relative z-10 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            )}
            </React.Fragment>
          ))}
        </div>

        {preview ? (
          <ViewMore href="/services" label="Services and how I work" />
        ) : (
        <Reveal direction="up">
          <h3 className={`mt-12 sm:mt-16 mb-5 text-center text-xl font-bold text-strong ${outfit.className}`}>
            How I Work
          </h3>
          <div className="relative">
            <span className="svc-line hidden md:block" aria-hidden />
            <ol className="relative grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-4">
              {STEPS.map((step, i) => (
                <li key={step.title} className="group flex items-center gap-3 md:flex-col md:gap-0 md:text-center">
                  <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-pink-500/50 bg-chip text-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.25)] transition-transform duration-300 motion-safe:group-hover:scale-110">
                    <step.icon size={22} aria-hidden />
                  </span>
                  <div className="min-w-0 w-full flex-1 md:mt-3 rounded-2xl border border-line bg-card p-4">
                    <span className="text-xs font-bold tabular-nums text-pink-400">0{i + 1}</span>
                    <p className="mt-1 text-sm font-semibold text-strong">{step.title}</p>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
        )}

        {!preview && (
        <Reveal direction="up" delay={100}>
          <div className="mt-10 sm:mt-12 flex flex-col items-center gap-4 text-center">
            <p className="text-sm sm:text-base text-slate-300">Have a project in mind?</p>
            <Link
              href="/#contact"
              className="group inline-flex min-h-12 items-center gap-2.5 px-7 py-2.5 rounded-full border border-pink-500/50 bg-pink-500/10 text-sm font-semibold text-strong hover:bg-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
            >
              Start a project
              <ArrowRight
                size={16}
                aria-hidden
                className="text-pink-400 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>
        )}
      </div>
    </section>
  );
}
