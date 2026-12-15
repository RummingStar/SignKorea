import { describe, expect, it } from 'vitest';
import { cardById, decks } from './catalog';
import { missions } from './missions';

describe('real-world missions', () => {
  it('provides one reviewed scenario for each category', () => {
    expect(missions).toHaveLength(decks.length);
    expect(new Set(missions.map((mission) => mission.category)).size).toBe(decks.length);
    for (const mission of missions) {
      expect(mission.prompt.ko.length).toBeGreaterThan(8);
      expect(mission.prompt.en.length).toBeGreaterThan(12);
      expect(mission.optionCardIds).toHaveLength(3);
      expect(new Set(mission.optionCardIds).size).toBe(3);
      expect(mission.optionCardIds).toContain(mission.correctCardId);
      expect(mission.optionCardIds.every((id) => cardById.get(id)?.category === mission.category)).toBe(true);
    }
  });
});
