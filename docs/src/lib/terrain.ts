import { drawRidge, noise, type Point } from "./sketch";
import { blend, css, drawCloud, drawSunrise, type Cloud, type Palette, type Rgb } from "./sunrise";

/**
 * The pencil-line valley behind the home and timeline pages: a camera walking
 * up a trail between ridges. Pages decide where the camera is; this draws it
 * and can tell where a spot on the trail lands on screen.
 */

export interface View {
  /** Distance walked along the trail. */
  z: number;
  /** Camera height; 0 is the valley floor before any climb. */
  height: number;
  /** Horizon, as a share of the canvas height. */
  horizon: number;
  /** Which way the valley ahead bends: -1 left, 0 straight, 1 right. */
  turn: number;
  /** 0 = look along the trail, 1 = keep the summit in the middle. */
  aim?: number;
  /** 0..1: how much of the lowlands beyond the summit is in sight. */
  reveal?: number;
  /** 0 = night, 1 = the sun is up over the sea. */
  dawn?: number;
  /** 0..1: clears the plain clouds from the sky, to make room for others. */
  clear?: number;
  /** Clock for twinkling and water, in ms. */
  now?: number;
}

export interface Spot {
  x: number;
  y: number;
  /** Pixels per world unit at that distance. */
  scale: number;
  /** 1 = in plain view, 0 = behind a hill. */
  seen: number;
}

const RIDGES = 24;
const STEPS = 72; // points per ridge line
/** How far ahead the valley fades out. */
export const SIGHT = RIDGES;

/** Length and height of the climb to the summit, where a page has one. */
const CLIMB = 22;
const PEAK = 7;
/** Height of a hill in the valley, and its reach along and across the trail. */
const HILL = 2.5;
const HILL_LENGTH = 4.2;
const HILL_WIDTH = 2.3;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the valley floor runs at distance z. */
const trail = (z: number) => Math.sin(z * 0.21) * 1.5 + Math.sin(z * 0.083 + 1) * 1.8;

/** Valley cross-section: a soft bowl around the trail, rising into jagged slopes. */
const bowl = (x: number, z: number) => {
  const off = Math.abs(x - trail(z));
  const rise = 3.6 * (1 - Math.exp((-off * off) / (3.2 + off * 1.6)));
  const bumps = 0.12 * noise(x * 1.9, z * 1.3);
  return bumps + rise * (0.4 + 0.95 * noise(x * 0.62, z * 0.4)) + rise * 0.2 * noise(x * 2.3, z * 1.7);
};

/**
 * With `summit` set, the trail leaves the valley and climbs a mountain whose
 * top is at that distance; the trail ends there. `hills` are distances where
 * the trail crosses a hill on the way.
 */
export function createTerrain(canvas: HTMLCanvasElement, summit = Infinity, hills: number[] = []) {
  const ctx = canvas.getContext("2d")!;
  let w = 0;
  let h = 0;
  let colors: Palette;
  let trailColor = "";
  let warm = summit === Infinity; // nothing to warm up without a sunrise

  /** Height the climb to the summit has gained by distance z. */
  function elevation(z: number) {
    if (z <= summit) return PEAK * clamp((z - summit + CLIMB) / CLIMB) ** 1.6;
    const d = z - summit; // beyond it, foothills running out into the lowlands
    return PEAK * (0.35 * Math.exp(-d / 6) + 0.65 * Math.exp(-(d ** 2) / 6));
  }

  /** Height of the hill the trail is crossing at distance z, 0 between hills. */
  function hillAt(z: number) {
    let up = 0;
    for (const top of hills) {
      const d = Math.abs(z - top) / HILL_LENGTH;
      if (d < 1) up = Math.max(up, HILL * Math.cos((d * Math.PI) / 2) ** 2);
    }
    return up;
  }

  /**
   * Eye level and gaze for walking over a hill from z, with the top coming up
   * `ahead`: it climbs early, stays up until the camera has crossed the top,
   * and looks down into the valley from there.
   */
  function overHill(z: number, ahead: number) {
    let near = 0;
    let down = 0;
    for (const top of hills) {
      const d = Math.max(0, Math.abs(z + ahead / 2 - top) - ahead / 2) / HILL_LENGTH;
      if (d >= 1) continue;
      near = Math.cos((d * Math.PI) / 2) ** 2;
      const past = clamp((z - top + ahead * 0.85) / ahead);
      down = near * past * past * (3 - 2 * past);
    }
    return { near, up: near * HILL, down };
  }

  /** 0 = open valley, 1 = on the mountain. */
  function onMountain(z: number) {
    if (z > summit) return Math.exp(-((z - summit) ** 2) / 10);
    const t = clamp((z - summit + 15) / 11);
    return t * t * (3 - 2 * t);
  }

  function ground(x: number, z: number) {
    const up = elevation(z);
    const off = Math.abs(x - trail(z));
    const hill = hillAt(z);
    let valley = bowl(x, z);
    if (hill) {
      valley += hill * Math.max(0, 1 - (off / HILL_WIDTH) ** 1.1);
      valley += (hill / HILL) * 0.4 * Math.min(1, off) * (noise(x * 1.9, z * 1.2) - 0.4);
    }
    const beyond = z - summit;
    if (beyond > 0) {
      // the middle opens up; ranges stay on both sides and frame the view
      const open = 1 - Math.exp(-beyond / 3);
      const side = clamp((off - 3) / 6);
      valley *= mix(1, 0.1 + 0.9 * side * Math.exp(-beyond / 16), open);
      valley += open * 5 * clamp((off - 5) / 6) * Math.exp(-beyond / 11) * (0.55 + 0.8 * noise(x * 0.5, z * 0.45));
    }
    const m = onMountain(z);
    if (!m) return up + valley;
    // the peak falls away on both sides, down to its lower neighbours
    const peak = up - 1.05 * off ** 1.1 + 0.55 * Math.min(1, off) * (noise(x * 1.7, z * 1.1) - 0.3);
    return mix(up + valley, Math.max(peak, up * 0.3 + valley * 0.75), m);
  }

  /** The path itself: along the valley floor, in switchbacks on the mountain. */
  function path(z: number) {
    return trail(z) + onMountain(z) * clamp((summit - z) / 3) * Math.sin((z * Math.PI) / 2) * 0.55;
  }

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    const get = (name: string): Rgb => {
      const n = parseInt(style.getPropertyValue(name).trim().slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    trailColor = css(get("--work"));
    colors = {
      ground: get("--ground"),
      line: get("--glyph-a"),
      skyTop: get("--sky-top"),
      skyMid: get("--sky-mid"),
      skyLow: get("--sky-low"),
      sun: get("--sun"),
      sea: get("--sea"),
      lowland: get("--lowland"),
      night: style.colorScheme.includes("dark"),
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Camera numbers for a slice of the valley `depth` ahead. */
  function slice(v: View, depth: number) {
    const scale = Math.max(h * 0.95, w * 0.5) / (depth + 0.6);
    // a turn pushes each slice sideways, more the further away it is
    let x = trail(v.z + 3) - v.turn * 0.022 * depth ** 2;
    // shear towards the summit, so the ground at our feet stays put
    if (v.aim) x += v.aim * (trail(summit) - trail(v.z + 3)) * Math.min(1, depth / (summit - v.z));
    return { scale, x };
  }

  /** Screen position of the trail at distance z. */
  function spot(v: View, z: number): Spot {
    const { scale, x } = slice(v, Math.max(0, z - v.z));
    const at = path(z);
    const s = { x: w / 2 + (at - x) * scale, y: h * v.horizon - (ground(at, z) - v.height) * scale, scale, seen: 1 };

    // a hill in between hides whatever lies lower behind it
    for (const top of hills) {
      if (top > z - 0.2) continue;
      for (let near = top - 1.5; near <= top + 1.5; near += 0.75) {
        const depth = near - v.z;
        if (depth < 0.35 || near >= z) continue;
        const f = slice(v, depth);
        const crest = h * v.horizon - (ground(f.x + (s.x - w / 2) / f.scale, near) - v.height) * f.scale;
        const solid = clamp((depth - 0.35) / 1.6); // ridges fade out in front of the camera
        s.seen = Math.min(s.seen, 1 - clamp((s.y - crest) / 16) * solid);
      }
    }
    return s;
  }

  function draw(v: View) {
    const { reveal = 0, dawn = 0, clear = 0, now = 0 } = v;
    const far = { w, h, horizon: h * v.horizon, eye: v.height, focal: Math.max(h * 0.95, w * 0.5), clear, now };
    if (!warm) {
      // a first use of gradients costs the GPU a long frame: spend it at load,
      // under the first picture, rather than in the middle of the sunrise
      drawSunrise(ctx, colors, { ...far, reveal: 1, dawn: 0.5 });
      ctx.globalAlpha = 1;
      ctx.fillStyle = css(colors.ground);
      ctx.fillRect(0, 0, w, h);
      warm = true;
      requestAnimationFrame(() => draw(v));
      return;
    }
    ctx.clearRect(0, 0, w, h);
    if (reveal > 0) drawSunrise(ctx, colors, { ...far, reveal, dawn });
    ctx.lineJoin = "round";
    const first = Math.floor(v.z) + 1;
    const track: [number, number, number][] = [];
    const slices = Array.from({ length: RIDGES + 1 }, (_, i) => first + i);
    // ridge lines right through the tops
    for (const top of [...hills, summit]) if (top > v.z && top < first + RIDGES) slices.push(top);
    // and twice as many on a hill, or it reads as a flat bump
    for (const top of hills) for (let i = -3; i < 3; i++) slices.push(Math.floor(top) + i + 0.5);
    slices.sort((a, b) => b - a);

    for (const z of slices) {
      const depth = z - v.z;
      if (depth < 0.35 || depth > RIDGES) continue;
      const { scale, x: cam } = slice(v, depth);
      // fade in at the far end and out right in front of the camera
      const near = z === summit ? 1 : Math.min(1, (depth - 0.35) / 1.6); // the top stays under our feet
      const alpha = Math.min(1, (RIDGES - depth) / 7) * near;
      if (alpha <= 0) continue;

      const half = w / 2 / scale;
      const step = Math.max(0.04, (half * 2) / STEPS);
      const points: Point[] = [];
      for (let i = -1; i <= STEPS + 1; i++) {
        const x = cam - half + i * step;
        points.push([w / 2 + (x - cam) * scale, h * v.horizon - (ground(x, z) - v.height) * scale]);
      }
      drawRidge(ctx, points, { seed: z, alpha, line: css(blend(colors.line, colors.sun, dawn * 0.3)), ground: css(blend(colors.ground, colors.lowland, dawn * 0.75 * clamp(depth / RIDGES))), bottom: h + 40 });

      if (z > summit) continue; // the trail ends at the top
      const s = spot(v, z);
      track.push([s.x, s.y, alpha * s.seen]);
    }

    // the trail
    ctx.strokeStyle = trailColor;
    ctx.lineCap = "round";
    ctx.setLineDash([2, 9]);
    for (let i = 1; i < track.length; i++) {
      const [x0, y0, a0] = track[i - 1];
      const [x1, y1, a] = track[i];
      ctx.globalAlpha = Math.min(a0, a) * 0.8;
      ctx.lineWidth = 1 + (i / track.length) * 1.8;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  /** Calls back after anything that needs a redraw: size, theme. */
  function watch(redraw: () => void) {
    const recolor = () => {
      readColors();
      redraw();
    };
    new ResizeObserver(() => {
      resize();
      redraw();
    }).observe(canvas);
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", recolor);
    new MutationObserver(recolor).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  }

  readColors();
  resize();
  return { ctx, draw, spot, elevation, overHill, cloud: (c: Cloud) => drawCloud(ctx, colors, c), watch, size: () => ({ w, h }) };
}
