// ==========================================
// Component: Reveal
// Description: Reusable scroll-animation wrapper. Every section and card slides in (from the
//              left, right, bottom or top) when it enters the screen, and by default it plays
//              AGAIN every time you scroll back to it (scroll down and scroll up).
//              It will not flicker at the edge of the screen: an element appears only when a
//              good part of it is visible, and disappears (to replay later) only when it has
//              fully left the screen.
//              To make everything play only the FIRST time instead, set REPLAY_ON_SCROLL to false.
// Usage: <Reveal direction="left" delay={150}>...</Reveal>
// ==========================================

"use client";

import React, { useEffect, useRef, useState } from "react";

/** true: the animation plays again every time you scroll back. false: only once. */
const REPLAY_ON_SCROLL = true;

export type RevealDirection = "up" | "down" | "left" | "right" | "zoom";

interface RevealProps {
  children: React.ReactNode;
  /** Direction the element travels from while appearing */
  direction?: RevealDirection;
  /** Stagger delay in milliseconds */
  delay?: number;
  /** true: plays only once and stays. false: plays again every time you scroll back */
  once?: boolean;
  className?: string;
  /** How much of the element (0 - 1) must be visible before it appears */
  threshold?: number;
}

// Callbacks at many steps, so even very tall elements are noticed as soon as enough of them shows
const STEPS = [0, 0.01, 0.02, 0.03, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.75, 1];

export default function Reveal({
  children,
  direction = "up",
  delay = 0,
  once = !REPLAY_ON_SCROLL,
  className = "",
  threshold = 0.15,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // "Enough" = the wanted share of the element, but never more than 120px
          // (so a very tall element does not wait for 15% of its height)
          const need = Math.min(entry.boundingClientRect.height * threshold, 120);
          if (entry.intersectionRect.height >= need) {
            setVisible(true);
            if (once) observer.disconnect();
          }
        } else if (!once) {
          // Completely out of the screen: get ready to play again when it comes back
          setVisible(false);
        }
      },
      // Start when the element is clearly inside the screen, so the movement is seen
      { threshold: STEPS, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold]);

  return (
    <div
      ref={ref}
      data-dir={direction}
      data-visible={visible}
      className={`reveal ${className}`}
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
