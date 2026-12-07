import { guttersBeside, type Gutter } from "../lib/gutters";
import { clamp } from "./scenes";

const COLOURS = ["rgb(223,230,225)", "rgb(91,157,255)", "rgb(240,80,60)"] as const;
const OPACITY = [0.34, 0.7, 0.7] as const;
const WIDTHS = [0.8, 1.2, 1.2] as const;
const TAIL = 130;
const TAIL_BANDS = 6;
const AREA_PER_TRAIL = 8500;
const MASS_RADIUS = 9;
/** Trails start parting this far from the mass's centre. */
const BEND_RADIUS = 30;
/** Trails steer back inward this close to a gutter's edge. */
const SHORE = 90;
const PULL_RADIUS = 130;
const FRAME_MS = 1000 / 60;
const WARM_UP = 240;

interface Trail { gutter: Gutter; x: number; y: number; speed: number; phase: number; colour: number; tail: Float32Array }

const colourOf = (i: number) => (i % 23 === 11 ? 2 : i % 9 === 4 ? 1 : 0);

/**
 * A few thin trails running down the margins beside an article. A small mass
 * sinks with reading progress and the trails part around it. Trails are
 * updated in place to avoid allocating on every frame.
 */
export function createMarginField(canvas: HTMLCanvasElement, article: HTMLElement) {
  const ink = canvas.getContext("2d")!;
  let w = 0, h = 0, gutters: readonly Gutter[] = [], trails: Trail[] = [];
  let mass = { x: 0, y: 0 };
  let pointer: { x: number; y: number } | null = null;
  let frame = 0, last = 0;

  const massGoal = () => {
    const room = document.documentElement.scrollHeight - h;
    return h * (0.2 + 0.68 * (room > 0 ? clamp(scrollY / room) : 0));
  };

  const place = (t: Trail, y: number) => {
    const inset = 12;
    t.x = t.gutter.from + inset + Math.random() * (t.gutter.to - t.gutter.from - inset * 2);
    t.y = y;
    for (let k = 0; k < TAIL; k++) { t.tail[k * 2] = t.x; t.tail[k * 2 + 1] = t.y; }
  };

  const advance = (t: Trail, dt: number) => {
    const dx = t.x - mass.x, dy = t.y - mass.y, d2 = Math.max(dx * dx + dy * dy, 1);
    // Ideal flow around a cylinder, running down the page.
    const bend = Math.min(1, BEND_RADIUS ** 2 / d2) / d2;
    let vx = -2 * t.speed * bend * dx * dy + Math.sin(t.y * 0.008 + t.x * 0.006 + t.phase) * 0.4;
    let vy = t.speed * (1 - bend * (dy * dy - dx * dx));
    if (d2 < BEND_RADIUS ** 2) { const d = Math.sqrt(d2); vx += (dx || 1) / d; vy += (dy / d) * 0.3 + t.speed * 0.3; }
    if (pointer) {
      const px = pointer.x - t.x, py = pointer.y - t.y, d = Math.hypot(px, py) || 1;
      if (d < PULL_RADIUS) { const g = (1 - d / PULL_RADIUS) * 0.5; vx += (g * (px * 0.5 - py)) / d; vy += (g * (py * 0.5 + px)) / d; }
    }
    const shore = Math.min(SHORE, (t.gutter.to - t.gutter.from) / 3);
    vx += 0.65 * (clamp(1 - (t.x - t.gutter.from) / shore) - clamp(1 - (t.gutter.to - t.x) / shore));
    t.x = clamp(t.x + vx * dt, t.gutter.from + 2, t.gutter.to - 2);
    t.y += vy * dt;
    t.tail.copyWithin(2, 0, (TAIL - 1) * 2);
    t.tail[0] = t.x; t.tail[1] = t.y;
    if (t.tail[TAIL * 2 - 1]! > h + 10) place(t, -10 - Math.random() * 60);
  };

  const draw = () => {
    ink.clearRect(0, 0, w, h);
    const span = Math.floor((TAIL - 1) / TAIL_BANDS);
    for (let band = 0; band < TAIL_BANDS; band++) {
      const paths = COLOURS.map(() => new Path2D());
      for (const t of trails) {
        const path = paths[t.colour]!;
        for (let k = band * span; k <= (band + 1) * span; k++) {
          if (k === band * span) path.moveTo(t.tail[k * 2]!, t.tail[k * 2 + 1]!);
          else path.lineTo(t.tail[k * 2]!, t.tail[k * 2 + 1]!);
        }
      }
      paths.forEach((path, c) => {
        ink.globalAlpha = OPACITY[c]! * (1 - band / TAIL_BANDS);
        ink.strokeStyle = COLOURS[c]!;
        ink.lineWidth = WIDTHS[c]!;
        ink.stroke(path);
      });
    }
    ink.globalAlpha = 1;
    if (!gutters.length) return;
    ink.fillStyle = "#080a09";
    ink.beginPath();
    ink.arc(mass.x, mass.y, MASS_RADIUS, 0, Math.PI * 2);
    ink.fill();
  };

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    if (now - last < 12) return;
    const dt = last ? Math.min((now - last) / FRAME_MS, 3) : 1;
    last = now;
    mass.y += (massGoal() - mass.y) * 0.08 * dt;
    for (const t of trails) advance(t, dt);
    draw();
  };

  const resize = () => {
    const width = document.documentElement.clientWidth;
    if (width === w && Math.abs(innerHeight - h) < 120) return;
    w = width; h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ink.setTransform(dpr, 0, 0, dpr, 0, 0);

    const column = article.getBoundingClientRect();
    gutters = guttersBeside(column.left, column.right, w);
    // Beyond the widest code block, so code never covers the mass.
    const wide = article.parentElement!.getBoundingClientRect();
    const edge = parseFloat(getComputedStyle(article.parentElement!).paddingRight);
    mass = { x: Math.min((wide.right - edge + w) / 2, w - 18), y: massGoal() };

    trails = [];
    for (const gutter of gutters) {
      const n = Math.round(clamp(((gutter.to - gutter.from) * h) / AREA_PER_TRAIL, 6, 80));
      for (let i = 0; i < n; i++) {
        const t: Trail = { gutter, x: 0, y: 0, speed: 0.45 + Math.random() * 0.65, phase: Math.random() * 0.9, colour: colourOf(trails.length), tail: new Float32Array(TAIL * 2) };
        place(t, Math.random() * h);
        trails.push(t);
      }
    }
    for (let n = 0; n < WARM_UP; n++) for (const t of trails) advance(t, 1);
    draw();
  };

  return {
    resize,
    get visible() { return gutters.length > 0; },
    setPointer(p: { x: number; y: number } | null) { pointer = p; },
    start() { if (!frame && gutters.length) { last = 0; frame = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(frame); frame = 0; },
  };
}
