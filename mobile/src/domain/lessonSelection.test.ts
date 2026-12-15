import { describe, expect, it } from 'vitest';
import { selectLessonCardIds } from './lessonSelection';

const ids = Array.from({ length: 20 }, (_, index) => `food-${index}`);

describe('next five-word lesson', () => {
  it('offers previously unseen words in order across four lessons', () => {
    const seen: Record<string, number> = {};
    for (let lesson = 0; lesson < 4; lesson += 1) {
      const next = selectLessonCardIds(ids, seen);
      expect(next).toEqual(ids.slice(lesson * 5, lesson * 5 + 5));
      next.forEach((id, index) => { seen[id] = lesson * 5 + index + 1; });
    }
  });

  it('recycles the least recently seen words after all twenty', () => {
    const seen = Object.fromEntries(ids.map((id, index) => [id, index + 1]));
    expect(selectLessonCardIds(ids, seen)).toEqual(ids.slice(0, 5));
  });

  it('never repeats a card inside one lesson', () => {
    expect(selectLessonCardIds([...ids.slice(0, 5), ids[0]], {})).toEqual(ids.slice(0, 5));
  });
});
