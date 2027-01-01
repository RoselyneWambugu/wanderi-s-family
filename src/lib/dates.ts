import type { FamilyEvent } from '../data/types';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** The event's date in a given year, or null if it does not happen that year. */
export function inYear(event: FamilyEvent, year: number): Date | null {
  const first = new Date(event.startsAt);
  if (!event.yearly) return first.getFullYear() === year ? first : null;
  if (year < first.getFullYear()) return null;
  const lastDay = new Date(year, first.getMonth() + 1, 0).getDate(); // 29 Feb falls on 28 Feb
  return new Date(year, first.getMonth(), Math.min(first.getDate(), lastDay), first.getHours(), first.getMinutes());
}

/** The next time the event happens, today included. Null once a one-off has passed. */
export function nextDate(event: FamilyEvent, now: Date): Date | null {
  const today = startOfDay(now);
  if (!event.yearly) {
    const when = new Date(event.startsAt);
    return when >= today ? when : null;
  }
  for (let year = Math.max(now.getFullYear(), new Date(event.startsAt).getFullYear()); ; year++) {
    const when = inYear(event, year);
    if (when && when >= today) return when;
  }
}

export function upcoming(events: FamilyEvent[], now: Date) {
  return events
    .flatMap((event) => {
      const when = nextDate(event, now);
      return when ? [{ event, when }] : [];
    })
    .sort((a, b) => a.when.getTime() - b.when.getTime());
}

export const daysUntil = (when: Date, now: Date) => Math.round((startOfDay(when).getTime() - startOfDay(now).getTime()) / 86400000);

export function countdown(when: Date, now: Date): string {
  const days = daysUntil(when, now);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

/** Weeks start on Monday; null is an empty square before the 1st. */
export function monthCells(year: number, month: number): (number | null)[] {
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
}

export const longDate = (d: Date) => `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const clock = (d: Date) =>
  `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'am' : 'pm'}`;
