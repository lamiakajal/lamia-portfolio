// ==========================================
// Component: ServicesMarquee  (the "Services" section on the home page)
// Description: A section of its own, between Projects and the GitHub activity:
//              a heading, a looping band with what Lamia can build, and a button to the
//              contact form. The band pauses on hover and stays still (shown once, wrapped)
//              for visitors who asked for reduced motion (see "service-marquee" in globals.css).
//              To change the words, edit the SERVICES list below.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import { Outfit } from "next/font/google";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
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
  { label: "Full-Stack Web Apps", icon: Layers },
  { label: "E-commerce Stores", icon: ShoppingCart },
  { label: "Admin Dashboards", icon: LayoutDashboard },
  { label: "Auth & Payments", icon: ShieldCheck },
  { label: "REST APIs", icon: Network },
  { label: "Booking Platforms", icon: CalendarCheck },
  { label: "SaaS Landing Pages", icon: Rocket },
];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      className="flex items-center shrink-0"
      aria-hidden={hidden || undefined}
      data-dup={hidden || undefined}
    >
      {SERVICES.map(({ label, icon: Icon }) => (
        <li key={label} className="flex items-center gap-3 px-5 sm:px-7">
          <Icon size={20} className="text-pink-500 shrink-0" aria-hidden />
          <span className="whitespace-nowrap text-lg sm:text-2xl font-extrabold tracking-tight bg-linear-to-r from-pink-500 via-fuchsia-500 to-pink-400 bg-clip-text text-transparent">
            {label}
          </span>
          <span className="ml-5 sm:ml-7 text-pink-400/60" aria-hidden>
            &bull;
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function ServicesMarquee() {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="relative w-full py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-pink-600/10 blur-[130px] pointer-events-none rounded-full" />

      <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="down">
          <div className="flex flex-col gap-4 items-center text-center mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-xs sm:text-sm font-medium text-pink-300 shadow-lg shadow-pink-500/5 backdrop-blur-md">
              <Briefcase size={16} aria-hidden />
              <span>Services</span>
            </div>
            <h2
              id="services-title"
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-strong leading-tight text-balance ${outfit.className}`}
            >
              What I Can Build{" "}
              <span className="animate-gradient-flow bg-linear-to-r from-pink-400 via-pink-200 to-fuchsia-400 bg-clip-text text-transparent">
                for You
              </span>
            </h2>
            <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed text-pretty">
              From the first idea to a live product: a clean interface, a secure login, a solid
              API and a database that keeps everything remembered.
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal direction="up">
        <div className="w-full border-y border-line bg-card py-4 sm:py-5">
          <div className="service-marquee marquee-wrap overflow-hidden mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="marquee-track">
              <Row />
              <Row hidden />
            </div>
          </div>
        </div>
      </Reveal>

      <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="up" delay={100}>
          <div className="mt-10 sm:mt-12 flex flex-col items-center gap-4 text-center">
            <p className="text-sm sm:text-base text-slate-300">Have a project in mind?</p>
            <a
              href="#contact"
              className="group inline-flex min-h-12 items-center gap-2.5 px-7 py-2.5 rounded-full border border-pink-500/50 bg-pink-500/10 text-sm font-semibold text-strong hover:bg-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
            >
              Start a project
              <ArrowRight
                size={16}
                aria-hidden
                className="text-pink-400 transition-transform duration-300 group-hover:translate-x-1"
              />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
