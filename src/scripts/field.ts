import { clamp, isBurning, MASS_COUNT, orbitRadius, SCENES, smooth, type Mass, type Vec, type View } from "./scenes";

const GROUND = "35,43,40";
const COLOURS = ["rgba(223,230,225,.55)", "rgba(91,157,255,.95)", "rgba(240,80,60,.95)"] as const;
const WIDTHS = [0.8, 1.5, 1.6] as const;
const PULL_RADIUS = 260;
const REVIEW_SCENE = 1;
const LAUNCH_MS = 2600;
const LAUNCH_STREAKS = 420;
const ORBIT_SCENE = 3;
const STILL_STEPS = 340;
const STILL_SHARE = 5;
/** A stronger wipe now and then clears the residue 8-bit fading leaves. */
const WIPE_EVERY = 10;

/**
 * Runs the particle field. Particle state lives in typed arrays that are
 * updated in place, because allocating thousands of objects a frame stutters.
 */
export function createField(trails: HTMLCanvasElement, masses: HTMLCanvasElement) {
  const ink = trails.getContext("2d", { alpha: false })!;
  const body = masses.getContext("2d")!;
  let view: View = { w: 0, h: 0, narrow: false, well: 0, progress: 0 };
  let count = 0;
  let px = new Float32Array(), py = new Float32Array(), vx = new Float32Array(), vy = new Float32Array(), life = new Float32Array();
  let scene = 0, shown = 0;
  let pointer: Vec | null = null;
  let launched: { x: number; y: number; at: number } | null = null;
  let shock = { x: 0, y: 0, power: 0 };
  let current: Mass[] = [];
  let frame = 0, last = 0, ticks = 0;

  const spawn = (i: number, anywhere = false) => {
    const { w, h, narrow } = view;
    const s = Math.round(shown);
    const scatter = anywhere || s >= 3 || (s === 2 && Math.random() < 0.5) || (s === 0 && Math.random() < 0.25);
    const hub = current[0];
    if (s === ORBIT_SCENE && hub) {
      const angle = Math.random() * Math.PI * 2, r = orbitRadius(i, hub);
      px[i] = hub.x + Math.cos(angle) * r; py[i] = hub.y + Math.sin(angle) * r;
    } else if (scatter) { px[i] = Math.random() * w; py[i] = Math.random() * h; }
    else if (s === REVIEW_SCENE) {
      const v = (narrow ? 0.82 : 0.5) + (Math.random() - 0.5) * 0.04;
      px[i] = narrow ? v * w : -8; py[i] = narrow ? -8 : v * h;
    } else { px[i] = -8 - Math.random() * w * 0.3; py[i] = (Math.random() * 1.5 - 0.25) * h; }
    vx[i] = scatter ? 0 : narrow && s === 1 ? 0 : 3;
    vy[i] = narrow && s === 1 ? 3 : 0;
    life[i] = 150 + Math.random() * 450;
  };

  const updateMasses = (ease: number) => {
    const a = Math.floor(shown), b = Math.min(a + 1, SCENES.length - 1), t = shown - a;
    const from = SCENES[a]!.masses(view), to = SCENES[b]!.masses(view);
    const mix = (p: number, q: number) => p + (q - p) * t;
    current = Array.from({ length: MASS_COUNT }, (_, k) => {
      const f = from[k]!, g = to[k]!, c = current[k];
      const goal = { x: mix(f.x, g.x), y: mix(f.y, g.y), r: mix(f.r, g.r) };
      return c ? { x: c.x + (goal.x - c.x) * ease, y: c.y + (goal.y - c.y) * ease, r: c.r + (goal.r - c.r) * ease } : goal;
    });
  };

  const colourOf = (i: number) => {
    const reviewing = Math.abs(shown - REVIEW_SCENE) < 0.5;
    if (reviewing) return isBurning(i, px[i]!, py[i]!, view) ? 2 : i % 9 === 0 ? 1 : 0;
    return i % 23 === 0 ? 2 : i % 9 === 0 ? 1 : 0;
  };

  const step = (fade: number) => {
    const { w, h } = view;
    const a = Math.floor(shown), b = Math.min(a + 1, SCENES.length - 1), t = shown - a;
    if (fade) { ink.fillStyle = `rgba(${GROUND},${fade})`; ink.fillRect(0, 0, w, h); }
    const paths = COLOURS.map(() => new Path2D());
    const reviewing = Math.abs(shown - REVIEW_SCENE) < 0.5;

    for (let i = 0; i < count; i++) {
      const x = px[i]!, y = py[i]!;
      let [fx, fy] = SCENES[a]!.flow(x, y, i, view, current);
      if (t > 0.01) {
        const [gx, gy] = SCENES[b]!.flow(x, y, i, view, current);
        fx += (gx - fx) * t; fy += (gy - fy) * t;
      }
      if (pointer) {
        const dx = pointer[0] - x, dy = pointer[1] - y, d = Math.hypot(dx, dy) || 1;
        if (d < PULL_RADIUS) { const g = (1 - d / PULL_RADIUS) * 0.9; fx += (g * (dx * 0.5 - dy)) / d; fy += (g * (dy * 0.5 + dx)) / d; }
      }
      if (shock.power > 0.02) {
        const dx = x - shock.x, dy = y - shock.y, d = Math.hypot(dx, dy) || 1;
        const g = shock.power * 9 * Math.exp(-d / 180); fx += (g * dx) / d; fy += (g * dy) / d;
      }
      vx[i] = vx[i]! + (fx * 4 - vx[i]!) * 0.08;
      vy[i] = vy[i]! + (fy * 4 - vy[i]!) * 0.08;
      const nx = x + vx[i]!, ny = y + vy[i]!;
      const path = paths[colourOf(i)]!;
      path.moveTo(x, y); path.lineTo(nx, ny);
      px[i] = nx; py[i] = ny; life[i] = life[i]! - 1;

      const burnt = reviewing && isBurning(i, nx, ny, view) && Math.random() < 0.09;
      const gone = nx > w + 60 || nx < -w * 0.4 || ny > h * 1.35 || ny < -h * 0.35;
      const eaten = current.some((m) => m.r > 4 && (nx - m.x) ** 2 + (ny - m.y) ** 2 < (m.r - 3) ** 2);
      if (life[i]! < 0 || burnt || gone || eaten) spawn(i);
    }
    paths.forEach((p, k) => { ink.strokeStyle = COLOURS[k]!; ink.lineWidth = WIDTHS[k]!; ink.stroke(p); });
    shock = { ...shock, power: shock.power * 0.93 };
  };

  const drawMasses = () => {
    body.clearRect(0, 0, view.w, view.h);
    body.fillStyle = "#080a09";
    current.filter((m) => m.r > 0.5).forEach((m) => { body.beginPath(); body.arc(m.x, m.y, m.r, 0, Math.PI * 2); body.fill(); });
  };

  /** Streaks fly out from a point, drawn over the black. */
  const drawLaunch = () => {
    if (!launched) return;
    const age = (performance.now() - launched.at) / LAUNCH_MS;
    if (age >= 1) { launched = null; return; }
    const reach = Math.hypot(view.w, view.h) * (1 - (1 - age) ** 3);
    body.globalAlpha = 1 - age;
    for (let i = 0; i < LAUNCH_STREAKS; i++) {
      const spread = 0.3 + 0.7 * ((i * 0.618) % 1), angle = (i / LAUNCH_STREAKS) * Math.PI * 2;
      const head = reach * spread, tail = head * 0.82;
      const bend = angle + age * 0.5;
      body.strokeStyle = i % 9 === 0 ? COLOURS[1] : COLOURS[0];
      body.lineWidth = i % 9 === 0 ? 1.5 : 0.8;
      body.beginPath();
      body.moveTo(launched.x + Math.cos(bend - 0.06) * tail, launched.y + Math.sin(bend - 0.06) * tail);
      body.lineTo(launched.x + Math.cos(bend) * head, launched.y + Math.sin(bend) * head);
      body.stroke();
    }
    body.globalAlpha = 1;
  };

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const dt = now - last;
    if (dt < 12) return;
    last = now;
    shown += (scene - shown) * (Math.abs(scene - shown) < 0.002 ? 1 : 0.1);
    updateMasses(0.14);
    ticks += 1;
    if (shown < 3.9) step(ticks % WIPE_EVERY ? 0.035 : 0.2);
    drawMasses();
    drawLaunch();
  };

  const still = () => {
    shown = Math.round(scene);
    current = [];
    updateMasses(1);
    ink.fillStyle = `rgb(${GROUND})`;
    ink.fillRect(0, 0, view.w, view.h);
    const full = count;
    count = Math.ceil(full / STILL_SHARE);
    for (let i = 0; i < count; i++) spawn(i, shown !== REVIEW_SCENE);
    for (let n = 0; n < STILL_STEPS; n++) step(0);
    count = full;
    drawMasses();
  };

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    const sameSize = w === view.w && Math.abs(h - view.h) < 120;
    if (sameSize && view.w) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    [trails, masses].forEach((c) => { c.width = w * dpr; c.height = h * dpr; c.style.width = `${w}px`; c.style.height = `${h}px`; });
    [ink, body].forEach((c) => c.setTransform(dpr, 0, 0, dpr, 0, 0));
    view = { ...view, w, h, narrow: w < 760 };
    count = Math.round(clamp((w * h) / 390, 550, 3400));
    [px, py, vx, vy, life] = Array.from({ length: 5 }, () => new Float32Array(count)) as [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
    ink.fillStyle = `rgb(${GROUND})`;
    ink.fillRect(0, 0, w, h);
    shown = scene;
    current = [];
    updateMasses(1);
    for (let i = 0; i < count; i++) spawn(i, true);
    for (let n = 0; n < 120; n++) step(0.06);
    drawMasses();
  };

  const setScene = (value: number) => { scene = clamp(value, 0, SCENES.length - 1); };

  return {
    resize, still, setScene,
    get running() { return frame !== 0; },
    setProgress(progress: number) { view = { ...view, progress }; },
    setWell(well: number) { view = { ...view, well }; },
    setPointer(p: Vec | null) { pointer = p; },
    burst(x: number, y: number) { shock = { x, y, power: 1 }; },
    launch(x: number, y: number) { launched = { x, y, at: performance.now() }; },
    start() { if (!frame) frame = requestAnimationFrame(loop); },
    stop() { cancelAnimationFrame(frame); frame = 0; },
  };
}

/** Which scene the scroll position is in. Fractions are transitions. */
export const sceneAt = (sections: readonly HTMLElement[]): number =>
  sections.slice(1).reduce((sum, s) => sum + smooth(0, 1, 1 - (s.getBoundingClientRect().top - innerHeight * 0.1) / (innerHeight * 0.75)), 0);
