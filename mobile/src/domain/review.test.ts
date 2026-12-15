import { describe, expect, it } from 'vitest';
import { reviewSchedule, dueCardIds, nextReminderAt, type PracticeEvent } from './review';

const day = 24 * 60 * 60 * 1000;
const event = (id: string, cardId: string, at: number, result: 'again' | 'good'): PracticeEvent => ({ id, cardId, at, result });

describe('local review schedule', () => {
  it('schedules an unknown word tomorrow and a known word in three days', () => {
    const schedule = reviewSchedule([event('a', 'food-0', 0, 'again'), event('b', 'food-1', 0, 'good')]);
    expect(schedule.get('food-0')?.dueAt).toBe(day);
    expect(schedule.get('food-1')?.dueAt).toBe(3 * day);
    expect(dueCardIds(schedule, day)).toEqual(['food-0']);
  });

  it('extends successful reviews and resets a missed word', () => {
    const schedule = reviewSchedule([
      event('a', 'food-0', 0, 'good'),
      event('b', 'food-0', 3 * day, 'good'),
      event('c', 'food-0', 10 * day, 'good'),
      event('d', 'food-0', 24 * day, 'again'),
    ]);
    expect(schedule.get('food-0')).toEqual({ cardId: 'food-0', streak: 0, dueAt: 25 * day, lastAt: 24 * day });
  });

  it('sorts due words by date and ignores duplicate practice ids', () => {
    const schedule = reviewSchedule([
      event('a', 'food-0', 0, 'again'),
      event('a', 'food-0', day, 'good'),
      event('b', 'food-1', -day, 'again'),
    ]);
    expect(dueCardIds(schedule, day)).toEqual(['food-1', 'food-0']);
    expect(schedule.get('food-0')?.dueAt).toBe(day);
  });

  it('plans a single future reminder, or tomorrow morning when review is overdue', () => {
    const schedule = reviewSchedule([event('a', 'food-0', 0, 'again')]);
    expect(nextReminderAt(schedule, 0)).toBe(day);
    const overdueAt = 2 * day + 12 * 60 * 60 * 1000;
    const tomorrow = new Date(overdueAt);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    expect(nextReminderAt(schedule, overdueAt)).toBe(tomorrow.getTime());
    expect(nextReminderAt(new Map(), overdueAt)).toBeNull();
  });
});
