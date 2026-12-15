import { describe, expect, it } from 'vitest';
import { chooseCard, createSession, undoChoice } from '../domain/session';
import { syncStudy, type ReviewSyncPort } from './sync';

const cardIds = ['food-0', 'food-1', 'food-2', 'food-3', 'food-4'];

function studySession() {
  const chosen = chooseCard(createSession(cardIds, 5), 'learn', 1000, 'choice-1');
  return { ...undoChoice(chosen, 4000, 'undo-1'), id: 'session-1', category: 'food' as const };
}

function fakePort(acknowledge = true) {
  const calls: string[] = [];
  const port: ReviewSyncPort = {
    async upsertGuest(guest) { calls.push('guest:' + guest.id); },
    async upsertSession(session) { calls.push('session:' + session.id); },
    async pushEvents(events) {
      calls.push('events:' + events.map((event) => event.kind).join(','));
      return acknowledge ? events.map((event) => event.id) : [];
    },
  };
  return { calls, port };
}

describe('offline review sync', () => {
  it('sends an undo event and returns acknowledged IDs without mutating local history', async () => {
    const { calls, port } = fakePort();
    const session = studySession();
    const acked = await syncStudy({
      guestId: 'guest-1', locale: 'en', journey: 'before', sessions: [session], acknowledgedIds: [],
    }, port);
    expect(calls).toEqual(['guest:guest-1', 'session:session-1', 'events:choice,undo']);
    expect(acked).toEqual(['choice-1', 'undo-1']);
    expect(session.events).toHaveLength(2);
  });

  it('retries only unacknowledged events and detects missing acknowledgements', async () => {
    const { calls, port } = fakePort();
    const state = {
      guestId: 'guest-1', locale: 'en' as const, journey: 'before' as const,
      sessions: [studySession()], acknowledgedIds: ['choice-1'],
    };
    expect(await syncStudy(state, port)).toEqual(['choice-1', 'undo-1']);
    expect(calls.at(-1)).toBe('events:undo');
    await expect(syncStudy({ ...state, acknowledgedIds: [] }, fakePort(false).port))
      .rejects.toThrow('missing_acknowledgement');
  });

  it('does not call the network when every event is already acknowledged', async () => {
    const { calls, port } = fakePort();
    expect(await syncStudy({
      guestId: 'guest-1', locale: 'en', journey: 'before',
      sessions: [studySession()], acknowledgedIds: ['choice-1', 'undo-1'],
    }, port)).toEqual(['choice-1', 'undo-1']);
    expect(calls).toEqual([]);
  });
});
