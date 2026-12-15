/** A question stores only IDs; the UI supplies localized meanings. */
export type PracticeQuestion = {
  cardId: string;
  optionCardIds: string[];
};

export function makeQuestions(cardIds: readonly string[]): PracticeQuestion[] {
  const distinct = [...new Set(cardIds)];
  if (distinct.length < 3) throw new Error('not_enough_options');
  return distinct.map((cardId, index) => {
    const distractors = [distinct[(index + 1) % distinct.length], distinct[(index + 2) % distinct.length]];
    const position = (index * 2 + 1) % 3;
    const optionCardIds = [...distractors];
    optionCardIds.splice(position, 0, cardId);
    return { cardId, optionCardIds };
  });
}

export function isCorrectAnswer(question: PracticeQuestion, selectedCardId: string): boolean {
  return question.cardId === selectedCardId;
}
