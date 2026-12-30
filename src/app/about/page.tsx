// Page: /about (the full version of the home page section)

import React from "react";
import type { Metadata } from "next";
import About from "@/components/sections/About";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About | Lamia Kajal",
  description: "Who Lamia Kajal is, how she became a full-stack developer and what she enjoys building.",
};

export default function AboutPage() {
  return (
    <div className="text-slate-100 overflow-hidden [&>section]:pt-6">
      <About />
    </div>
  );
}
