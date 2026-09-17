import { describe, expect, it } from 'vitest';
import { daysBetween, formatDate, todayInBrussels } from './dates';

describe('daysBetween', () => {
  it('counts calendar days from one ISO date to a later one', () => {
    expect(daysBetween('2026-09-17', '2027-12-11')).toBe(450);
  });

  it('is zero for the same day', () => {
    expect(daysBetween('2027-12-11', '2027-12-11')).toBe(0);
  });

  it('is negative when the target is in the past', () => {
    expect(daysBetween('2026-09-17', '2026-09-11')).toBe(-6);
  });

  it('is not thrown off by daylight saving changes', () => {
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });
});

describe('formatDate', () => {
  it('formats as day, short month, year by default', () => {
    expect(formatDate('2026-09-11')).toBe('11 Sep 2026');
  });

  it('does not pad single-digit days', () => {
    expect(formatDate('2027-01-01')).toBe('1 Jan 2027');
  });

  it('spells the month out in the long style', () => {
    expect(formatDate('2027-12-11', 'long')).toBe('11 December 2027');
  });
});

describe('todayInBrussels', () => {
  it('uses the Brussels calendar date, not UTC, late in the evening', () => {
    expect(todayInBrussels(new Date('2026-09-16T22:30:00Z'))).toBe('2026-09-17');
  });

  it('rolls over the year on Brussels time', () => {
    expect(todayInBrussels(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });

  it('keeps the same date during the Brussels day', () => {
    expect(todayInBrussels(new Date('2026-09-17T10:00:00Z'))).toBe('2026-09-17');
  });
});
