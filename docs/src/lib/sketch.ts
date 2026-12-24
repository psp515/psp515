/** Noise and pencil-line drawing for the mountains (terrain.ts). */

export type Point = [x: number, y: number];

/** Stable pseudo-random number for a pair of coordinates, 0..1. */
export function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Smooth value noise, 0..1. */
export function noise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = (x - xi) ** 2 * (3 - 2 * (x - xi));
  const fy = (y - yi) ** 2 * (3 - 2 * (y - yi));
  const a = hash(xi, yi) + (hash(xi + 1, yi) - hash(xi, yi)) * fx;
  const b = hash(xi, yi + 1) + (hash(xi + 1, yi + 1) - hash(xi, yi + 1)) * fx;
  return a + (b - a) * fy;
}

/**
 * One ridge: hides whatever is behind it, then draws the contour, a lighter
 * second pass that misses it slightly, and hatching on the shaded slopes.
 */
export function drawRidge(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  o: { seed: number; alpha: number; line: string; ground: string; bottom: number },
) {
  const trace = (dy: (i: number) => number) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + dy(i)) : ctx.moveTo(x, y + dy(i))));
  };

  trace(() => 0);
  ctx.lineTo(points[points.length - 1][0], o.bottom);
  ctx.lineTo(points[0][0], o.bottom);
  ctx.closePath();
  ctx.globalAlpha = o.alpha;
  ctx.fillStyle = o.ground;
  ctx.fill();

  ctx.strokeStyle = o.line;
  ctx.lineWidth = 1.3;
  ctx.globalAlpha = o.alpha * 0.9;
  trace(() => 0);
  ctx.stroke();

  ctx.lineWidth = 0.7;
  ctx.globalAlpha = o.alpha * 0.5;
  trace((i) => (hash(i, o.seed) - 0.5) * 5 + 2);
  ctx.stroke();

  ctx.beginPath();
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const drop = y - points[i - 1][1];
    if (drop < 2 || hash(i, o.seed + 7) < 0.35) continue;
    const len = Math.min(26, 5 + drop * 1.5) * (0.6 + hash(i, o.seed) * 0.6);
    ctx.moveTo(x, y + 3);
    ctx.lineTo(x - len * 0.45, y + 3 + len);
  }
  ctx.stroke();
}
