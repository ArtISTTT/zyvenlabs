/** Calendar dates are ISO strings (YYYY-MM-DD). All arithmetic is on whole days, in UTC. */
export type ISODate = string;

const DAY_MS = 86_400_000;
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function parts(iso: ISODate): [number, number, number] {
  const [y = NaN, m = NaN, d = NaN] = iso.split('-').map(Number);
  if ([y, m, d].some(Number.isNaN)) throw new Error(`Not an ISO date: ${iso}`);
  return [y, m, d];
}

function toUTC(iso: ISODate): number {
  const [y, m, d] = parts(iso);
  return Date.UTC(y, m - 1, d);
}

export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((toUTC(to) - toUTC(from)) / DAY_MS);
}

export function formatDate(iso: ISODate, style: 'short' | 'long' = 'short'): string {
  const [y, m, d] = parts(iso);
  const month = MONTHS[m - 1] ?? '';
  return `${d} ${style === 'long' ? month : month.slice(0, 3)} ${y}`;
}

/** The deadlines are EU law, so "today" is the calendar date in Brussels, wherever the reader is. */
export function todayInBrussels(now: Date = new Date()): ISODate {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Brussels',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => p.find((x) => x.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
