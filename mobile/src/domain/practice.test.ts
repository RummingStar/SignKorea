import { describe, expect, it } from 'vitest';
import { makeQuestions, isCorrectAnswer } from './practice';

describe('five-word practice', () => {
  const ids = ['food-0', 'food-1', 'food-2', 'food-3', 'food-4'];

  it('makes one three-choice question per word without duplicate options', () => {
    const questions = makeQuestions(ids);
    expect(questions).toHaveLength(5);
    expect(questions.map((question) => question.cardId)).toEqual(ids);
    for (const question of questions) {
      expect(question.optionCardIds).toHaveLength(3);
      expect(new Set(question.optionCardIds).size).toBe(3);
      expect(question.optionCardIds).toContain(question.cardId);
    }
    expect(new Set(questions.map((question) => question.optionCardIds.indexOf(question.cardId))).size).toBeGreaterThan(1);
  });

  it('grades a selected card id, including wrong and missing answers', () => {
    const [question] = makeQuestions(ids);
    expect(isCorrectAnswer(question, question.cardId)).toBe(true);
    expect(isCorrectAnswer(question, question.optionCardIds.find((id) => id !== question.cardId)!)).toBe(false);
    expect(isCorrectAnswer(question, '')).toBe(false);
  });

  it('rejects too few distinct cards', () => {
    expect(() => makeQuestions(['a', 'a', 'b'])).toThrow('not_enough_options');
  });
});
