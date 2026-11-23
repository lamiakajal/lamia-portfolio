// ==========================================
// Component: ContributionSnake
// Description: Brings the GitHub contribution graph (drawn by Proof.tsx) to life.
//              A snake wanders RANDOMLY and hunts the coloured squares:
//              - it always heads for the nearest coloured squares (picks one of the 3
//                nearest at random, so every run is different),
//              - it rushes over empty squares and slows down on coloured ones,
//              - coloured squares shrink and dim when it eats them,
//              - when all are eaten, they grow back and a new random run starts.
//              It only runs while visible on screen, and not at all when the visitor
//              asked for reduced motion.
//              Tweak the speeds with the constants below.
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

"use client";

import React, { useEffect, useRef } from "react";

// Seconds the snake needs to cross one square
const COLOR_STEP = 0.16; // coloured square (it "eats" here)
const EMPTY_STEP = 0.025; // empty square (rushes over it)
const SPACING = 0.85; // squares between two snake pieces
const HOLD = 1.4; // pause when everything is eaten
const RESTART = 0.9; // pause before the next run

type Props = {
  /** One character per square (week by week): "0" to "4" = activity level, "-" = no square */
  levels: string;
  cols: number;
  /** Distance between two squares and the size of a square (SVG units) */
  pitch: number;
  cell: number;
  /** The server-rendered <svg> (squares + snake pieces) */
  children: React.ReactNode;
};

export default function ContributionSnake({ levels, cols, pitch, cell, children }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = wrap?.querySelector("svg");
    if (!wrap || !svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const group = svg.querySelector<SVGGElement>(".snake-group");
    const segs = Array.from(svg.querySelectorAll<SVGRectElement>("[data-seg]")).sort(
      (a, b) => Number(a.dataset.seg) - Number(b.dataset.seg),
    );
    if (!group || segs.length === 0) return;

    const rects = new Map<number, SVGRectElement>();
    svg.querySelectorAll<SVGRectElement>("[data-i]").forEach((r) => {
      rects.set(Number(r.dataset.i), r);
    });

    const total = cols * 7;
    const exists = (i: number) => i >= 0 && i < total && levels[i] !== undefined && levels[i] !== "-";
    const level = (i: number) => (exists(i) ? Number(levels[i]) : 0);
    const col = (i: number) => Math.floor(i / 7);
    const row = (i: number) => i % 7;
    const cx = (i: number) => col(i) * pitch + cell / 2;
    const cy = (i: number) => row(i) * pitch + cell / 2;

    const valid: number[] = [];
    for (let i = 0; i < total; i++) if (exists(i)) valid.push(i);
    if (valid.length === 0) return;

    // ---- Plan a random run: hunt the coloured squares, nearest first (with some luck) ----
    function buildRoute(): number[] {
      const targets = new Set<number>(valid.filter((i) => level(i) > 0));
      let cur = valid[Math.floor(Math.random() * valid.length)];
      const route = [cur];
      targets.delete(cur);

      if (targets.size === 0) {
        // nothing to eat: just wander
        let x = col(cur);
        let y = row(cur);
        for (let n = 0; n < 60; n++) {
          if (Math.random() < 0.5) x = Math.max(0, Math.min(cols - 1, x + (Math.random() < 0.5 ? -1 : 1)));
          else y = Math.max(0, Math.min(6, y + (Math.random() < 0.5 ? -1 : 1)));
          route.push(x * 7 + y);
        }
        return route;
      }

      while (targets.size > 0) {
        const cc = col(cur);
        const cr = row(cur);
        const nearest = [...targets]
          .map((t) => ({ t, d: Math.abs(col(t) - cc) + Math.abs(row(t) - cr) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 3);
        const pick = nearest[Math.floor(Math.random() * nearest.length)].t;

        // walk to it, mixing sideways and up/down steps at random
        let x = cc;
        let y = cr;
        const tx = col(pick);
        const ty = row(pick);
        while (x !== tx || y !== ty) {
          const dx = Math.abs(tx - x);
          const dy = Math.abs(ty - y);
          if (dy === 0 || (dx > 0 && Math.random() < dx / (dx + dy))) x += tx > x ? 1 : -1;
          else y += ty > y ? 1 : -1;
          const idx = x * 7 + y;
          route.push(idx);
          targets.delete(idx); // coloured squares crossed on the way are eaten too
        }
        cur = pick;
      }
      return route;
    }

    // ---- Run state ----
    let route: number[] = [];
    let times: number[] = []; // time at which the head arrives at each square
    let t = 0;
    let ptr = 0;
    let phase: "run" | "hold" | "gap" = "run";
    let phaseT = 0;
    let raf = 0;
    let last = 0;
    let visible = false;

    const eat = (i: number) => {
      if (level(i) > 0) rects.get(i)?.classList.add("eaten");
    };

    const place = (f: number) => {
      segs.forEach((seg, k) => {
        const fk = Math.max(0, f - k * SPACING);
        const i0 = Math.min(Math.floor(fk), route.length - 1);
        const i1 = Math.min(i0 + 1, route.length - 1);
        const fr = fk - i0;
        const x = cx(route[i0]) + (cx(route[i1]) - cx(route[i0])) * fr;
        const y = cy(route[i0]) + (cy(route[i1]) - cy(route[i0])) * fr;
        seg.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      });
    };

    const plan = () => {
      route = buildRoute();
      times = [0];
      const seen = new Set<number>([route[0]]);
      for (let i = 1; i < route.length; i++) {
        // slow only on a coloured square that is eaten for the first time
        const fresh = level(route[i]) > 0 && !seen.has(route[i]);
        seen.add(route[i]);
        times[i] = times[i - 1] + (fresh ? COLOR_STEP : EMPTY_STEP);
      }
      t = 0;
      ptr = 0;
      phase = "run";
      place(0);
      eat(route[0]);
      group.style.opacity = "1";
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      if (phase === "run") {
        t += dt;
        const end = times[times.length - 1];
        const tt = Math.min(t, end);
        while (ptr < route.length - 1 && times[ptr + 1] <= tt) {
          ptr++;
          eat(route[ptr]);
        }
        const f =
          ptr >= route.length - 1
            ? route.length - 1
            : ptr + (tt - times[ptr]) / (times[ptr + 1] - times[ptr]);
        place(f);
        if (t >= end + 0.6) {
          phase = "hold";
          phaseT = 0;
        }
      } else if (phase === "hold") {
        phaseT += dt;
        if (phaseT >= HOLD) {
          rects.forEach((r) => r.classList.remove("eaten")); // everything grows back
          group.style.opacity = "0";
          phase = "gap";
          phaseT = 0;
        }
      } else {
        phaseT += dt;
        if (phaseT >= RESTART) plan();
      }
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    plan();
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    observer.observe(wrap);

    return () => {
      observer.disconnect();
      stop();
      rects.forEach((r) => r.classList.remove("eaten"));
      group.style.opacity = "0";
      void visible;
    };
  }, [levels, cols, pitch, cell]);

  return <div ref={wrapRef}>{children}</div>;
}
