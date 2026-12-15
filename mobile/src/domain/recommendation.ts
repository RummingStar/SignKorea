export type Journey = 'before' | 'in-korea' | 'living' | 'exploring';
export type Category =
  | 'food'
  | 'transport'
  | 'essentials'
  | 'daily'
  | 'shopping'
  | 'stay'
  | 'safety';

const byJourney: Record<Journey, readonly Category[]> = {
  before: ['transport', 'stay', 'food', 'essentials'],
  'in-korea': ['transport', 'food', 'shopping', 'essentials'],
  living: ['essentials', 'daily', 'shopping', 'food'],
  exploring: ['food', 'shopping', 'stay'],
};

export function recommendations(journey: Journey): Category[] {
  return [...byJourney[journey]];
}
