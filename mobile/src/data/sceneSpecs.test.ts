import { describe, expect, it } from 'vitest';
import { decks } from './catalog';
import { sceneSpecById } from './sceneSpecs';

describe('new vocabulary illustrations', () => {
  it('assigns one explicit scene to each of the 105 new words', () => {
    const newCards = decks.flatMap((deck) => deck.cards.slice(5));
    expect(newCards).toHaveLength(105);
    expect(Object.keys(sceneSpecById)).toHaveLength(105);
    for (const card of newCards) {
      const scene = sceneSpecById[card.id];
      expect(scene, card.id).toBeDefined();
      expect(scene.subject, card.id).not.toBe(scene.detail);
      expect(scene.category, card.id).toBe(card.category);
    }
  });

  it('uses a distinct subject/detail composition within each category', () => {
    for (const deck of decks) {
      const pairs = deck.cards.slice(5).map((card) => {
        const scene = sceneSpecById[card.id];
        return `${scene.subject}/${scene.detail}`;
      });
      expect(new Set(pairs).size, deck.id).toBe(15);
    }
  });
});
