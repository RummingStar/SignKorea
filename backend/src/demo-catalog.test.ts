import { describe, expect, it } from 'vitest';
import { demoCardIds, demoDecks } from './demo-catalog';

describe('published demo catalog', () => {
  it('matches the seven twenty-word offline decks', () => {
    expect(demoDecks).toHaveLength(7);
    expect(demoCardIds.size).toBe(140);
    for (const deck of demoDecks) {
      expect(deck.cards).toHaveLength(20);
      expect(new Set(deck.cards.map((card) => card.word)).size).toBe(20);
    }
  });
});
