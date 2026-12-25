// ==========================================
// Component: BlogCarousel  (home page, between Contact and the footer)
// Description: Shows the latest published blog posts in a carousel (src/components/ui/BlogSlider.tsx)
//              that you can control: arrows, dots, swipe, keyboard and a Pause button. It moves by
//              itself too, and waits while the mouse is over it. If every card already fits on the
//              screen (for example only one post), nothing moves and no buttons are shown.
//              With "reduced motion" it never moves by itself.
//              - If the database is not connected or there are no published posts, it shows nothing.
//              New posts appear on the home page within a minute (see `revalidate` in app/page.tsx).
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

import React from "react";
import Link from "next/link";
import { Outfit } from "next/font/google";
import { ArrowRight, PenLine } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import BlogCard from "@/components/blog/BlogCard";
import BlogSlider from "@/components/ui/BlogSlider";
import { isDbConfigured } from "@/lib/mongodb";
import { listPublishedPosts } from "@/lib/blog";
import type { Post } from "@/lib/blog-types";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const MAX_POSTS = 12; // how many of the newest posts the carousel shows

export default async function BlogCarousel() {
  if (!isDbConfigured) return null;

  let posts: Post[] = [];
  try {
    posts = (await listPublishedPosts()).slice(0, MAX_POSTS);
  } catch {
    return null;
  }
  if (posts.length === 0) return null;

  return (
    <section
      id="blog-preview"
      aria-labelledby="blog-preview-title"
      className="relative w-full py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      <div className="absolute top-1/3 right-0 translate-x-1/2 w-72 sm:w-96 h-72 sm:h-96 soft-glow soft-glow-pink scale-150 pointer-events-none rounded-full" />

      <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6 relative z-10">
        <Reveal direction="down">
          <div className="flex flex-col gap-4 items-center text-center mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/30 text-xs sm:text-sm font-medium text-pink-300 shadow-lg shadow-pink-500/5 backdrop-blur-md">
              <PenLine size={16} aria-hidden />
              <span>From the Blog</span>
            </div>
            <h2
              id="blog-preview-title"
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight text-strong leading-tight ${outfit.className}`}
            >
              Latest{" "}
              <span className="animate-gradient-flow bg-linear-to-r from-pink-400 via-pink-200 to-fuchsia-400 bg-clip-text text-transparent">
                Articles
              </span>
            </h2>
          </div>
        </Reveal>
      </div>

      {/* Full width: the carousel runs from one edge of the screen to the other */}
      <Reveal direction="up">
        <BlogSlider label="Latest articles">
          {posts.map((post, i) => (
            <BlogCard key={post.id} post={post} index={i} headingLevel="h3" />
          ))}
        </BlogSlider>
      </Reveal>

      <Reveal direction="up" delay={100}>
        <div className="flex justify-center mt-10 sm:mt-12 px-4">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2.5 min-h-12 px-7 py-3 rounded-full border border-pink-500/50 bg-pink-500/10 text-sm font-semibold text-strong hover:bg-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
          >
            Read all articles
            <ArrowRight size={16} aria-hidden className="text-pink-400 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
