import type { Locale } from '../data/catalog';
import { nextReminderAt, type ReviewItem } from '../domain/review';

export interface ReviewNotificationPort {
  requestPermission(): Promise<boolean>;
  replace(at: number | null, locale: Locale): Promise<void>;
}

export function syncReviewReminder(
  schedule: ReadonlyMap<string, ReviewItem>,
  now: number,
  locale: Locale,
  enabled: boolean,
  port: ReviewNotificationPort,
): Promise<void> {
  return port.replace(enabled ? nextReminderAt(schedule, now) : null, locale);
}
