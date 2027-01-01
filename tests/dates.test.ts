import { describe, expect, it } from 'vitest';
import type { FamilyEvent } from '../src/data/types';
import { daysUntil, countdown, monthCells, nextDate, upcoming } from '../src/lib/dates';
import { MOST, planReminders } from '../src/lib/reminderPlan';

const event = (startsAt: Date, yearly = true, id = 'a'): FamilyEvent => ({
  id, title: 'Lunch', description: '', location: 'Nyeri', host: '', yearly, image: null, startsAt: startsAt.toISOString(),
});
const now = new Date(2026, 11, 27, 12, 0);

describe('dates', () => {
  it('rolls a yearly event into the next year', () => {
    expect(nextDate(event(new Date(2020, 0, 1, 13)), now)).toEqual(new Date(2027, 0, 1, 13));
  });
  it('keeps an event that is today, and drops a past one-off', () => {
    expect(nextDate(event(new Date(2026, 11, 27, 8), false), now)).not.toBeNull();
    expect(nextDate(event(new Date(2026, 11, 26), false), now)).toBeNull();
  });
  it('puts 29 February on 28 February in other years', () => {
    expect(nextDate(event(new Date(2024, 1, 29)), now)?.getDate()).toBe(28);
  });
  it('sorts by the next time each happens', () => {
    const list = upcoming([event(new Date(2020, 7, 14), true, 'aug'), event(new Date(2020, 0, 1), true, 'jan')], now);
    expect(list.map((x) => x.event.id)).toEqual(['jan', 'aug']);
  });
  it('counts days and lays out a month from Monday', () => {
    expect(countdown(new Date(2027, 0, 1, 13), now)).toBe('In 5 days');
    expect(monthCells(2027, 0).slice(0, 5)).toEqual([null, null, null, null, 1]);
  });
});

describe('reminders', () => {
  it('skips notice times that have passed', () => {
    const plan = planReminders([event(new Date(2020, 0, 1, 13))], now);
    expect(plan.map((r) => r.at)).toEqual([new Date(2026, 11, 31, 8), new Date(2027, 0, 1, 8)]);
    expect(plan[0]).toMatchObject({ title: 'Lunch is tomorrow', body: '1:00 pm at Nyeri' });
  });
  it('stays under the iPhone limit, soonest first', () => {
    const many = Array.from({ length: 40 }, (_, i) => event(new Date(2027, 2, 1 + (i % 28)), true, String(i)));
    const plan = planReminders(many, now);
    expect(plan).toHaveLength(MOST);
    expect(plan[0].at <= plan[MOST - 1].at).toBe(true);
  });
});

describe('days to go', () => {
  it('counts calendar days, whatever the time of day', () => {
    expect(daysUntil(new Date(2027, 0, 11, 8), new Date(2027, 0, 1, 23))).toBe(10);
    expect(daysUntil(new Date(2027, 0, 1, 23), new Date(2027, 0, 1, 1))).toBe(0);
  });
});
