type ReviewEventBase = {
  id: string;
  guestId: string;
  sessionId: string;
  cardId: string;
  cardVersion: number;
  at: number;
};

export type ReviewEventInput = ReviewEventBase & (
  | { kind: 'choice'; choice: 'know' | 'learn' }
  | { kind: 'undo'; targetEventId: string }
);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeClientId(input: unknown): string | undefined {
  if (input === undefined) return undefined;
  if (typeof input !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(input)) {
    throw new Error('invalid_client_id');
  }
  return input;
}

export function isLocalDemoRequest(mode: string | undefined, hostname: string): boolean {
  return mode === 'local-demo' && (hostname === 'localhost' || hostname === '127.0.0.1');
}

export function normalizeReviewBatch(input: unknown): ReviewEventInput[] {
  if (!Array.isArray(input)) throw new Error('invalid_review_batch');
  if (input.length > 100) throw new Error('batch_too_large');
  const byId = new Map<string, ReviewEventInput>();
  for (const item of input) {
    if (
      !isObject(item) ||
      typeof item.id !== 'string' || item.id.length < 1 || item.id.length > 100 ||
      typeof item.guestId !== 'string' || item.guestId.length < 1 ||
      typeof item.sessionId !== 'string' || item.sessionId.length < 1 ||
      typeof item.cardId !== 'string' || item.cardId.length < 1 ||
      !Number.isInteger(item.cardVersion) || Number(item.cardVersion) < 1 ||
      (item.kind !== undefined && item.kind !== 'choice' && item.kind !== 'undo') ||
      typeof item.at !== 'number' || !Number.isFinite(item.at) || item.at < 0
    ) {
      throw new Error('invalid_review_event');
    }
    const base: ReviewEventBase = {
      id: item.id,
      guestId: item.guestId,
      sessionId: item.sessionId,
      cardId: item.cardId,
      cardVersion: Number(item.cardVersion),
      at: item.at,
    };
    let event: ReviewEventInput;
    if (item.kind === 'undo') {
      if (typeof item.targetEventId !== 'string' || item.targetEventId.length < 1 ||
        item.targetEventId.length > 100 || item.choice !== undefined) {
        throw new Error('invalid_review_event');
      }
      event = { ...base, kind: 'undo', targetEventId: item.targetEventId };
    } else {
      if ((item.choice !== 'know' && item.choice !== 'learn') || item.targetEventId !== undefined) {
        throw new Error('invalid_review_event');
      }
      event = { ...base, kind: 'choice', choice: item.choice };
    }
    const prior = byId.get(event.id);
    if (prior && JSON.stringify(prior) !== JSON.stringify(event)) {
      throw new Error('conflicting_event_id');
    }
    byId.set(event.id, event);
  }
  return [...byId.values()];
}
