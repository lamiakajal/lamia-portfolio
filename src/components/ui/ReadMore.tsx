// ==========================================
// Component: ReadMore
// Description: Keeps part of a page behind a "View more / View less" button, in the SAME page
//              (no new route). Nothing is removed: the hidden part stays in the page, and it is
//              shown when JavaScript is off.
//              Accessibility: a real <button> with aria-expanded + aria-controls, a visible focus
//              ring, and the collapsed content is not reachable with Tab or a screen reader.
// Usage: <ReadMore moreLabel="View more" lessLabel="View less" variant="pill">...rest...</ReadMore>
// ==========================================

"use client";

import React, { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

interface ReadMoreProps {
  children: React.ReactNode;
  moreLabel?: string;
  lessLabel?: string;
  /** Extra words for screen readers, for example "about me" */
  srContext?: string;
  /** "link" = simple text button, "pill" = rounded outlined button */
  variant?: "link" | "pill";
  /** Classes for the wrapper of the hidden part (for example "space-y-5") */
  className?: string;
  /** Classes for the box around the button (for example "flex justify-center") */
  buttonWrapperClassName?: string;
}

const looks = {
  link: "min-h-11 px-1 -ml-1 text-sm font-semibold text-pink-400 hover:text-pink-300 underline-offset-4 hover:underline rounded-md",
  pill: "min-h-12 px-7 py-3 rounded-full border border-pink-500/50 bg-pink-500/10 text-sm font-semibold text-strong hover:bg-pink-500/20 hover:scale-105 active:scale-95 transition-all duration-300",
};

export default function ReadMore({
  children,
  moreLabel = "Read more",
  lessLabel = "Read less",
  srContext = "",
  variant = "link",
  className = "",
  buttonWrapperClassName = "",
}: ReadMoreProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <>
      <div
        id={panelId}
        hidden={!open}
        data-readmore-panel
        className={`${className} ${open ? "animate-fadeIn" : ""}`}
      >
        {children}
      </div>

      <div className={buttonWrapperClassName}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className={`readmore-btn group inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400 ${looks[variant]}`}
        >
          <span>
            {open ? lessLabel : moreLabel}
            {srContext && <span className="sr-only"> {srContext}</span>}
          </span>
          <ChevronDown
            size={16}
            aria-hidden
            className={`text-pink-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </button>

        {/* Without JavaScript the button cannot work, so everything is shown instead.
            (Kept inside this box, so it is not counted as a separate block in the page's spacing.) */}
        <noscript>
          <style>{`[data-readmore-panel]{display:block!important}.readmore-btn{display:none!important}`}</style>
        </noscript>
      </div>
    </>
  );
}
