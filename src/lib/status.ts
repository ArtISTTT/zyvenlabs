import { daysBetween, formatDate, type ISODate } from './dates';

export interface StatusTiming {
  date: ISODate;
  /** How to show the item while its date is still ahead: a day count, or the date itself. */
  pending: 'countdown' | 'date';
}

export interface StatusParts {
  inForce: boolean;
  /** Words before the part that belongs in a <time> element. */
  prefix: string;
  text: string;
}

export function isInForce(date: ISODate, today: ISODate): boolean {
  return daysBetween(today, date) <= 0;
}

export function statusParts({ date, pending }: StatusTiming, today: ISODate): StatusParts {
  if (isInForce(date, today)) {
    return { inForce: true, prefix: 'in force since ', text: formatDate(date) };
  }
  if (pending === 'date') return { inForce: false, prefix: '', text: formatDate(date) };
  const days = daysBetween(today, date);
  return { inForce: false, prefix: '', text: `in ${days} ${days === 1 ? 'day' : 'days'}` };
}

export function statusValue(timing: StatusTiming, today: ISODate): string {
  const { prefix, text } = statusParts(timing, today);
  return prefix + text;
}
