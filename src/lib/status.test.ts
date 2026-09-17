import { describe, expect, it } from 'vitest';
import { isInForce, statusParts, statusValue } from './status';

describe('isInForce', () => {
  it('is true on the day the obligation starts', () => {
    expect(isInForce('2026-09-11', '2026-09-11')).toBe(true);
  });

  it('is false the day before', () => {
    expect(isInForce('2026-09-11', '2026-09-10')).toBe(false);
  });
});

describe('statusValue', () => {
  it('says "in force since" once the date has passed', () => {
    expect(statusValue({ date: '2026-09-11', pending: 'date' }, '2026-09-17')).toBe(
      'in force since 11 Sep 2026',
    );
  });

  it('counts down in days for countdown items', () => {
    expect(statusValue({ date: '2027-12-11', pending: 'countdown' }, '2026-09-17')).toBe(
      'in 450 days',
    );
  });

  it('uses the singular on the last day', () => {
    expect(statusValue({ date: '2027-12-11', pending: 'countdown' }, '2027-12-10')).toBe(
      'in 1 day',
    );
  });

  it('switches a countdown to "in force since" on the day itself', () => {
    expect(statusValue({ date: '2027-12-11', pending: 'countdown' }, '2027-12-11')).toBe(
      'in force since 11 Dec 2027',
    );
  });

  it('shows the plain date for pending date items', () => {
    expect(statusValue({ date: '2027-01-01', pending: 'date' }, '2026-09-17')).toBe('1 Jan 2027');
  });
});

describe('statusParts', () => {
  it('separates the words from the date so the date can sit in a time element', () => {
    expect(statusParts({ date: '2026-09-11', pending: 'date' }, '2026-09-17')).toEqual({
      inForce: true,
      prefix: 'in force since ',
      text: '11 Sep 2026',
    });
  });

  it('keeps a countdown whole', () => {
    expect(statusParts({ date: '2027-12-11', pending: 'countdown' }, '2026-09-17')).toEqual({
      inForce: false,
      prefix: '',
      text: 'in 450 days',
    });
  });
});
