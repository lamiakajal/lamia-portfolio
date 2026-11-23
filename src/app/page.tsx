// ==========================================
// Page: Home
// Description: Main landing page assembling Hero and upcoming portfolio sections
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import dynamic from "next/dynamic";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Proof from "@/components/sections/Proof";
import ServicesMarquee from "@/components/ui/ServicesMarquee";
const Education = dynamic(() => import("@/components/sections/Qualification"));
const Projects = dynamic(() => import("@/components/sections/Projects"));
const Testimonials = dynamic(
  () => import("@/components/sections/Testimonials"),
);
const Contact = dynamic(() => import("@/components/sections/Contact"));

export default function Home() {
  return (
    <div className="min-h-screen text-slate-100 overflow-hidden">
      {/* Hero Section */}
      <Hero />
      <About />

      {/* Skills Section */}
      <Skills />

      {/* Education Section */}
      <Education />

      {/* Projects Section */}
      <Projects />

      {/* What I can build: a thin looping band */}
      <ServicesMarquee />

      {/* Proof of work: Lighthouse scores + GitHub graph */}
      <Proof />

      {/* Contact Section */}
      {/* Client Reviews */}
      <Testimonials />

      <Contact />

      {/* Future sections (Blog) will be added here */}
    </div>
  );
}
