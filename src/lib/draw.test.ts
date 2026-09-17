import { describe, expect, it } from 'vitest';
import { boxEdges, iso, pathOf, circlePath } from './draw';

describe('iso', () => {
  it('keeps the origin at the origin', () => {
    expect(iso([0, 0, 0])).toEqual([0, 0]);
  });

  it('sends the x axis right and down at 30 degrees', () => {
    const [x, y] = iso([100, 0, 0]);
    expect(x).toBeCloseTo(86.6, 1);
    expect(y).toBeCloseTo(50, 5);
  });

  it('sends the y axis left and down at 30 degrees', () => {
    const [x, y] = iso([0, 100, 0]);
    expect(x).toBeCloseTo(-86.6, 1);
    expect(y).toBeCloseTo(50, 5);
  });

  it('sends the z axis straight up the page', () => {
    expect(iso([0, 0, 100])).toEqual([0, -100]);
  });
});

describe('pathOf', () => {
  it('writes an open polyline with one decimal', () => {
    expect(
      pathOf([
        [0, 0],
        [10.04, 5.55],
      ]),
    ).toBe('M0 0L10 5.6');
  });

  it('closes the path when asked', () => {
    expect(
      pathOf(
        [
          [0, 0],
          [10, 0],
          [10, 10],
        ],
        true,
      ),
    ).toBe('M0 0L10 0L10 10Z');
  });
});

describe('boxEdges', () => {
  it('returns the top face and the visible edges only: nine strokes in three paths', () => {
    const paths = boxEdges({ x: 0, y: 0, z: 0, w: 10, d: 10, h: 10 });
    expect(paths).toHaveLength(3);
    // top face is closed, the two visible sides share the near vertical edge
    expect(paths[0]?.endsWith('Z')).toBe(true);
  });

  it('never draws the hidden far corner at the bottom', () => {
    const [hx, hy] = iso([0, 0, 0]);
    const hidden = `${Math.round(hx * 10) / 10} ${Math.round(hy * 10) / 10}`;
    const bottomPaths = boxEdges({ x: 0, y: 0, z: 0, w: 10, d: 20, h: 5 }).slice(1);
    for (const p of bottomPaths) expect(p.startsWith(`M${hidden}L`)).toBe(false);
  });
});

describe('circlePath', () => {
  it('draws a full circle as two arcs so it can be stroked in like any other path', () => {
    expect(circlePath(10, 10, 5)).toBe('M5 10A5 5 0 1 0 15 10A5 5 0 1 0 5 10Z');
  });
});
