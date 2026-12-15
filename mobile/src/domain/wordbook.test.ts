import { describe, expect, it } from 'vitest';
import { chooseCard, createSession, nextCard, undoChoice } from './session';
import { unknownCardIds } from './wordbook';

const cards = ['a', 'b', 'c', 'd', 'e'];

describe('unknown wordbook', () => {
  it('collects only words marked for learning, including an active session', () => {
    let session = chooseCard(createSession(cards, 5), 'learn', 1, 'one');
    session = nextCard(session);
    session = chooseCard(session, 'know', 2, 'two');
    expect(unknownCardIds([session])).toEqual(['a']);
  });

  it('removes a word after a later know choice, but restores it if that choice is undone', () => {
    const first = chooseCard(createSession(cards, 5), 'learn', 1, 'one');
    const second = chooseCard(createSession(cards, 5), 'know', 2, 'two');
    expect(unknownCardIds([first, second])).toEqual([]);
    expect(unknownCardIds([first, undoChoice(second, 3, 'undo')])).toEqual(['a']);
  });

  it('lets the learner clear a word manually until they mark it unknown again', () => {
    const first = chooseCard(createSession(cards, 5), 'learn', 1, 'one');
    expect(unknownCardIds([first], { a: 1 })).toEqual([]);
    const second = chooseCard(createSession(cards, 5), 'learn', 2, 'two');
    expect(unknownCardIds([first, second], { a: 1 })).toEqual(['a']);
    expect(unknownCardIds([first, undoChoice(second, 3, 'undo')], { a: 1 })).toEqual([]);
  });

  it('adds quiz mistakes to the wordbook and removes them after a later correct recall', () => {
    const first = chooseCard(createSession(cards, 5), 'know', 1, 'one');
    const wrong = { id: 'quiz-1', cardId: 'a', at: 2, result: 'again' as const };
    const right = { id: 'quiz-2', cardId: 'a', at: 3, result: 'good' as const };
    expect(unknownCardIds([first], {}, [wrong])).toEqual(['a']);
    expect(unknownCardIds([first], {}, [wrong, right])).toEqual([]);
    expect(unknownCardIds([first], { a: 2 }, [wrong])).toEqual([]);
  });
});
