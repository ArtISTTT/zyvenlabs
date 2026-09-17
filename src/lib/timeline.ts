import { daysBetween, type ISODate } from './dates';

export interface TimelineRange {
  start: ISODate;
  end: ISODate;
}

export interface MonthTick {
  date: ISODate;
  at: number;
  kind: 'year' | 'quarter' | 'month';
  label?: string;
}

export interface LaneGeometry {
  width: number;
  baseline: number;
  step: number;
}

/** Where a date sits on the track, as a fraction from 0 (range start) to 1 (range end). */
export function position(date: ISODate, range: TimelineRange): number {
  const at = daysBetween(range.start, date) / daysBetween(range.start, range.end);
  return Math.min(1, Math.max(0, at));
}

export function monthTicks(range: TimelineRange): MonthTick[] {
  const ticks: MonthTick[] = [];
  let [year = 0, month = 1] = range.start.split('-').map(Number);
  for (;;) {
    const date = `${year}-${String(month).padStart(2, '0')}-01`;
    if (daysBetween(date, range.end) < 0) break;
    const kind = month === 1 ? 'year' : month % 3 === 1 ? 'quarter' : 'month';
    ticks.push({
      date,
      at: position(date, range),
      kind,
      ...(kind === 'year' && { label: String(year) }),
    });
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return ticks;
}

/**
 * A lane is drawn like a signal in a datasheet timing diagram: flat until an obligation
 * takes effect, then one step up. `events` are track positions (0 to 1) in date order.
 */
export function lanePoints(
  events: number[],
  { width, baseline, step }: LaneGeometry,
): [number, number][] {
  const points: [number, number][] = [[0, baseline]];
  let level = baseline;
  for (const at of events) {
    const x = at * width;
    points.push([x, level]);
    level -= step;
    points.push([x, level]);
  }
  points.push([width, level]);
  return points;
}

/**
 * For the first thirty days after an event, today's cursor sits so close to the event's dot that
 * it would run through the label. The timeline moves such labels to the far side of the cursor.
 */
export function isNearToday(date: ISODate, today: ISODate): boolean {
  const since = daysBetween(date, today);
  return since >= 0 && since <= 30;
}
