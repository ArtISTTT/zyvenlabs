/**
 * Build-time geometry for the line drawings in src/illustrations. Nothing here ships to the browser.
 *
 * Everything is emitted as <path> data, never as <line>, <rect> or <circle>, so that every stroke
 * can be drawn in the same way (pathLength="1" plus stroke-dashoffset).
 */
export type P2 = [number, number];
export type P3 = [number, number, number];

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

const clean = (n: number) => (Object.is(n, -0) ? 0 : n);
const r1 = (n: number) => clean(Math.round(n * 10) / 10);

/** Isometric projection. x runs right and down, y runs left and down, z runs up the page. */
export function iso([x, y, z]: P3): P2 {
  return [clean((x - y) * COS30), clean((x + y) * SIN30 - z)];
}

export function pathOf(points: P2[], close = false): string {
  return 'M' + points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + (close ? 'Z' : '');
}

export const isoPath = (points: P3[], close = false) => pathOf(points.map(iso), close);

export interface Box {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
}

/**
 * The edges of a box that are visible from this viewpoint: the closed top face, then the side
 * facing right (max x), then the side facing left (max y). The far bottom corner is never drawn.
 */
export function boxEdges({ x, y, z, w, d, h }: Box): string[] {
  const top = z + h;
  return [
    isoPath(
      [
        [x, y, top],
        [x + w, y, top],
        [x + w, y + d, top],
        [x, y + d, top],
      ],
      true,
    ),
    isoPath([
      [x + w, y, top],
      [x + w, y, z],
      [x + w, y + d, z],
      [x + w, y + d, top],
    ]),
    isoPath([
      [x + w, y + d, z],
      [x, y + d, z],
      [x, y + d, top],
    ]),
  ];
}

/** A full circle as two arcs. */
export function circlePath(cx: number, cy: number, r: number): string {
  const [l, rr, y, rad] = [r1(cx - r), r1(cx + r), r1(cy), r1(r)];
  return `M${l} ${y}A${rad} ${rad} 0 1 0 ${rr} ${y}A${rad} ${rad} 0 1 0 ${l} ${y}Z`;
}

export const linePath = (a: P2, b: P2) => pathOf([a, b]);

export function rectPath(x: number, y: number, w: number, h: number): string {
  return pathOf(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    true,
  );
}

/** The point on a circle's edge facing `towards`, so leader lines stop at a callout's rim. */
export function rim(centre: P2, r: number, towards: P2): P2 {
  const [dx, dy] = [towards[0] - centre[0], towards[1] - centre[1]];
  const len = Math.hypot(dx, dy) || 1;
  return [centre[0] + (dx / len) * r, centre[1] + (dy / len) * r];
}
