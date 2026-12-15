import { describe, expect, it } from 'vitest';
import { isLocalDemoRequest, normalizeClientId, normalizeReviewBatch } from './validation';

const event = {
  id: 'event-1',
  guestId: 'guest-1',
  sessionId: 'session-1',
  cardId: 'food-0',
  cardVersion: 1,
  choice: 'know',
  at: 1000,
};

describe('review sync validation', () => {
  it('deduplicates an identical retry in a batch', () => {
    expect(normalizeReviewBatch([event, event])).toHaveLength(1);
  });

  it('rejects conflicting copies with the same event ID', () => {
    expect(() => normalizeReviewBatch([event, { ...event, choice: 'learn' }])).toThrow('conflicting_event_id');
  });

  it('rejects invalid choices and oversized batches', () => {
    expect(() => normalizeReviewBatch([{ ...event, choice: 'maybe' }])).toThrow('invalid_review_event');
    expect(() => normalizeReviewBatch(Array.from({ length: 101 }, (_, index) => ({ ...event, id: 'id-' + index })))).toThrow('batch_too_large');
  });

  it('accepts a linked undo event without treating it as a new answer', () => {
    expect(normalizeReviewBatch([
      event,
      {
        id: 'undo-1', kind: 'undo', guestId: 'guest-1', sessionId: 'session-1',
        cardId: 'food-0', cardVersion: 1, targetEventId: 'event-1', at: 4000,
      },
    ])).toEqual([
      { ...event, kind: 'choice' },
      {
        id: 'undo-1', kind: 'undo', guestId: 'guest-1', sessionId: 'session-1',
        cardId: 'food-0', cardVersion: 1, targetEventId: 'event-1', at: 4000,
      },
    ]);
  });

  it('rejects an undo without its target event ID', () => {
    expect(() => normalizeReviewBatch([{
      id: 'undo-1', kind: 'undo', guestId: 'guest-1', sessionId: 'session-1',
      cardId: 'food-0', cardVersion: 1, at: 4000,
    }])).toThrow('invalid_review_event');
  });
});

describe('offline identity validation', () => {
  it('allows an omitted ID for existing API clients and a stable client ID for offline retries', () => {
    expect(normalizeClientId(undefined)).toBeUndefined();
    expect(normalizeClientId('local-session_123')).toBe('local-session_123');
  });

  it('rejects malformed or oversized client IDs', () => {
    expect(() => normalizeClientId('../other')).toThrow('invalid_client_id');
    expect(() => normalizeClientId('x'.repeat(101))).toThrow('invalid_client_id');
  });
});

describe('local demo access', () => {
  it('permits only the loopback host with the explicit local mode', () => {
    expect(isLocalDemoRequest('local-demo', '127.0.0.1')).toBe(true);
    expect(isLocalDemoRequest('local-demo', 'localhost')).toBe(true);
    expect(isLocalDemoRequest('local-demo', 'example.workers.dev')).toBe(false);
    expect(isLocalDemoRequest('local-demo', '127.0.0.1.evil.example')).toBe(false);
    expect(isLocalDemoRequest('production', 'localhost')).toBe(false);
  });
});
