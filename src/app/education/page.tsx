// Page: /education (the full version of the home page section)

import React from "react";
import type { Metadata } from "next";
import Education from "@/components/sections/Qualification";

export const metadata: Metadata = {
  alternates: { canonical: "/education" },
  title: "Education and Certificates | Lamia Kajal",
  description: "Education, training and certificates of Lamia Kajal.",
};

export default function EducationPage() {
  return (
    <div className="text-slate-100 overflow-hidden [&>section]:pt-6">
      <Education />
    </div>
  );
}
