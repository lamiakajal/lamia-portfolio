// ==========================================
// Page: Home
// Description: Main landing page assembling Hero and upcoming portfolio sections
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Proof from "@/components/sections/Proof";
import ServicesMarquee from "@/components/ui/ServicesMarquee";
import BlogCarousel from "@/components/sections/BlogCarousel";
const Education = dynamic(() => import("@/components/sections/Qualification"));
const Projects = dynamic(() => import("@/components/sections/Projects"));
const Testimonials = dynamic(
  () => import("@/components/sections/Testimonials"),
);
const Contact = dynamic(() => import("@/components/sections/Contact"));

// The home page is rebuilt in the background at most once a minute, so a new blog post
// appears in the "Latest Articles" carousel soon after you publish it.
export const revalidate = 60;

// Set here, not in the layout: a layout canonical is inherited by every page below it
export const metadata: Metadata = { alternates: { canonical: "/" } };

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

      {/* GitHub activity: the snake card */}
      <Proof />

      {/* Contact Section */}
      {/* Client Reviews */}
      <Testimonials />

      <Contact />

      {/* Latest blog posts, moving by themselves */}
      <BlogCarousel />
    </div>
  );
}
