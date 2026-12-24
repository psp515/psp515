import { drawRidge, hash, noise, type Point } from "./sketch";

/**
 * What opens up behind the summit: lowlands running down to the sea, and the
 * sun coming up over it. Drawn behind the ridges of terrain.ts, in the same
 * perspective.
 */

export type Rgb = [number, number, number];

export interface Palette {
  ground: Rgb;
  line: Rgb;
  skyTop: Rgb;
  skyMid: Rgb;
  skyLow: Rgb;
  sun: Rgb;
  sea: Rgb;
  lowland: Rgb;
  /** Stars only make sense when the page is dark. */
  night: boolean;
}

export interface Frame {
  w: number;
  h: number;
  /** Screen y of the horizon. */
  horizon: number;
  /** Eye level above the lowlands, and pixels per unit at distance 1. */
  eye: number;
  focal: number;
  /** 0..1: how much of the view past the summit is in sight. */
  reveal: number;
  /** 0 = night, 1 = the sun is up. */
  dawn: number;
  /** 0..1: clears the plain clouds away, once others take the sky. */
  clear: number;
  now: number;
}

const COAST = 74; // distance to the shore
const NEAREST = 19; // where terrain.ts takes over

export const blend = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Rgb;
export const css = (c: Rgb, alpha = 1) => `rgba(${c.map(Math.round).join(",")},${alpha.toFixed(3)})`;

/** Where the river runs: from the foot of the mountain to the sea. */
const river = (d: number) => Math.sin(d * 0.16) * (1.5 + d * 0.05) + d * 0.02;

/** Radius of the sun, and how far its centre ends up above the horizon. */
export const sunSize = (h: number) => Math.min(h * 0.075, 74);
/** On phones it stays half risen, to leave the sky to the text. */
export const sunRise = (w: number) => (w < 640 ? 0.35 : 1.75);

export function drawSunrise(ctx: CanvasRenderingContext2D, p: Palette, f: Frame) {
  const { w, h, horizon, dawn, reveal } = f;
  const sunX = w * 0.5 + Math.min(w * 0.06, 90);
  const sunR = sunSize(h);
  const sunY = horizon + sunR * (1.15 - dawn * (1.15 + sunRise(w)));

  if (p.night && dawn < 0.7) {
    ctx.fillStyle = css(p.sun);
    for (let i = 0; i < 90; i++) {
      const y = hash(i, 3) ** 1.3 * horizon * 0.94;
      const twinkle = 0.6 + 0.4 * Math.sin(f.now / 700 + i);
      ctx.globalAlpha = reveal * (1 - dawn / 0.7) * twinkle * (0.25 + 0.6 * hash(i, 9));
      ctx.beginPath();
      ctx.arc(hash(i, 1) * w, y, 0.6 + hash(i, 5) * 1.1, 0, 7);
      ctx.fill();
    }
  }

  if (dawn > 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, css(p.skyTop));
    sky.addColorStop(0.5, css(p.skyMid));
    sky.addColorStop(0.86, css(p.skyLow));
    sky.addColorStop(1, css(blend(p.skyLow, p.sun, 0.6)));
    ctx.globalAlpha = reveal * dawn ** 0.7;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizon + 2);

    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.6, sunX, sunY, h * 0.5);
    glow.addColorStop(0, css(p.sun, 0.75));
    glow.addColorStop(0.3, css(p.skyLow, 0.35));
    glow.addColorStop(1, css(p.skyLow, 0));
    ctx.globalAlpha = reveal * dawn;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, horizon + 2);

    ctx.globalAlpha = reveal * Math.min(1, dawn * 4); // bright from the first sliver
    ctx.fillStyle = css(p.sun);
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, 7);
    ctx.fill();

    // a few long pencil strokes of cloud, lit from below
    ctx.strokeStyle = css(blend(p.sun, p.skyMid, 0.35));
    ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const cx = (hash(i, 21) * 1.3 - 0.15) * w + dawn * 24 + Math.sin(f.now / 9000 + i) * 16;
      const cy = horizon * (0.3 + 0.56 * hash(i, 22));
      const len = (0.07 + 0.13 * hash(i, 23)) * Math.max(w, 700);
      ctx.globalAlpha = reveal * dawn * (1 - f.clear) * (0.25 + 0.35 * hash(i, 24));
      for (let k = 0; k < 3; k++) {
        ctx.lineWidth = 2.4 - k * 0.6;
        ctx.beginPath();
        ctx.moveTo(cx - len * (0.5 - k * 0.13), cy + k * 5);
        ctx.quadraticCurveTo(cx, cy + k * 5 - 5, cx + len * (0.5 - k * 0.09), cy + k * 5);
        ctx.stroke();
      }
    }
  }

  // ---- sea
  const at = (d: number) => horizon + (f.eye * f.focal) / d;
  const shore = at(COAST * 0.7);
  ctx.globalAlpha = reveal;
  ctx.fillStyle = css(blend(p.ground, p.sea, 0.12 + 0.88 * dawn));
  ctx.fillRect(0, horizon, w, shore - horizon + 4);
  ctx.strokeStyle = css(blend(p.line, p.sun, dawn));
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = reveal * 0.7;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(w, horizon);
  ctx.stroke();

  if (dawn > 0.05) {
    // the sun's path on the water
    ctx.strokeStyle = css(p.sun);
    ctx.lineCap = "round";
    const rows = 13;
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.6) / rows;
      const y = horizon + (shore - horizon) * t;
      const half = sunR * (0.35 + t * 0.9) * (0.7 + 0.3 * Math.sin(f.now / 520 + i * 1.9));
      const drift = Math.sin(f.now / 900 + i * 2.3) * 5;
      ctx.globalAlpha = reveal * dawn * (0.85 - t * 0.4);
      ctx.lineWidth = 1 + t * 1.8;
      ctx.beginPath();
      ctx.moveTo(sunX - half + drift, y);
      ctx.lineTo(sunX + half * 0.9 + drift, y);
      ctx.stroke();
    }
  }

  // ---- lowlands: rolling lines, far to near
  const line = css(blend(p.line, p.sun, dawn * 0.35));
  for (let d = COAST, i = 0; d > NEAREST; d *= 0.875, i++) {
    const points: Point[] = [];
    for (let x = -24; x <= w + 24; x += 16) {
      const wx = ((x - w / 2) * d) / f.focal;
      // the first line is the shore, with bays and headlands
      const dist = i ? d : d * (0.78 + 0.5 * noise(wx * 0.09 + 5, 1));
      const roll = i ? 0.75 * noise(wx * 0.22, d * 0.7) + 0.18 * noise(wx * 1.1, d) : 0.1;
      points.push([x, horizon + ((f.eye - roll) * f.focal) / dist]);
    }
    const haze = d / COAST; // further land takes more of the light
    const land = blend(p.ground, blend(p.lowland, p.skyLow, haze * 0.35), dawn * (0.35 + 0.55 * haze));
    drawRidge(ctx, points, { seed: i + 300, alpha: reveal, line, ground: css(land), bottom: h + 40 });
  }

  // ---- the river, catching the light
  ctx.strokeStyle = css(blend(p.line, blend(p.sun, p.sea, 0.25), 0.25 + 0.75 * dawn));
  ctx.lineCap = "round";
  let last: Point | null = null;
  for (let d = COAST * 0.86; d > NEAREST; d *= 0.965) {
    const spot: Point = [w / 2 + (river(d) * f.focal) / d, at(d) - (0.3 * f.focal) / d];
    if (last) {
      ctx.globalAlpha = reveal * (0.35 + 0.55 * dawn);
      ctx.lineWidth = Math.max(1.2, (0.2 * f.focal) / d);
      ctx.beginPath();
      ctx.moveTo(...last);
      ctx.lineTo(...spot);
      ctx.stroke();
    }
    last = spot;
  }
  ctx.globalAlpha = 1;
}

export interface Cloud {
  /** Centre, and the size of the whole patch of sky it takes. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Half the width and height to keep clear in the middle, for text. */
  clear: [number, number];
  /** 0..1: how much haze the text needs behind it. */
  veil: number;
  seed: number;
  /** 0..1: streaks gathering out of clear sky. */
  form: number;
  /** 0..1: the wind carrying them off again. */
  leave: number;
  now: number;
}

/**
 * High, thin cloud: long tapering streaks around a breath of haze. There is no
 * outline on purpose, anything with a contour reads as another mountain here.
 */
export function drawCloud(ctx: CanvasRenderingContext2D, p: Palette, c: Cloud) {
  if (c.form <= 0 || c.leave >= 1) return;
  const { now, seed } = c;
  const seen = c.form * (1 - c.leave);

  // haze in the plum of the upper sky, just enough to carry the text
  const tint = p.night ? blend(p.skyMid, p.ground, 0.48) : blend(p.ground, p.skyTop, 0.12);
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(1, (c.h / c.w) * 1.15);
  const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, c.w / 2);
  haze.addColorStop(0, css(tint, 0.66));
  haze.addColorStop(0.5, css(tint, 0.58));
  haze.addColorStop(0.78, css(tint, 0.2));
  haze.addColorStop(1, css(tint, 0));
  ctx.globalAlpha = seen * c.veil;
  ctx.fillStyle = haze;
  ctx.fillRect(-c.w / 2, -c.w / 2, c.w, c.w);
  ctx.restore();

  const streaks = 20;
  for (let i = 0; i < streaks; i++) {
    const r = (n: number) => hash(i, seed * 7 + n);
    const v = ((i + 0.5) / streaks) * 2 - 1; // -1 top .. 1 bottom
    const e = Math.min(1, Math.max(0, (c.form - r(1) * 0.45) / 0.55));
    const come = 1 - (1 - e) ** 3;
    if (!come) continue;

    let half = c.w * 0.5 * Math.sqrt(1 - v * v * 0.82) * (0.45 + 0.5 * r(2));
    let x = (r(3) - 0.5) * c.w * 0.3;
    if (Math.abs(v * c.h * 0.5) < c.clear[1]) {
      // beside the text there's only room on the flanks
      half = c.w * (0.05 + 0.07 * r(2));
      x = (i % 2 ? 1 : -1) * (c.clear[0] + half * (0.95 + 0.5 * r(3)));
    }
    // every streak rides the wind at its own pace
    const pace = 4200 + 4200 * r(4);
    x += Math.sin(now / pace + r(5) * 6) * (9 + 15 * r(6));
    x += (come - 1) * (120 + 260 * r(7)) + c.leave * (90 + 260 * r(7));
    half *= come * (1 + 0.1 * Math.sin(now / (pace * 0.8) + r(8) * 6)) * (1 + 0.5 * c.leave);

    const y = v * c.h * 0.5 + (r(9) - 0.5) * 5;
    const thick = 1.6 + 3.2 * r(10);
    // lit from below: warmer and brighter towards the sun
    const low = (v + 1) / 2;
    const color = p.night ? blend(blend(p.skyMid, p.sun, 0.45), p.sun, low) : blend([255, 255, 255], p.skyLow, 0.15 + 0.3 * low);
    ctx.globalAlpha = come * (1 - c.leave) * (0.22 + 0.34 * r(11)) * (p.night ? 1 : 1.5);
    ctx.fillStyle = css(color);
    ctx.beginPath();
    ctx.moveTo(c.x + x - half, c.y + y);
    ctx.quadraticCurveTo(c.x + x - half * 0.1, c.y + y - thick * 1.5, c.x + x + half, c.y + y);
    ctx.quadraticCurveTo(c.x + x + half * 0.1, c.y + y + thick * 0.7, c.x + x - half, c.y + y);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
