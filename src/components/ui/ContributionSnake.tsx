// ==========================================
// Component: ContributionSnake  (the terminal-style GitHub activity card)
// Description: The GitHub contribution graph drawn on a <canvas> with a cute snake that glides
//              smoothly (60 fps, requestAnimationFrame) and eats the coloured squares.
//              - AI mode (default): the snake hunts the coloured squares by itself.
//              - Play mode: the visitor steers with the arrow keys / WASD, a swipe, or the on-screen D-pad.
//              - Controls: AI / Play, Pause / Play, 1x / 2x speed, Reset.
//              - Desktop: all 52 weeks, with a hover tooltip (date and number of contributions).
//              - Phone: only the latest 22 weeks, drawn bigger and clearer.
//              - It only runs while the card is on screen. With "reduced motion" it is a still picture.
//              The moving/eating rules are in src/lib/snake-engine.ts (tested without a screen).
// Data comes from Proof.tsx (real GitHub data, read on the server).
// Author: Lamia Kajal (Full Stack Developer)
// ==========================================

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { SnakeEngine, type SnakeMode, type SnakePhase } from "@/lib/snake-engine";

interface Props {
  /** Date of the first day, "YYYY-MM-DD" */
  firstDate: string;
  /** Contributions per day, in order, starting at firstDate */
  counts: number[];
  /** One character "0" to "4" per day: the colour of that day */
  levels: string;
  /** Smallest number of contributions per day for colours 1 to 4 (used for the legend) */
  levelMin: number[];
  /** Total contributions in the last year */
  total: number;
  /** Number of days with at least one contribution */
  activeDays: number;
  user: string;
  githubHref: string;
}

const MOBILE_WEEKS = 22; // phones show only the latest ~5 months, but bigger
const MOBILE_BREAKPOINT = 640; // px
const SEGMENTS = 16; // body pieces of the snake
const SEGMENT_SPACING = 0.52; // squares between two pieces
const PAD = 6; // px around the graph

// Colour of each activity level (0 = none ... 4 = most)
const LEVEL_COLORS = ["rgba(148,163,184,0.2)", "#38bdf8", "#4ade80", "#facc15", "#f472b6"];
const SPARK_COLORS = ["#f472b6", "#e879f9", "#38bdf8", "#facc15", "#4ade80"];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Body colour from the head (pink) to the tail (violet)
function bodyColor(t: number) {
  const a = t < 0.5 ? [236, 72, 153] : [217, 70, 239];
  const b = t < 0.5 ? [217, 70, 239] : [139, 92, 246];
  const k = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(
    a[2] + (b[2] - a[2]) * k,
  )})`;
}

const toolbarBtn =
  "inline-flex items-center justify-center gap-1.5 min-h-10 px-3 rounded-lg border text-xs font-semibold transition-colors active:scale-95 touch-manipulation";
const toolbarIdle = "border-white/15 bg-white/5 text-slate-300 hover:text-pink-300 hover:border-pink-500/50";
const toolbarOn = "border-pink-500/70 bg-pink-500/20 text-white";

export default function ContributionSnake({
  firstDate,
  counts,
  levels,
  levelMin,
  total,
  activeDays,
  user,
  githubHref,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SnakeEngine | null>(null);
  const drawRef = useRef<(() => void) | null>(null);
  const modeRef = useRef<SnakeMode>("ai");
  const speedRef = useRef<1 | 2>(1);
  const pausedRef = useRef(false);
  const visibleRef = useRef(false);
  const hoverRef = useRef(-1);
  const particlesRef = useRef<Particle[]>([]);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);

  const [mobile, setMobile] = useState(false);
  const [wrapW, setWrapW] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [touch, setTouch] = useState(false);
  const [mode, setModeState] = useState<SnakeMode>("ai");
  const [speed, setSpeedState] = useState<1 | 2>(1);
  const [paused, setPausedState] = useState(false);
  const [eaten, setEaten] = useState(0);
  const [phase, setPhase] = useState<SnakePhase>("run");
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  // ----- The grid: 7 rows, one column per week (Sunday on top) -----
  const grid = useMemo(() => {
    const firstDow = new Date(`${firstDate}T00:00:00Z`).getUTCDay();
    const allCols = Math.ceil((firstDow + counts.length) / 7);
    const all: number[] = [];
    for (let i = 0; i < allCols * 7; i++) {
      const d = i - firstDow;
      all.push(d >= 0 && d < levels.length ? Number(levels[d]) : -1);
    }
    return { firstDow, allCols, all };
  }, [firstDate, counts.length, levels]);

  const startCol = mobile ? Math.max(0, grid.allCols - MOBILE_WEEKS) : 0;
  const viewCols = grid.allCols - startCol;
  const viewLevels = useMemo(() => grid.all.slice(startCol * 7), [grid, startCol]);
  const totalColored = useMemo(() => viewLevels.filter((l) => l > 0).length, [viewLevels]);

  // ----- Device checks (reduced motion, touch screen) -----
  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pc = window.matchMedia("(pointer: coarse)");
    const sync = () => {
      setReduced(rm.matches);
      setTouch(pc.matches);
    };
    const t = setTimeout(sync, 0);
    rm.addEventListener("change", sync);
    pc.addEventListener("change", sync);
    return () => {
      clearTimeout(t);
      rm.removeEventListener("change", sync);
      pc.removeEventListener("change", sync);
    };
  }, []);

  // ----- Phone or desktop view (by the width of the card) -----
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const check = () => {
      setWrapW(wrap.clientWidth);
      setMobile(wrap.clientWidth > 0 && wrap.clientWidth < MOBILE_BREAKPOINT);
    };
    const t = setTimeout(check, 0);
    const ro = new ResizeObserver(check);
    ro.observe(wrap);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  // ----- The engine, the canvas and the animation loop -----
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const engine = new SnakeEngine(viewLevels, viewCols);
    engine.speed = speedRef.current;
    engine.reset(modeRef.current);
    engineRef.current = engine;
    particlesRef.current = [];

    const size = { w: 0, h: 0, dpr: 1, pitch: 0, cell: 0 };
    let shownEaten = -1;
    let shownPhase: SnakePhase | "" = "";

    const resize = () => {
      const w = wrap.clientWidth;
      if (w <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pitch = (w - PAD * 2) / viewCols;
      const h = Math.round(pitch * 7 + PAD * 2);
      size.w = w;
      size.h = h;
      size.dpr = dpr;
      size.pitch = pitch;
      size.cell = pitch * 0.82;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    const spawn = (x: number, y: number, level: number) => {
      const px = PAD + x * size.pitch;
      const py = PAD + y * size.pitch;
      const list = particlesRef.current;
      for (let n = 0; n < 14; n++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 110;
        const max = 0.45 + Math.random() * 0.45;
        list.push({
          x: px,
          y: py,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: max,
          max,
          size: 1.4 + Math.random() * 2.2,
          color: n < 5 ? LEVEL_COLORS[level] : SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
        });
      }
      if (list.length > 240) list.splice(0, list.length - 240);
    };

    const draw = (now: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx || size.w <= 0) return;
      const { w, h, dpr, pitch, cell } = size;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // squares
      for (let i = 0; i < engine.cellCount; i++) {
        const lv = engine.levels[i];
        if (lv < 0) continue;
        const cx = PAD + (Math.floor(i / 7) + 0.5) * pitch;
        const cy = PAD + ((i % 7) + 0.5) * pitch;
        let scale = 1;
        let alpha = 1;
        if (lv > 0) {
          const k = Math.max(0, Math.min(1, (engine.vis[i] - 0.12) / 0.88));
          scale = 0.5 + 0.5 * k;
          alpha = 0.18 + 0.82 * k;
        }
        const s = cell * scale;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = LEVEL_COLORS[lv];
        roundRect(ctx, cx - s / 2, cy - s / 2, s, s, s * 0.24);
        ctx.fill();
        if (i === hoverRef.current) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (reduced) return; // a still picture

      // snake
      const fade = (1 - engine.gapProgress) * Math.min(1, (engine.time - engine.runStart) / 0.35 + 0.0);
      if (fade > 0.01) {
        const pts = engine.bodyPoints(SEGMENTS, SEGMENT_SPACING);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.shadowColor = "rgba(236,72,153,0.85)";
        ctx.shadowBlur = cell * 0.8;
        for (let k = pts.length - 1; k >= 1; k--) {
          const t = k / (pts.length - 1);
          ctx.fillStyle = bodyColor(t);
          ctx.beginPath();
          ctx.arc(PAD + pts[k].x * pitch, PAD + pts[k].y * pitch, cell * 0.5 * (0.95 - 0.42 * t), 0, Math.PI * 2);
          ctx.fill();
        }
        // head
        const hx = PAD + pts[0].x * pitch;
        const hy = PAD + pts[0].y * pitch;
        const a = engine.angle;
        const fx = Math.cos(a);
        const fy = Math.sin(a);
        const px = -fy;
        const py = fx;
        const c = cell;
        const grad = ctx.createRadialGradient(hx - fx * c * 0.15, hy - fy * c * 0.2, c * 0.1, hx, hy, c * 0.7);
        grad.addColorStop(0, "#f9a8d4");
        grad.addColorStop(1, "#ec4899");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hx, hy, c * 0.64, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // tongue (when it just ate, and a little flick now and then)
        if (engine.time - engine.lastEatTime < 0.4 || now % 2800 < 260) {
          const bx = hx + fx * c * 0.62;
          const by = hy + fy * c * 0.62;
          const tx = bx + fx * c * 0.42;
          const ty = by + fy * c * 0.42;
          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = Math.max(1.4, c * 0.1);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(tx, ty);
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx + (fx + px * 0.7) * c * 0.16, ty + (fy + py * 0.7) * c * 0.16);
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx + (fx - px * 0.7) * c * 0.16, ty + (fy - py * 0.7) * c * 0.16);
          ctx.stroke();
        }

        // cheeks
        ctx.fillStyle = "rgba(251,113,133,0.55)";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(hx + px * side * c * 0.42 - fx * c * 0.02, hy + py * side * c * 0.42 - fy * c * 0.02, c * 0.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // eyes: look where the snake goes, blink every few seconds
        const blink = now % 3600 < 140;
        const happy = engine.time - engine.lastEatTime < 0.3;
        for (const side of [-1, 1]) {
          const ex = hx + fx * c * 0.16 + px * side * c * 0.26;
          const ey = hy + fy * c * 0.16 + py * side * c * 0.26;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(ex, ey, c * 0.2, blink ? c * 0.03 : c * 0.2, a, 0, Math.PI * 2);
          ctx.fill();
          if (!blink) {
            ctx.fillStyle = "#1a1025";
            ctx.beginPath();
            ctx.arc(ex + fx * c * 0.07, ey + fy * c * 0.07, c * (happy ? 0.12 : 0.1), 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(ex + fx * c * 0.07 - c * 0.035, ey + fy * c * 0.07 - c * 0.035, c * 0.035, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // neon sparks
      const parts = particlesRef.current;
      if (parts.length) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const p of parts) {
          ctx.globalAlpha = Math.max(0, p.life / p.max);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const drawNow = () => draw(performance.now());
    drawRef.current = drawNow;

    // ----- loop (only while visible, not paused, not reduced motion) -----
    let raf = 0;
    let last = 0;
    const sync = () => {
      if (engine.eatenCount !== shownEaten) {
        shownEaten = engine.eatenCount;
        setEaten(shownEaten);
      }
      if (engine.phase !== shownPhase) {
        shownPhase = engine.phase;
        setPhase(engine.phase);
      }
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!pausedRef.current) {
        engine.speed = speedRef.current;
        engine.update(dt);
        if (engine.events.length) {
          for (const e of engine.events) spawn(e.x, e.y, e.level);
          engine.events = [];
        }
        const parts = particlesRef.current;
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          p.life -= dt;
          if (p.life <= 0) {
            parts.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 70 * dt;
        }
      }
      draw(t);
      sync();
    };
    const start = () => {
      if (raf || reduced) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    drawNow();
    const first = setTimeout(sync, 0);

    const ro = new ResizeObserver(() => {
      resize();
      drawNow();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) start();
        else stop();
      },
      { threshold: 0.1 },
    );
    io.observe(wrap);

    // ----- keyboard (play mode only) -----
    const onKey = (e: KeyboardEvent) => {
      if (modeRef.current !== "play" || !visibleRef.current) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      let dir: [number, number] | null = null;
      if (k === "arrowup" || k === "w") dir = [0, -1];
      else if (k === "arrowdown" || k === "s") dir = [0, 1];
      else if (k === "arrowleft" || k === "a") dir = [-1, 0];
      else if (k === "arrowright" || k === "d") dir = [1, 0];
      if (dir) {
        e.preventDefault();
        engine.setDirection(dir[0], dir[1]);
        sync();
      } else if (k === "escape") {
        modeRef.current = "ai";
        engine.reset("ai");
        particlesRef.current = [];
        setModeState("ai");
        sync();
        drawNow();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      clearTimeout(first);
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("keydown", onKey);
      drawRef.current = null;
      engineRef.current = null;
    };
  }, [viewLevels, viewCols, reduced]);

  // ----- Controls -----
  const redraw = () => drawRef.current?.();

  const chooseMode = (next: SnakeMode) => {
    const engine = engineRef.current;
    if (!engine || modeRef.current === next) return;
    modeRef.current = next;
    engine.reset(next);
    particlesRef.current = [];
    pausedRef.current = false;
    setPausedState(false);
    setModeState(next);
    setEaten(0);
    setPhase(engine.phase);
    redraw();
  };

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPausedState(pausedRef.current);
    redraw();
  };

  const toggleSpeed = () => {
    const next = speedRef.current === 1 ? 2 : 1;
    speedRef.current = next;
    setSpeedState(next);
    if (engineRef.current) engineRef.current.speed = next;
  };

  const resetGame = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.reset(modeRef.current);
    particlesRef.current = [];
    pausedRef.current = false;
    setPausedState(false);
    setEaten(0);
    setPhase(engine.phase);
    redraw();
  };

  const steer = (dx: number, dy: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setDirection(dx, dy);
    setPhase(engine.phase);
  };

  // ----- Pointer: hover tooltip (mouse) and swipe (play mode) -----
  const cellAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pitch = (rect.width - PAD * 2) / viewCols;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor((x - PAD) / pitch);
    const row = Math.floor((y - PAD) / pitch);
    if (col < 0 || col >= viewCols || row < 0 || row > 6) return { index: -1, x, y };
    return { index: col * 7 + row, x, y };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse") {
      const { index, x, y } = cellAt(e);
      const valid = index >= 0 && viewLevels[index] >= 0;
      const idx = valid ? index : -1;
      if (idx !== hoverRef.current) {
        hoverRef.current = idx;
        redraw();
      }
      if (idx >= 0) {
        const dayIndex = startCol * 7 + idx - grid.firstDow;
        const date = new Date(`${firstDate}T00:00:00Z`);
        date.setUTCDate(date.getUTCDate() + dayIndex);
        const n = counts[dayIndex] ?? 0;
        const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
        setTip({ x, y, text: `${n} contribution${n === 1 ? "" : "s"} on ${label}` });
      } else setTip(null);
    }
    if (mode === "play" && swipeRef.current && e.pointerType !== "mouse") {
      const dx = e.clientX - swipeRef.current.x;
      const dy = e.clientY - swipeRef.current.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
        if (Math.abs(dx) > Math.abs(dy)) steer(dx > 0 ? 1 : -1, 0);
        else steer(0, dy > 0 ? 1 : -1);
        swipeRef.current = { x: e.clientX, y: e.clientY };
      }
    }
  };

  const onPointerLeave = () => {
    if (hoverRef.current !== -1) {
      hoverRef.current = -1;
      redraw();
    }
    setTip(null);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode === "play" && e.pointerType !== "mouse") {
      swipeRef.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onPointerUp = () => {
    swipeRef.current = null;
  };

  // Legend: "0", "1–3", "4–9", "10–19", "20+" (from levelMin)
  const range = (from: number, to: number) => (to - 1 > from ? `${from}–${to - 1}` : `${from}`);
  const legendItems = [
    { color: LEVEL_COLORS[0], label: "0" },
    { color: LEVEL_COLORS[1], label: range(levelMin[0], levelMin[1]) },
    { color: LEVEL_COLORS[2], label: range(levelMin[1], levelMin[2]) },
    { color: LEVEL_COLORS[3], label: range(levelMin[2], levelMin[3]) },
    { color: LEVEL_COLORS[4], label: `${levelMin[3]}+` },
  ];

  const pct = totalColored > 0 ? Math.min(100, Math.round((eaten / totalColored) * 100)) : 0;
  const playing = mode === "play";
  const status = playing
    ? phase === "won"
      ? `Cleared! You ate all ${totalColored} squares. Press Reset to play again.`
      : phase === "ready"
        ? "Play mode. Press an arrow key or W A S D, swipe, or use the D-pad to start. Escape leaves play mode."
        : "Play mode on."
    : "AI mode: the snake hunts the coloured squares by itself.";

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b0614] shadow-2xl shadow-pink-500/10 overflow-hidden">
      {/* thin progress bar: how many coloured squares are eaten */}
      <div className="h-0.75 w-full bg-white/5" aria-hidden>
        <div
          className="h-full bg-linear-to-r from-pink-500 to-fuchsia-500 transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* terminal title bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/10 bg-white/3">
        <span className="flex gap-1.5" aria-hidden>
          <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
          <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
          <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        </span>

      </div>

      {/* stats */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-4 text-sm">
        <p className="text-slate-300">
          <strong className="text-lg font-extrabold text-strong">{total}</strong> contributions in the last year
        </p>
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Active &middot; {activeDays} active days
        </span>
        <a
          href={githubHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-pink-400"
        >
          @{user} <ExternalLink size={12} aria-hidden />
          <span className="sr-only"> on GitHub (opens in a new tab)</span>
        </a>
      </div>

      {/* controls */}
      {!reduced && (
        <div className="flex flex-wrap items-center gap-2 px-4 pt-4" role="toolbar" aria-label="Snake controls">
          <div className="inline-flex gap-1" role="group" aria-label="Mode">
            <button
              type="button"
              aria-pressed={!playing}
              onClick={() => chooseMode("ai")}
              className={`${toolbarBtn} ${!playing ? toolbarOn : toolbarIdle}`}
            >
              <Bot size={14} aria-hidden /> AI
            </button>
            <button
              type="button"
              aria-pressed={playing}
              onClick={() => chooseMode("play")}
              className={`${toolbarBtn} ${playing ? toolbarOn : toolbarIdle}`}
            >
              <Gamepad2 size={14} aria-hidden /> Play
            </button>
          </div>
          <button
            type="button"
            onClick={togglePause}
            aria-label={paused ? "Resume the animation" : "Pause the animation"}
            className={`${toolbarBtn} ${toolbarIdle}`}
          >
            {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
            <span className="hidden xs:inline">{paused ? "Play" : "Pause"}</span>
          </button>
          <button
            type="button"
            onClick={toggleSpeed}
            aria-label={`Speed ${speed}x. Press to change to ${speed === 1 ? 2 : 1}x`}
            className={`${toolbarBtn} ${toolbarIdle} min-w-12`}
          >
            {speed}x
          </button>
          <button type="button" onClick={resetGame} aria-label="Reset" className={`${toolbarBtn} ${toolbarIdle}`}>
            <RotateCcw size={14} aria-hidden />
            <span className="hidden xs:inline">Reset</span>
          </button>
          <span className="ml-auto rounded-full border border-pink-500/40 bg-pink-500/10 px-3 py-1.5 text-xs font-bold text-pink-200 tabular-nums">
            Eaten: {eaten} / {totalColored}
          </span>
        </div>
      )}

      {/* graph */}
      <div className="px-4 pt-4 pb-3">
        <div
          ref={wrapRef}
          className="relative w-full"
          // reserves the height of the graph before the canvas is drawn, so the page does not jump
          style={{ aspectRatio: `${viewCols} / 7.6` }}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`GitHub contribution graph for ${user}: ${total} contributions in the last year${
              mobile ? ", showing the latest 22 weeks" : ""
            }`}
            className="block"
            style={{ touchAction: playing ? "none" : "auto" }}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />

          {tip && (
            <div
              aria-hidden
              className="pointer-events-none absolute z-10 whitespace-nowrap rounded-md border border-white/15 bg-black/85 px-2.5 py-1 text-xs text-white shadow-lg"
              style={{
                left: Math.max(70, Math.min(tip.x, wrapW - 70)),
                top: tip.y - 10,
                transform: "translate(-50%, -100%)",
              }}
            >
              {tip.text}
            </div>
          )}

          {/* D-pad for phones in play mode */}
          {playing && (touch || mobile) && !reduced && (
            <div className="absolute bottom-2 right-2 grid grid-cols-3 gap-1 opacity-80" role="group" aria-label="Steer the snake">
              {[
                { label: "Up", dx: 0, dy: -1, pos: "col-start-2 row-start-1", Icon: ChevronUp },
                { label: "Left", dx: -1, dy: 0, pos: "col-start-1 row-start-2", Icon: ChevronLeft },
                { label: "Right", dx: 1, dy: 0, pos: "col-start-3 row-start-2", Icon: ChevronRight },
                { label: "Down", dx: 0, dy: 1, pos: "col-start-2 row-start-3", Icon: ChevronDown },
              ].map(({ label, dx, dy, pos, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => steer(dx, dy)}
                  className={`${pos} flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/55 text-white backdrop-blur-sm active:scale-90 active:bg-pink-500/50 touch-manipulation`}
                >
                  <Icon size={20} aria-hidden />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            {reduced
              ? "Animation is off because your device asks for reduced motion."
              : playing
                ? "Arrow keys / WASD, swipe or D-pad. Esc to leave play mode."
                : "The snake hunts the coloured squares by itself."}
          </p>
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1.5" aria-hidden>
            <span>Per day:</span>
            {legendItems.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-[3px]" style={{ background: item.color }} />
                {item.label}
              </span>
            ))}
          </span>
          <span className="sr-only">
            Colours by contributions per day: {legendItems.map((i) => `${i.label}`).join(", ")}.
          </span>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
