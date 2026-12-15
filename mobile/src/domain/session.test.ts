import { describe, expect, it } from 'vitest';
import { chooseCard, createSession, nextCard, undoChoice } from './session';

const ids = ['a', 'b', 'c', 'd', 'e'];

describe('learning session rules', () => {
  it('starts with five unique target cards', () => {
    const session = createSession(ids, 5);
    expect(session.queue.map((item) => item.cardId)).toEqual(ids);
    expect(session.cursor).toBe(0);
    expect(session.targetCount).toBe(5);
  });

  it('keeps a lesson to exactly five cards even when a word is unknown', () => {
    const chosen = chooseCard(createSession(ids, 5), 'learn', 1000, 'event-1');
    expect(chosen.queue.map((item) => item.cardId)).toEqual(ids);
  });

  it('does not add extra cards when the last word is unknown', () => {
    let session = createSession(ids, 5);
    for (let index = 0; index < 4; index += 1) {
      session = nextCard(chooseCard(session, 'know', index * 1000, 'spacer-event-' + index));
    }
    session = chooseCard(session, 'learn', 5000, 'event-last');
    expect(session.queue.map((item) => item.cardId)).toEqual(ids);
  });

  it('allows undo within five seconds but not after it', () => {
    const chosen = chooseCard(createSession(ids, 5), 'know', 1000, 'event-1');
    expect(undoChoice(chosen, 5999, 'undo-1').events.at(-1)?.kind).toBe('undo');
    expect(() => undoChoice(chosen, 6001, 'undo-2')).toThrow('undo_window_expired');
  });

  it('rejects a ten-card lesson', () => {
    expect(() => createSession([...ids, 'f', 'g', 'h', 'i', 'j'], 10 as 5)).toThrow('five_cards_only');
  });
});
