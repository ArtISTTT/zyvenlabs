import { describe, expect, it } from 'vitest';
import { isNearToday, lanePoints, monthTicks, position } from './timeline';

const range = { start: '2025-01-01', end: '2028-12-31' } as const;

describe('position', () => {
  it('puts the first day at 0', () => {
    expect(position('2025-01-01', range)).toBe(0);
  });

  it('puts the last day at 1', () => {
    expect(position('2028-12-31', range)).toBe(1);
  });

  it('places a date proportionally by days', () => {
    // 2025-01-01 to 2027-01-01 is 730 days of 1460.
    expect(position('2027-01-01', range)).toBeCloseTo(730 / 1460, 10);
  });

  it('clamps dates outside the range', () => {
    expect(position('2024-06-01', range)).toBe(0);
    expect(position('2030-01-01', range)).toBe(1);
  });
});

describe('monthTicks', () => {
  it('returns one tick per month in the range', () => {
    expect(monthTicks(range)).toHaveLength(48);
  });

  it('marks January as a year tick and quarter starts as quarter ticks', () => {
    const ticks = monthTicks(range);
    expect(ticks[0]).toMatchObject({ date: '2025-01-01', kind: 'year', label: '2025' });
    expect(ticks[3]).toMatchObject({ date: '2025-04-01', kind: 'quarter' });
    expect(ticks[1]).toMatchObject({ date: '2025-02-01', kind: 'month' });
    expect(ticks[12]).toMatchObject({ date: '2026-01-01', kind: 'year', label: '2026' });
  });
});

describe('lanePoints', () => {
  it('draws a flat line when the lane has no events', () => {
    expect(lanePoints([], { width: 1000, baseline: 40, step: 10 })).toEqual([
      [0, 40],
      [1000, 40],
    ]);
  });

  it('steps up once at each event, in order', () => {
    expect(lanePoints([0.25, 0.75], { width: 1000, baseline: 40, step: 10 })).toEqual([
      [0, 40],
      [250, 40],
      [250, 30],
      [750, 30],
      [750, 20],
      [1000, 20],
    ]);
  });
});

describe('isNearToday', () => {
  it('is true on the day of the event and for thirty days after', () => {
    expect(isNearToday('2026-09-11', '2026-09-11')).toBe(true);
    expect(isNearToday('2026-09-11', '2026-10-11')).toBe(true);
  });

  it('is false before the event and once thirty days have passed', () => {
    expect(isNearToday('2026-09-11', '2026-09-10')).toBe(false);
    expect(isNearToday('2026-09-11', '2026-10-12')).toBe(false);
  });
});
