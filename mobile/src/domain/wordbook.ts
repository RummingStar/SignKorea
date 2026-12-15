import { effectiveChoices, type Session } from './session';
import type { PracticeEvent } from './review';

/** The latest effective answer for a word decides whether it needs practice. */
export function unknownCardIds(
  sessions: readonly Session[],
  dismissedAt: Readonly<Record<string, number>> = {},
  practiceEvents: readonly PracticeEvent[] = [],
): string[] {
  const unknown = new Map<string, number>();
  const decisions = [
    ...sessions.flatMap((session) => effectiveChoices(session).map((event) => ({ id: event.id, cardId: event.cardId, at: event.at, result: event.choice === 'know' ? 'good' as const : 'again' as const }))),
    ...practiceEvents,
  ].sort((a, b) => a.at - b.at);
  const seenIds = new Set<string>();
  for (const event of decisions) {
    if (seenIds.has(event.id)) continue;
    seenIds.add(event.id);
    if (event.result === 'again') {
      unknown.delete(event.cardId);
      unknown.set(event.cardId, event.at);
    } else {
      unknown.delete(event.cardId);
    }
  }
  return [...unknown]
    .filter(([id, learnedAt]) => (dismissedAt[id] ?? -1) < learnedAt)
    .map(([id]) => id);
}
