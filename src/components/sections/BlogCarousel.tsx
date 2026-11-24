// ==========================================
// Component: BlogCarousel  (home page, between Contact and the footer)
// Description: Shows the latest published blog posts in a looping carousel that moves by itself.
//              - It pauses when the mouse is over it or a link inside has keyboard focus.
//              - With 3 or more posts it loops. With fewer posts it shows them still (a loop of
//                one or two cards would just repeat the same card).
//              - With "reduced motion" it does not move: the cards are shown once, wrapped.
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
import { isDbConfigured } from "@/lib/mongodb";
import { listPublishedPosts } from "@/lib/blog";
import type { Post } from "@/lib/blog-types";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const MAX_POSTS = 12; // how many of the newest posts the carousel shows
const CARD_PX = 340; // width of one card
const GAP_PX = 20; // space between cards
const SPEED_PX_PER_SECOND = 45;

export default async function BlogCarousel() {
  if (!isDbConfigured) return null;

  let posts: Post[] = [];
  try {
    posts = (await listPublishedPosts()).slice(0, MAX_POSTS);
  } catch {
    return null;
  }
  if (posts.length === 0) return null;

  const moving = posts.length >= 3;
  // Enough copies of the list so the loop has no gap even on very wide screens (an even number)
  const listWidth = posts.length * (CARD_PX + GAP_PX);
  const copies = moving ? Math.max(2, Math.ceil(2400 / listWidth / 2) * 2) : 1;
  const duration = Math.round(((copies / 2) * listWidth) / SPEED_PX_PER_SECOND);

  return (
    <section
      id="blog-preview"
      aria-labelledby="blog-preview-title"
      className="relative w-full py-20 sm:py-28 lg:py-32 overflow-hidden"
    >
      <div className="absolute top-1/3 right-0 translate-x-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-pink-600/10 blur-[130px] pointer-events-none rounded-full" />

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

      {moving ? (
        <Reveal direction="up">
          <div className="blog-marquee marquee-wrap overflow-hidden mask-[linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
            <div className="marquee-track items-stretch py-4" style={{ animationDuration: `${duration}s` }}>
              {Array.from({ length: copies }).flatMap((_, copy) =>
                posts.map((post, i) => {
                  const dup = copy > 0;
                  return (
                    <div
                      key={`${copy}-${post.id}`}
                      aria-hidden={dup || undefined}
                      {...(dup ? ({ inert: true } as object) : {})}
                      data-dup={dup || undefined}
                      className="shrink-0 mr-5"
                      style={{ width: CARD_PX }}
                    >
                      <BlogCard post={post} index={i} headingLevel="h3" />
                    </div>
                  );
                }),
              )}
            </div>
          </div>
        </Reveal>
      ) : (
        <div className="w-full max-w-6xl mx-auto px-4 xs:px-5 sm:px-6">
          <div className="flex flex-wrap justify-center gap-5">
            {posts.map((post, i) => (
              <div key={post.id} className="w-full" style={{ maxWidth: CARD_PX }}>
                <Reveal direction="up" delay={i * 120} className="h-full">
                  <BlogCard post={post} index={i} headingLevel="h3" />
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      )}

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
