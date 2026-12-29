// Page: /services (the full version of the home page section)

import React from "react";
import type { Metadata } from "next";
import Services from "@/components/ui/ServicesMarquee";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "Services | Lamia Kajal",
  description: "Full-stack web apps, online stores, dashboards and REST APIs, with real projects as proof and how the work goes.",
};

export default function ServicesPage() {
  return (
    <div className="text-slate-100 overflow-hidden [&>section]:pt-6">
      <Services />
    </div>
  );
}
