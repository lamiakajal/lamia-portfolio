// ==========================================
// Snake engine (no screen code here, only the moving and eating rules)
// Used by src/components/ui/ContributionSnake.tsx, which draws it on a <canvas>.
//
// The graph is a grid: every WEEK is a column and every day of the week a row (7 rows).
// A square is identified by its index:  index = column * 7 + row.
// Positions are in "square units": the centre of the square in column 2, row 3 is (2.5, 3.5).
//
// Two modes:
//   "ai"   : the snake hunts the coloured squares by itself. It rushes over empty squares and
//            slows down on coloured ones. When everything is eaten, it rests, the squares grow
//            back and a new random hunt starts.
//   "play" : the visitor steers with setDirection(). The snake waits for the first key press,
//            stops at the edge of the graph and the game is "won" when every coloured square is eaten.
// ==========================================

export type SnakeMode = "ai" | "play";
export type SnakePhase = "ready" | "run" | "hold" | "gap" | "won";

export interface Vec {
  x: number;
  y: number;
}

export interface EatEvent {
  index: number;
  x: number;
  y: number;
  level: number;
}

// Seconds the snake needs to cross one square (at 1x speed)
const COLOR_STEP = 0.16; // a coloured square (it eats here)
const EMPTY_STEP = 0.026; // an empty square (it rushes over it)
const PLAY_STEP = 0.11; // every square in play mode
const HOLD_SECONDS = 1.6; // rest when everything is eaten (AI mode)
const GAP_SECONDS = 0.9; // pause while the squares grow back (AI mode)
const EATEN_LEVEL = 0.12; // how faint an eaten square gets (0 = invisible, 1 = normal)

export class SnakeEngine {
  readonly cols: number;
  readonly cellCount: number;
  /** -1 = there is no square here, 0 = no activity, 1 to 4 = activity level */
  readonly levels: number[];

  mode: SnakeMode = "ai";
  /** 1 or 2 */
  speed = 1;
  phase: SnakePhase = "run";

  /** 1 = an eaten/hidden square is visible again, EATEN_LEVEL = eaten (smoothly animated) */
  readonly vis: Float32Array;
  readonly eaten: Uint8Array;
  eatenCount = 0;
  /** How many coloured squares there are */
  total = 0;

  head: Vec = { x: 0.5, y: 0.5 };
  /** Direction the snake looks in (radians) */
  angle = 0;
  /** Squares eaten since the last time the renderer asked (the renderer empties this list) */
  events: EatEvent[] = [];
  time = 0;
  lastEatTime = -10;
  /** Time at which the current run started (the renderer fades the snake in) */
  runStart = 0;

  private cur = 0;
  private nxt = 0;
  private p = 0;
  private stepDur = EMPTY_STEP;
  private route: number[] = [];
  private ptr = 0;
  private dir = { dx: 1, dy: 0 };
  private pending: { dx: number; dy: number } | null = null;
  private started = false;
  private trail: Vec[] = [];
  private phaseT = 0;
  private readonly rnd: () => number;

  constructor(levels: number[], cols: number, rnd: () => number = Math.random) {
    this.levels = levels;
    this.cols = cols;
    this.cellCount = cols * 7;
    this.rnd = rnd;
    this.vis = new Float32Array(this.cellCount).fill(1);
    this.eaten = new Uint8Array(this.cellCount);
    this.total = levels.filter((l) => l > 0).length;
    this.reset("ai");
  }

  private col = (i: number) => Math.floor(i / 7);
  private row = (i: number) => i % 7;
  private exists = (i: number) => i >= 0 && i < this.cellCount && this.levels[i] >= 0;
  private colored = (i: number) => i >= 0 && i < this.cellCount && this.levels[i] > 0;

  private setHead(i: number) {
    this.head = { x: this.col(i) + 0.5, y: this.row(i) + 0.5 };
  }

  /** 0 to 1 while the squares grow back after an AI run (the renderer fades the snake out) */
  get gapProgress(): number {
    return this.phase === "gap" ? Math.min(1, this.phaseT / GAP_SECONDS) : 0;
  }

  /** Start again. Pass a mode to switch AI / Play. */
  reset(mode: SnakeMode = this.mode) {
    this.mode = mode;
    this.runStart = this.time;
    this.eaten.fill(0);
    this.eatenCount = 0;
    this.events = [];
    this.phaseT = 0;
    this.p = 0;
    this.pending = null;
    this.dir = { dx: 1, dy: 0 };
    this.started = false;

    if (mode === "ai") {
      this.route = this.buildRoute();
      this.ptr = 0;
      this.cur = this.route[0];
      this.nxt = this.cur;
      this.phase = "run";
      this.setHead(this.cur);
      this.trail = [{ ...this.head }];
      this.arrive(this.cur);
    } else {
      this.route = [];
      const col = Math.floor(this.cols / 2);
      this.cur = Math.min(this.cellCount - 1, col * 7 + 3);
      this.nxt = this.cur;
      this.phase = "ready";
      this.setHead(this.cur);
      this.trail = [{ ...this.head }];
      this.angle = 0;
    }
  }

  /** Steer the snake (play mode). dx, dy are -1, 0 or 1 (for example left = -1, 0). */
  setDirection(dx: number, dy: number) {
    if (this.mode !== "play") return;
    if ((dx === 0) === (dy === 0)) return; // exactly one of them must be set
    this.pending = { dx, dy };
    this.started = true;
    if (this.phase === "ready") this.phase = "run";
  }

  /** A random hunt: go to one of the 3 nearest coloured squares, over and over. */
  private buildRoute(): number[] {
    const all: number[] = [];
    for (let i = 0; i < this.cellCount; i++) if (this.exists(i)) all.push(i);
    const targets = new Set<number>(all.filter((i) => this.colored(i)));
    let cur = all[Math.floor(this.rnd() * all.length)];
    const route = [cur];
    targets.delete(cur);

    if (targets.size === 0) {
      // nothing to eat: just wander a little
      let x = this.col(cur);
      let y = this.row(cur);
      for (let n = 0; n < 60; n++) {
        // always a real step to a neighbouring square (turn around at the edge)
        const sign = this.rnd() < 0.5 ? -1 : 1;
        if (this.rnd() < 0.5) {
          const nx = x + sign;
          x = nx < 0 || nx >= this.cols ? x - sign : nx;
        } else {
          const ny = y + sign;
          y = ny < 0 || ny > 6 ? y - sign : ny;
        }
        route.push(x * 7 + y);
      }
      return route;
    }

    while (targets.size > 0) {
      const cc = this.col(cur);
      const cr = this.row(cur);
      const nearest = [...targets]
        .map((t) => ({ t, d: Math.abs(this.col(t) - cc) + Math.abs(this.row(t) - cr) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      const pick = nearest[Math.floor(this.rnd() * nearest.length)].t;

      // walk there, mixing sideways and up/down steps at random
      let x = cc;
      let y = cr;
      const tx = this.col(pick);
      const ty = this.row(pick);
      while (x !== tx || y !== ty) {
        const dx = Math.abs(tx - x);
        const dy = Math.abs(ty - y);
        if (dy === 0 || (dx > 0 && this.rnd() < dx / (dx + dy))) x += tx > x ? 1 : -1;
        else y += ty > y ? 1 : -1;
        const idx = x * 7 + y;
        route.push(idx);
        targets.delete(idx); // coloured squares crossed on the way are eaten too
      }
      cur = pick;
    }
    return route;
  }

  private arrive(i: number) {
    if (this.colored(i) && !this.eaten[i]) {
      this.eaten[i] = 1;
      this.eatenCount++;
      this.lastEatTime = this.time;
      this.events.push({ index: i, x: this.col(i) + 0.5, y: this.row(i) + 0.5, level: this.levels[i] });
      if (this.mode === "play" && this.eatenCount >= this.total) this.phase = "won";
    }
  }

  /** Decide where to go next. Returns false when the snake has to wait. */
  private pickNext(): boolean {
    if (this.mode === "ai") {
      if (this.ptr + 1 < this.route.length) {
        this.ptr++;
        this.p = 0;
        this.nxt = this.route[this.ptr];
        this.stepDur = this.colored(this.nxt) && !this.eaten[this.nxt] ? COLOR_STEP : EMPTY_STEP;
        return true;
      }
      this.phase = "hold";
      this.phaseT = 0;
      return false;
    }

    // play mode
    if (!this.started || this.phase === "won") return false;
    const tryDir = (d: { dx: number; dy: number }) => {
      const c = this.col(this.cur) + d.dx;
      const r = this.row(this.cur) + d.dy;
      if (c < 0 || c >= this.cols || r < 0 || r > 6) return -1;
      return c * 7 + r;
    };
    let next = this.pending ? tryDir(this.pending) : -1;
    if (next >= 0 && this.pending) {
      this.dir = this.pending;
      this.pending = null;
    } else {
      next = tryDir(this.dir);
    }
    if (next < 0) return false; // wall: wait for a new direction
    this.nxt = next;
    this.p = 0;
    this.stepDur = PLAY_STEP;
    return true;
  }

  private advance(dt: number) {
    let remaining = dt * this.speed;
    let guard = 0;
    while (remaining > 1e-9 && guard++ < 64) {
      if (this.cur === this.nxt) {
        if (!this.pickNext()) break;
      }
      const need = (1 - this.p) * this.stepDur;
      if (remaining < need) {
        this.p += remaining / this.stepDur;
        remaining = 0;
      } else {
        remaining -= need;
        this.cur = this.nxt;
        this.p = 0;
        this.arrive(this.cur);
      }
    }

    // exact position, heading and trail
    const a = { x: this.col(this.cur) + 0.5, y: this.row(this.cur) + 0.5 };
    const b = { x: this.col(this.nxt) + 0.5, y: this.row(this.nxt) + 0.5 };
    this.head = { x: a.x + (b.x - a.x) * this.p, y: a.y + (b.y - a.y) * this.p };
    if (this.cur !== this.nxt) {
      const target = Math.atan2(b.y - a.y, b.x - a.x);
      let diff = target - this.angle;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      this.angle += diff * Math.min(1, dt * 16);
    }
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(this.head.x - last.x, this.head.y - last.y) >= 0.06) {
      this.trail.push({ ...this.head });
      if (this.trail.length > 400) this.trail.shift();
    }
  }

  /** Move the whole simulation forward by `dt` seconds. */
  update(dt: number) {
    dt = Math.min(dt, 0.05);
    this.time += dt;

    // smooth fade of eaten / regrown squares
    const k = Math.min(1, dt * 10);
    for (let i = 0; i < this.cellCount; i++) {
      const target = this.eaten[i] ? EATEN_LEVEL : 1;
      this.vis[i] += (target - this.vis[i]) * k;
    }

    if (this.phase === "run" || this.phase === "ready") {
      if (this.mode === "ai" || this.started) this.advance(dt);
    }
    if (this.phase === "hold") {
      this.phaseT += dt;
      if (this.phaseT >= HOLD_SECONDS) {
        this.eaten.fill(0);
        this.eatenCount = 0;
        this.phase = "gap";
        this.phaseT = 0;
      }
    } else if (this.phase === "gap") {
      this.phaseT += dt;
      if (this.phaseT >= GAP_SECONDS) this.reset("ai");
    }
  }

  /** Points of the snake's body, head first, `spacing` squares apart (follows the path the head took). */
  bodyPoints(count: number, spacing: number): Vec[] {
    const pts: Vec[] = [{ x: this.head.x, y: this.head.y }];
    let prev: Vec = this.head;
    let acc = 0;
    let i = this.trail.length - 1;
    let guard = 0;
    while (pts.length < count && i >= 0 && guard++ < 5000) {
      const q = this.trail[i];
      const seg = Math.hypot(prev.x - q.x, prev.y - q.y);
      const need = spacing - acc;
      if (seg >= need && seg > 0) {
        const t = need / seg;
        const point = { x: prev.x + (q.x - prev.x) * t, y: prev.y + (q.y - prev.y) * t };
        pts.push(point);
        prev = point;
        acc = 0;
      } else {
        acc += seg;
        prev = q;
        i--;
      }
    }
    const tail = pts[pts.length - 1];
    while (pts.length < count) pts.push({ x: tail.x, y: tail.y });
    return pts;
  }
}
