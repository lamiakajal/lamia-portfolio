// ==========================================
// Component: BlogSlider  (the "Latest Articles" carousel on the home page)
// Description: A carousel you can CONTROL, like the reviews one:
//              - full width (edge to edge), arrow buttons on both sides (a bottom row on phones), dots,
//                a Pause / Play button,
//              - swipe or drag with a finger / trackpad, arrow keys on the keyboard,
//              - it moves by itself every few seconds, and waits while the mouse is over it,
//                a link inside has focus, or the visitor touched / paused it,
//              - with reduced motion it never moves by itself,
//              - if all the cards fit on the screen, there is nothing to move: no buttons are shown.
//              The cards (BlogCard) are made on the server and passed in as children.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const AUTO_MS = 5000; // time between two automatic moves

export default function BlogSlider({
  children,
  label = "Latest articles",
}: {
  children: React.ReactNode;
  label?: string;
}) {
  const slides = React.Children.toArray(children);
  const n = slides.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [canMove, setCanMove] = useState(false); // false = all cards already fit
  const [paused, setPaused] = useState(false); // the visitor pressed Pause (or touched it)
  const [held, setHeld] = useState(false); // mouse over it or keyboard focus inside
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false); // the visitor asked for less motion

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const els = Array.from(track.children) as HTMLElement[];
    const target = els[Math.max(0, Math.min(els.length - 1, i))];
    if (!target) return;
    const pl = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.scrollTo({
      left: target.offsetLeft - pl,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, []);

  const current = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const els = Array.from(track.children) as HTMLElement[];
    const pl = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    let best = 0;
    let bestDist = Infinity;
    els.forEach((el, i) => {
      const d = Math.abs(el.offsetLeft - pl - track.scrollLeft);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  }, []);

  const atEnd = useCallback(() => {
    const track = trackRef.current;
    return !!track && track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  }, []);

  const next = useCallback(() => {
    if (atEnd()) goTo(0); // after the last card, go back to the first
    else goTo(current() + 1);
  }, [atEnd, current, goTo]);

  const prev = useCallback(() => {
    if (trackRef.current && trackRef.current.scrollLeft <= 4) goTo(n - 1); // before the first, go to the last
    else goTo(current() - 1);
  }, [current, goTo, n]);

  // ----- does it need to move at all? which card is first? is it on screen? -----
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => setCanMove(track.scrollWidth > track.clientWidth + 8);
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    const t = setTimeout(() => {
      measure();
      setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }, 0);

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setIndex(current()));
    };
    track.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(track);

    return () => {
      clearTimeout(t);
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onScroll);
    };
  }, [current, n]);

  // ----- it moves by itself -----
  useEffect(() => {
    if (!canMove || paused || held || !inView || reduce) return;
    const id = setInterval(next, AUTO_MS);
    return () => clearInterval(id);
  }, [canMove, paused, held, inView, reduce, next]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const playing = canMove && !paused && !held && !reduce;

  const btn =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card text-slate-300 hover:text-pink-400 hover:border-pink-500/50 active:scale-95 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onPointerDown={(e) => e.pointerType !== "mouse" && setPaused(true)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div
        ref={trackRef}
        tabIndex={canMove ? 0 : undefined}
        onKeyDown={canMove ? onKeyDown : undefined}
        aria-live={playing ? "off" : "polite"}
        className={`relative flex gap-5 overflow-x-auto snap-x snap-mandatory px-[max(1rem,calc((100%-72rem)/2))] py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-pink-400 ${
          canMove ? "mask-[linear-gradient(to_right,transparent,black_2.5%,black_97.5%,transparent)]" : "justify-center"
        }`}
      >
        {slides.map((child, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}`}
            className="snap-start shrink-0 w-[85%] xs:w-80 sm:w-85"
          >
            {child}
          </div>
        ))}
      </div>

      {canMove && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous article"
            className={`${btn} absolute left-3 lg:left-6 top-[calc(50%-1.5rem)] z-10 hidden sm:inline-flex bg-card/90 backdrop-blur-md shadow-lg shadow-pink-500/10`}
          >
            <ChevronLeft size={22} aria-hidden />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next article"
            className={`${btn} absolute right-3 lg:right-6 top-[calc(50%-1.5rem)] z-10 hidden sm:inline-flex bg-card/90 backdrop-blur-md shadow-lg shadow-pink-500/10`}
          >
            <ChevronRight size={22} aria-hidden />
          </button>
        </>
      )}

      {canMove && (
        <div className="mt-6 flex items-center justify-center gap-3 sm:gap-4">
          <button type="button" onClick={prev} aria-label="Previous article" className={`${btn} sm:hidden`}>
            <ChevronLeft size={20} aria-hidden />
          </button>

          <div className="flex items-center" role="group" aria-label="Choose an article">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show article ${i + 1} of ${n}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
                className="group/dot flex h-6 min-w-6 items-center justify-center px-0.5"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all duration-500 ${
                    i === index
                      ? "w-8 bg-linear-to-r from-pink-500 to-fuchsia-500"
                      : "w-2.5 bg-pink-500/25 group-hover/dot:bg-pink-500/50"
                  }`}
                />
              </button>
            ))}
          </div>

          <button type="button" onClick={next} aria-label="Next article" className={`${btn} sm:hidden`}>
            <ChevronRight size={20} aria-hidden />
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Move the articles automatically" : "Stop moving the articles automatically"}
            className={btn}
          >
            {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
          </button>
        </div>
      )}
    </div>
  );
}
