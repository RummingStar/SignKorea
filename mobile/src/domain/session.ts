export type Choice = 'know' | 'learn';
export type QueueRole = 'target' | 'spacer' | 'reinforcement';

export type QueueItem = {
  cardId: string;
  role: QueueRole;
};

export type ReviewEvent = {
  id: string;
  kind: 'choice' | 'undo';
  cardId: string;
  choice?: Choice;
  targetEventId?: string;
  at: number;
};

export type Session = {
  id?: string;
  category?: Category;
  targetCount: number;
  queue: QueueItem[];
  cursor: number;
  events: ReviewEvent[];
  lastChoice?: {
    cursor: number;
    at: number;
    eventId: string;
    queueBefore: QueueItem[];
  };
};

export function createSession(
  cardIds: readonly string[],
  targetCount: 5,
  identity?: { id: string; category: Category },
): Session {
  if (targetCount !== 5) throw new Error('five_cards_only');
  const distinct = [...new Set(cardIds)];
  if (distinct.length < targetCount) throw new Error('not_enough_cards');
  return {
    ...identity,
    targetCount,
    queue: distinct.slice(0, targetCount).map((cardId) => ({ cardId, role: 'target' })),
    cursor: 0,
    events: [],
  };
}

export function currentCard(session: Session): QueueItem | undefined {
  return session.queue[session.cursor];
}

export function chooseCard(
  session: Session,
  choice: Choice,
  at: number,
  eventId: string,
): Session {
  const current = currentCard(session);
  if (!current) throw new Error('session_complete');
  if (session.lastChoice?.cursor === session.cursor) throw new Error('already_chosen');
  if (session.events.some((event) => event.id === eventId)) throw new Error('duplicate_event_id');

  const queueBefore = session.queue.map((item) => ({ ...item }));
  return {
    ...session,
    queue: queueBefore,
    events: [
      ...session.events,
      { id: eventId, kind: 'choice', cardId: current.cardId, choice, at },
    ],
    lastChoice: { cursor: session.cursor, at, eventId, queueBefore },
  };
}

export function undoChoice(session: Session, at: number, eventId: string): Session {
  const last = session.lastChoice;
  if (!last || last.cursor !== session.cursor) throw new Error('nothing_to_undo');
  if (at - last.at > 5000 || at < last.at) throw new Error('undo_window_expired');
  if (session.events.some((event) => event.id === eventId)) throw new Error('duplicate_event_id');
  const cardId = session.queue[session.cursor].cardId;
  return {
    ...session,
    queue: last.queueBefore,
    events: [
      ...session.events,
      { id: eventId, kind: 'undo', cardId, targetEventId: last.eventId, at },
    ],
    lastChoice: undefined,
  };
}

export function nextCard(session: Session): Session {
  if (!session.lastChoice || session.lastChoice.cursor !== session.cursor) {
    throw new Error('choice_required');
  }
  return { ...session, cursor: session.cursor + 1, lastChoice: undefined };
}

export function effectiveChoices(session: Session): ReviewEvent[] {
  const undone = new Set(
    session.events
      .filter((event) => event.kind === 'undo')
      .map((event) => event.targetEventId),
  );
  return session.events.filter((event) => event.kind === 'choice' && !undone.has(event.id));
}
import type { Category } from './recommendation';

