import type { Kind } from "../data/types";

/**
 * The scroll story's LED matrix: every scene is a picture on the same
 * SIZE x SIZE grid. Used twice — at build time for the static SVG fallback,
 * and in the browser, where the canvas moves the same pixels between scenes.
 */
export const SIZE = 24;

/** A palette token from global.css, without the leading dashes. */
export type PixelColor = Kind | "ink" | "faint";

export interface Pixel {
  x: number;
  y: number;
  c: PixelColor;
}

export type ShapeName = "prompt" | "chip" | "cloud" | "strip" | "phone" | "checklist";

class Picture {
  private cells = new Map<number, Pixel>();

  dot(x: number, y: number, c: PixelColor) {
    this.cells.set(y * SIZE + x, { x, y, c });
  }
  fill(x: number, y: number, w: number, h: number, c: PixelColor) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.dot(i, j, c);
  }
  /** Rectangle outline with the four corner pixels left out. */
  frame(x: number, y: number, w: number, h: number, c: PixelColor) {
    for (let i = x + 1; i < x + w - 1; i++) {
      this.dot(i, y, c);
      this.dot(i, y + h - 1, c);
    }
    for (let j = y + 1; j < y + h - 1; j++) {
      this.dot(x, j, c);
      this.dot(x + w - 1, j, c);
    }
  }
  /** Rows of text: "#" paints a pixel, anything else is a gap. */
  stamp(x: number, y: number, rows: string[], c: PixelColor) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => ch === "#" && this.dot(x + i, y + j, c)));
  }
  done(): Pixel[] {
    return [...this.cells.values()];
  }
}

function prompt(): Pixel[] {
  const p = new Picture();
  for (let i = 0; i < 7; i++) {
    p.fill(3 + i, 5 + i, 3, 1, "life");
    p.fill(3 + i, 17 - i, 3, 1, "life");
  }
  p.fill(12, 16, 9, 2, "ink");
  return p.done();
}

function chip(): Pixel[] {
  const p = new Picture();
  p.frame(5, 5, 14, 14, "work");
  p.frame(6, 6, 12, 12, "work");
  p.fill(10, 10, 4, 4, "life");
  p.dot(8, 8, "ink");
  for (const at of [7, 10, 13, 16]) {
    p.fill(at, 1, 1, 3, "edu");
    p.fill(at, 20, 1, 3, "edu");
    p.fill(1, at, 3, 1, "edu");
    p.fill(20, at, 3, 1, "edu");
  }
  return p.done();
}

function cloud(): Pixel[] {
  const p = new Picture();
  p.stamp(2, 3, [
    "........#####.......",
    "......#########.....",
    ".....###########....",
    "..##############....",
    ".#################..",
    "###################.",
    "####################",
    "####################",
    ".##################.",
  ], "work");
  // three containers running under it
  for (const x of [3, 10, 17]) {
    p.fill(x + 1, 13, 1, 2, "faint");
    p.frame(x - 1, 15, 6, 6, "project");
    p.fill(x + 1, 17, 2, 2, "life");
  }
  return p.done();
}

function strip(): Pixel[] {
  const p = new Picture();
  const hues: PixelColor[] = ["work", "life", "edu", "project"];
  // one strip folded into a serpentine, colours running along its length
  const path: [number, number][] = [];
  for (let run = 0; run < 5; run++) {
    const y = 3 + run * 4;
    for (let i = 0; i < 20; i++) path.push([run % 2 ? 21 - i : 2 + i, y]);
    if (run < 4) for (let j = 1; j < 4; j++) path.push([run % 2 ? 2 : 21, y + j]);
  }
  path.forEach(([x, y], i) => {
    const c = hues[Math.floor(i / 7) % hues.length];
    p.dot(x, y, c);
    p.dot(x, y + 1, c);
  });
  return p.done();
}

function phone(): Pixel[] {
  const p = new Picture();
  p.frame(5, 1, 14, 22, "ink");
  p.fill(10, 3, 4, 1, "faint");
  // two device tiles, one on and one off
  p.fill(7, 5, 4, 4, "project");
  p.frame(13, 5, 4, 4, "project");
  // a slider
  p.fill(7, 12, 6, 1, "work");
  p.fill(13, 11, 2, 3, "ink");
  p.fill(15, 12, 2, 1, "faint");
  // a switch
  p.frame(7, 16, 6, 4, "life");
  p.fill(10, 17, 2, 2, "life");
  p.fill(15, 17, 2, 2, "edu");
  return p.done();
}

function checklist(): Pixel[] {
  const p = new Picture();
  [2, 9, 16].forEach((y, row) => {
    const open = row === 2;
    p.frame(2, y, 6, 6, open ? "faint" : "edu");
    if (!open) p.stamp(3, y, ["......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."], "life");
    p.fill(12, y + 1, [10, 7, 9][row], 2, open ? "ink" : "edu");
    p.fill(12, y + 4, [6, 9, 5][row], 1, "faint");
  });
  return p.done();
}

export const shapes: Record<ShapeName, Pixel[]> = {
  prompt: prompt(),
  chip: chip(),
  cloud: cloud(),
  strip: strip(),
  phone: phone(),
  checklist: checklist(),
};

/** One SVG path per colour; round-capped zero-length strokes draw the dots. */
export function shapePaths(name: ShapeName): { c: PixelColor; d: string }[] {
  const byColor = new Map<PixelColor, string>();
  for (const { x, y, c } of shapes[name]) {
    byColor.set(c, `${byColor.get(c) ?? ""}M${x + 0.5} ${y + 0.5}h0`);
  }
  return [...byColor].map(([c, d]) => ({ c, d }));
}
