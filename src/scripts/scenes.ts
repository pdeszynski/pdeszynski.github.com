/** The physics of each page section. Coordinates are CSS pixels. */
export interface Mass { readonly x: number; readonly y: number; readonly r: number }
export interface View { readonly w: number; readonly h: number; readonly narrow: boolean; readonly well: number; readonly progress: number }
export type Vec = [number, number];
type Scene = {
  readonly masses: (v: View) => readonly Mass[];
  readonly flow: (x: number, y: number, i: number, v: View, m: readonly Mass[]) => Vec;
};

export const MASS_COUNT = 4;
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const smooth = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hash = (i: number) => ((i * 2654435761) >>> 0) / 4294967296;
const alone = (m: Mass): Mass[] => [m, ...Array.from({ length: MASS_COUNT - 1 }, () => ({ ...m, r: 0 }))];

/** Share of trails that fail review and burn out. */
export const isRejected = (i: number) => i % 5 === 0;
/** Position along the review stream, 0 to 1. */
export const along = (x: number, y: number, v: View) => (v.narrow ? y / v.h : x / v.w);

/** How far the visitor has scrolled through brief, split, review, ship: 0 to 4. */
const stage = (v: View) => v.progress * 4;
export const isBurning = (i: number, x: number, y: number, v: View) =>
  isRejected(i) && stage(v) > 1.9 && along(x, y, v) > 0.56;

const opening: Scene = {
  masses: (v) =>
    alone(v.narrow ? { x: v.w * 0.64, y: v.h * 0.27, r: v.w * 0.2 } : { x: v.w * 0.7, y: v.h * 0.46, r: Math.min(v.w * 0.105, v.h * 0.2) }),
  flow: (x, y, _i, _v, [m]) => {
    const dx = m!.x - x, dy = m!.y - y, d = Math.hypot(dx, dy) || 1;
    const g = Math.min(1.5, ((m!.r * 1.35) / d) ** 1.6);
    const past = smooth(m!.x, m!.x + m!.r * 2, x);
    const lift = -0.35 * past * smooth(m!.y - m!.r * 2, m!.y + m!.r * 2, y);
    return [1 + (g * (dx * 0.75 + dy * 0.4)) / d, lift + (g * (dy * 0.75 * (1 - past * 0.75) - dx * 0.4)) / d];
  },
};

const process: Scene = {
  masses: (v) =>
    alone(v.narrow ? { x: v.w * 0.82, y: v.h * 0.93, r: v.w * 0.09 * smooth(2.6, 3.4, stage(v)) } : { x: v.w * 0.93, y: v.h * 0.5, r: v.h * 0.1 * smooth(2.6, 3.4, stage(v)) }),
  flow: (x, y, i, v) => {
    const opened = smooth(0.9, 1.6, stage(v)), merged = smooth(2.8, 3.5, stage(v));
    const u = along(x, y, v);
    const across = v.narrow ? x / v.w : y / v.h;
    const centre = v.narrow ? 0.82 : 0.5;
    const lane = (((i % 7) - 3) / 3) * (v.narrow ? 0.13 : 0.17);
    const split = opened * smooth(0.18, 0.42, u) * (1 - merged * smooth(0.68, 0.9, u));
    const target = centre + lane * split + (hash(i) - 0.5) * 0.035;
    const burnt = isBurning(i, x, y, v);
    const f = burnt ? 0.5 : 1.1;
    const s = burnt ? 0.9 : clamp((target - across) * 9, -1.3, 1.3);
    return v.narrow ? [s, f] : [f, s];
  },
};

const SPOTS = [[0.74, 0.27], [0.88, 0.5], [0.7, 0.66], [0.87, 0.82]] as const;
const SPOTS_NARROW = [[0.2, 0.15], [0.42, 0.2], [0.64, 0.13], [0.85, 0.2]] as const;
const services: Scene = {
  masses: (v) =>
    (v.narrow ? SPOTS_NARROW : SPOTS).map(([x, y], k) => ({
      x: x * v.w, y: y * v.h, r: Math.min(v.w, v.h) * (k === v.well ? 0.115 : 0.03),
    })),
  flow: (x, y, _i, v, masses) => {
    const m = masses[v.well]!;
    const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 1;
    const pull = d > m.r * 2.2 ? 0.8 : 0.22;
    return [(dx * pull - dy * 0.85) / d, (dy * pull + dx * 0.85) / d];
  },
};

export const orbitRadius = (i: number, m: Mass) => m.r * (1.15 + hash(i) * 2);

const orbit: Scene = {
  masses: (v) => alone(v.narrow ? { x: v.w * 0.5, y: v.h * 0.24, r: v.w * 0.16 } : { x: v.w * 0.27, y: v.h * 0.5, r: v.h * 0.17 }),
  flow: (x, y, i, _v, [m]) => {
    const dx = m!.x - x, dy = m!.y - y, d = Math.hypot(dx, dy) || 1;
    const k = clamp((d - orbitRadius(i, m!)) / 260, -1, 1);
    return [(dx * k * 0.5 - dy * 0.5) / d, (dy * k * 0.5 + dx * 0.5) / d];
  },
};

const collapse: Scene = {
  masses: (v) => alone({ x: v.w * 0.5, y: v.h * 0.5, r: Math.hypot(v.w, v.h) * 0.62 }),
  flow: (x, y, _i, _v, [m]) => {
    const dx = m!.x - x, dy = m!.y - y, d = Math.hypot(dx, dy) || 1;
    return [(dx * 1.6) / d, (dy * 1.6) / d];
  },
};

export const SCENES: readonly Scene[] = [opening, process, services, orbit, collapse];
