import { describe, expect, it } from 'vitest';
import { recommendations } from './recommendation';

describe('journey recommendations', () => {
  it('changes suggestions across journey stages and keeps 3-4 choices', () => {
    const before = recommendations('before');
    const inKorea = recommendations('in-korea');
    const living = recommendations('living');
    expect(before.length).toBeGreaterThanOrEqual(3);
    expect(before.length).toBeLessThanOrEqual(4);
    expect(new Set(before).size).toBe(before.length);
    expect(before).not.toEqual(inKorea);
    expect(inKorea).not.toEqual(living);
  });
});
