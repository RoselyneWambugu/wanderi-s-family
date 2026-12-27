import type { FamilyEvent } from '../data/types';
import { clock, nextDate } from './dates';

export type Reminder = { at: Date; title: string; body: string };

const NOTICE = [
  { daysBefore: 7, words: 'is in one week' },
  { daysBefore: 1, words: 'is tomorrow' },
  { daysBefore: 0, words: 'is today' },
];
/** iPhones keep at most 64 waiting reminders. */
export const MOST = 60;

export function planReminders(events: FamilyEvent[], now: Date): Reminder[] {
  const plan: Reminder[] = [];
  for (const event of events) {
    const when = nextDate(event, now);
    if (!when) continue;
    for (const { daysBefore, words } of NOTICE) {
      const at = new Date(when.getFullYear(), when.getMonth(), when.getDate() - daysBefore, 8, 0);
      if (at > now) {
        const place = event.location ? ` at ${event.location}` : '';
        plan.push({ at, title: `${event.title} ${words}`, body: `${clock(when)}${place}` });
      }
    }
  }
  return plan.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MOST);
}
