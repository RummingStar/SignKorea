import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decks } from './catalog';

describe('learning-card photos', () => {
  it('has a distinct local photo for every word in every deck', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/ui/cardPhotos.ts'), 'utf8');
    const cards = decks.flatMap((deck) => deck.cards);
    expect(cards).toHaveLength(140);
    const mappings = new Map(Array.from(source.matchAll(/'([^']+)': require\('\.\.\/\.\.\/([^']+)'\)/g), (match) => [match[1], match[2]]));
    expect([...mappings.keys()].sort()).toEqual(cards.map((card) => card.id).sort());
    expect(new Set(mappings.values()).size).toBe(cards.length);

    for (const card of cards) {
      const path = mappings.get(card.id)!;
      expect(existsSync(resolve(process.cwd(), path)), `${card.id} image is missing`).toBe(true);
    }
  });
});
