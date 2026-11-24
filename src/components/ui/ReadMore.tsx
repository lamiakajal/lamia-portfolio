// ==========================================
// Component: ReadMore
// Description: Shows a short part of a text and keeps the rest inside the SAME page, behind a
//              "Read more / Read less" button. Nothing is removed: the hidden part stays in the
//              page (and is shown when JavaScript is off).
//              Accessibility: a real <button> with aria-expanded + aria-controls, visible focus
//              ring, and the collapsed text is not reachable with Tab or a screen reader.
// Usage: <p>Short part</p>
//        <ReadMore>...the rest of the text...</ReadMore>
// ==========================================

"use client";

import React, { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

interface ReadMoreProps {
  children: React.ReactNode;
  moreLabel?: string;
  lessLabel?: string;
  /** Classes for the wrapper of the hidden part (for example "space-y-5") */
  className?: string;
}

export default function ReadMore({
  children,
  moreLabel = "Read more",
  lessLabel = "Read less",
  className = "",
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

      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="readmore-btn group inline-flex items-center gap-2 min-h-11 px-1 -ml-1 text-sm font-semibold text-pink-400 hover:text-pink-300 underline-offset-4 hover:underline rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-400"
      >
        <span>{open ? lessLabel : moreLabel}</span>
        <ChevronDown
          size={16}
          aria-hidden
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Without JavaScript the button cannot work, so the whole text is shown instead */}
      <noscript>
        <style>{`[data-readmore-panel]{display:block!important}.readmore-btn{display:none!important}`}</style>
      </noscript>
    </>
  );
}
