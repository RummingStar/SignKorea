import { describe, expect, it } from 'vitest';
import { syncReviewReminder, type ReviewNotificationPort } from './reviewReminder';
import { reviewSchedule } from '../domain/review';

describe('review reminder use case', () => {
  it('uses a replaceable notification port and never schedules when disabled', async () => {
    const calls: Array<[number | null, string]> = [];
    const fake: ReviewNotificationPort = {
      requestPermission: async () => true,
      replace: async (at, locale) => { calls.push([at, locale]); },
    };
    const schedule = reviewSchedule([{ id: 'one', cardId: 'food-0', at: 0, result: 'again' }]);
    await syncReviewReminder(schedule, 0, 'ko', true, fake);
    await syncReviewReminder(schedule, 0, 'en', false, fake);
    expect(calls).toEqual([[24 * 60 * 60 * 1000, 'ko'], [null, 'en']]);
  });
});
