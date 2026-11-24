// ==========================================
// Component: ServicesMarquee
// Description: A thin band between the Projects and Proof sections. It scrolls what Lamia
//              can build for clients, in a loop. It pauses on hover and stays still for
//              visitors who asked for reduced motion (see "service-marquee" in globals.css).
//              To change the words, edit the SERVICES list below.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import {
  CalendarCheck,
  Layers,
  LayoutDashboard,
  Network,
  Rocket,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";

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
      aria-label="What I can build for you"
      className="w-full border-y border-line bg-card py-4 sm:py-5"
    >
      <div className="service-marquee marquee-wrap overflow-hidden mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="marquee-track">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
