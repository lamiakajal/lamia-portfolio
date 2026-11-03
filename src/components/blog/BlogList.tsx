// ==========================================
// Component: BlogList - the grid of posts with tag filter buttons (filtering happens in the
// browser, so the /blog page itself can be cached and open instantly)
// ==========================================

"use client";

import React, { useState } from "react";
import Reveal from "@/components/ui/Reveal";
import BlogCard from "@/components/blog/BlogCard";
import type { Post } from "@/lib/blog-types";

export default function BlogList({ posts, tags }: { posts: Post[]; tags: string[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const visible = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;

  const pill = (active: boolean) =>
    `px-5 py-2 rounded-full text-sm font-semibold border transition-all active:scale-95 ${
      active
        ? "bg-pink-500/15 border-pink-500/60 text-strong"
        : "bg-card border-line text-slate-300 hover:text-pink-400"
    }`;

  return (
    <>
      {tags.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <button type="button" onClick={() => setTag(null)} className={pill(tag === null)}>
            All
          </button>
          {tags.map((t) => (
            <button key={t} type="button" onClick={() => setTag(t)} className={pill(tag === t)}>
              #{t}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="text-center text-sm text-slate-300 rounded-2xl bg-card border border-line p-6 max-w-xl mx-auto">
          No articles yet. Please check back soon!
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {visible.map((post, i) => (
            <Reveal key={post.id} direction="up" delay={(i % 3) * 120}>
              <BlogCard post={post} index={i} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
