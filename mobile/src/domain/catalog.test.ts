import { describe, expect, it } from 'vitest';
import { allCards, decks } from '../data/catalog';
import { cardArtById } from '../data/cardArt';

describe('learning catalog', () => {
  it('provides twenty distinct words for every category', () => {
    expect(decks).toHaveLength(7);
    expect(allCards).toHaveLength(140);
    expect(new Set(allCards.map((card) => card.id)).size).toBe(allCards.length);
    for (const deck of decks) {
      expect(deck.cards).toHaveLength(20);
      expect(deck.cards[0].word.length).toBeGreaterThan(1);
      expect(new Set(deck.cards.map((card) => card.word)).size).toBe(20);
      expect(deck.cards.every((card) => card.category === deck.id)).toBe(true);
    }
  });

  it('gives every card a useful Korean and English explanation', () => {
    for (const card of allCards) {
      expect(card.meaning.ko).not.toBe(card.word);
      expect(card.meaning.ko.length).toBeGreaterThan(4);
      expect(card.meaning.en.length, card.id).toBeGreaterThan(3);
      expect(card.context.ko.length).toBeGreaterThan(15);
      expect(card.context.en.length).toBeGreaterThan(15);
      expect(card.context.ko).not.toMatch(/표지나 간판에서 자주 볼 수 있는 표현입니다/);
    }
  });

  it('pairs every word with its own descriptive visual scene', () => {
    expect(Object.keys(cardArtById)).toHaveLength(allCards.length);
    for (const card of allCards) {
      const art = cardArtById[card.id];
      expect(art).toBeDefined();
      expect(art.symbol.length).toBeGreaterThan(0);
      expect(art.scene.ko.length).toBeGreaterThan(3);
      expect(art.scene.en.length, card.id).toBeGreaterThan(5);
      expect(art.scene.ko).not.toBe(card.word);
    }
  });
});
