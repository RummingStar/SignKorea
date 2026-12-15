import { decks } from '../../mobile/src/data/catalog';

type DemoDeck = {
  id: string;
  title: { en: string; ko: string };
  cards: { id: string; word: string; meaning: { en: string; ko: string } }[];
};

// Keep the Worker catalog aligned with the offline app's reviewed vocabulary.
export const demoDecks: DemoDeck[] = decks.map((deck) => ({
  id: deck.id,
  title: deck.title,
  cards: deck.cards.map(({ id, word, meaning }) => ({ id, word, meaning })),
}));

export const demoCardIds = new Set(demoDecks.flatMap((deck) => deck.cards.map((card) => card.id)));
