// Page: /skills (the full version of the home page section)

import React from "react";
import type { Metadata } from "next";
import Skills from "@/components/sections/Skills";

export const metadata: Metadata = {
  alternates: { canonical: "/skills" },
  title: "Skills | Lamia Kajal",
  description: "The technologies Lamia Kajal uses: Next.js, React, TypeScript, Node.js, MongoDB and more.",
};

export default function SkillsPage() {
  return (
    <div className="text-slate-100 overflow-hidden [&>section]:pt-6">
      <Skills />
    </div>
  );
}
