export type PracticeEvent = {
  id: string;
  cardId: string;
  at: number;
  result: 'again' | 'good';
};

export type ReviewItem = {
  cardId: string;
  streak: number;
  lastAt: number;
  dueAt: number;
};

const DAY = 24 * 60 * 60 * 1000;
const GOOD_INTERVALS = [3, 7, 14, 30];

/** Pure, replayable review rule. Storage and the clock are supplied by callers. */
export function reviewSchedule(events: readonly PracticeEvent[]): Map<string, ReviewItem> {
  const schedule = new Map<string, ReviewItem>();
  const seenIds = new Set<string>();
  const chronological = [...events].sort((a, b) => a.at - b.at);
  for (const event of chronological) {
    if (seenIds.has(event.id) || !Number.isFinite(event.at)) continue;
    seenIds.add(event.id);
    const prior = schedule.get(event.cardId);
    const streak = event.result === 'good' ? (prior?.streak ?? 0) + 1 : 0;
    const days = event.result === 'good' ? GOOD_INTERVALS[Math.min(streak - 1, GOOD_INTERVALS.length - 1)] : 1;
    schedule.set(event.cardId, { cardId: event.cardId, streak, lastAt: event.at, dueAt: event.at + days * DAY });
  }
  return schedule;
}

export function dueCardIds(schedule: ReadonlyMap<string, ReviewItem>, now: number): string[] {
  return [...schedule.values()]
    .filter((item) => item.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt || a.cardId.localeCompare(b.cardId))
    .map((item) => item.cardId);
}

/** Schedule one reminder; avoid firing immediately while the user is already studying. */
export function nextReminderAt(schedule: ReadonlyMap<string, ReviewItem>, now: number): number | null {
  const items = [...schedule.values()];
  if (!items.length) return null;
  if (items.some((item) => item.dueAt <= now)) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    return tomorrow.getTime();
  }
  return Math.min(...items.map((item) => item.dueAt));
}
