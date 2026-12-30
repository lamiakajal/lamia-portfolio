// The "View more" button under a short home page section: it opens that section's own page

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function ViewMore({ href, label }: { href: string; label: string }) {
  return (
    <div className="flex justify-center mt-10 sm:mt-12">
      <Link
        href={href}
        className="btn-shine group relative overflow-hidden inline-flex min-h-12 items-center gap-2.5 px-7 rounded-full border border-pink-500/50 bg-pink-500/10 text-strong font-semibold text-sm hover:bg-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
      >
        <span className="relative z-10">{label}</span>
        <ArrowRight size={16} aria-hidden className="relative z-10 text-pink-400 transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
