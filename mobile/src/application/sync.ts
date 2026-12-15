import type { Category, Journey } from '../domain/recommendation';
import type { Session } from '../domain/session';

export type SyncLocale = 'ko' | 'en';
export type SyncableSession = Session & { id: string; category: Category };

type SyncEventBase = {
  id: string;
  guestId: string;
  sessionId: string;
  cardId: string;
  cardVersion: number;
  at: number;
};

export type SyncEvent = SyncEventBase & (
  | { kind: 'choice'; choice: 'know' | 'learn' }
  | { kind: 'undo'; targetEventId: string }
);

export interface ReviewSyncPort {
  upsertGuest(guest: { id: string; locale: SyncLocale; journey: Journey }): Promise<void>;
  upsertSession(session: {
    id: string;
    guestId: string;
    category: Category;
    targetCount: number;
  }): Promise<void>;
  pushEvents(events: readonly SyncEvent[]): Promise<string[]>;
}

export type SyncStudyInput = {
  guestId: string;
  locale: SyncLocale;
  journey: Journey;
  sessions: readonly SyncableSession[];
  acknowledgedIds: readonly string[];
};

export function isSyncableSession(session: Session): session is SyncableSession {
  return Boolean(session.id && session.category);
}

function toSyncEvent(guestId: string, session: SyncableSession, event: Session['events'][number]): SyncEvent {
  const base: SyncEventBase = {
    id: event.id,
    guestId,
    sessionId: session.id,
    cardId: event.cardId,
    cardVersion: 1,
    at: event.at,
  };
  if (event.kind === 'choice' && event.choice) {
    return { ...base, kind: 'choice', choice: event.choice };
  }
  if (event.kind === 'undo' && event.targetEventId) {
    return { ...base, kind: 'undo', targetEventId: event.targetEventId };
  }
  throw new Error('invalid_local_event');
}

export async function syncStudy(input: SyncStudyInput, port: ReviewSyncPort): Promise<string[]> {
  const already = new Set(input.acknowledgedIds);
  const pending = input.sessions.map((session) => ({
    session,
    events: session.events
      .filter((event) => !already.has(event.id))
      .map((event) => toSyncEvent(input.guestId, session, event)),
  })).filter((group) => group.events.length > 0);
  if (pending.length === 0) return [...already];

  await port.upsertGuest({ id: input.guestId, locale: input.locale, journey: input.journey });
  const acknowledged = new Set(already);
  for (const group of pending) {
    await port.upsertSession({
      id: group.session.id,
      guestId: input.guestId,
      category: group.session.category,
      targetCount: group.session.targetCount,
    });
    for (let offset = 0; offset < group.events.length; offset += 100) {
      const batch = group.events.slice(offset, offset + 100);
      const receipts = new Set(await port.pushEvents(batch));
      if (batch.some((event) => !receipts.has(event.id))) {
        throw new Error('missing_acknowledgement');
      }
      batch.forEach((event) => acknowledged.add(event.id));
    }
  }
  return [...acknowledged];
}
