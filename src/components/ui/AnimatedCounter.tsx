// ==========================================
// Component: AnimatedCounter
// Description: Shows a number. The FINAL value is always in the page (server render,
//              no-JavaScript, search engines, reduced motion), so it can never show a wrong 0.
//              When the number scrolls into view and the visitor has not asked for reduced
//              motion, it counts up from 0 to the final value (replays each time it re-enters).
// ==========================================

"use client";

import React, { useEffect, useRef, useState } from "react";

interface AnimatedCounterProps {
  to: number;
  suffix?: string;
  duration?: number; // milliseconds
  className?: string;
}

export default function AnimatedCounter({
  to,
  suffix = "",
  duration = 1600,
  className = "",
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // Starts at the final value: if the animation never runs, the right number is still shown
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      // Wrapped in a timeout to avoid the ESLint "set-state-in-effect" error
      const t = setTimeout(() => setValue(to), 0);
      return () => clearTimeout(t);
    }

    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
        setValue(Math.round(eased * to));
        if (t < 1) raf = requestAnimationFrame(tick);
        else setValue(to); // always finish on the exact final value
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) run();
        else {
          // Leaving the screen: stop and go back to the final value (never leave a 0 behind)
          cancelAnimationFrame(raf);
          setValue(to);
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      {value}
      {suffix}
    </span>
  );
}
