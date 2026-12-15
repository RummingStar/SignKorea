/// <reference types="node" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allCards } from './catalog';

describe('bundled picture-card QA', () => {
  it('maps each available photograph to its matching original card', () => {
    const source = readFileSync(join(process.cwd(), 'src', 'ui', 'cardPhotos.ts'), 'utf8');
    const mappedIds = [...source.matchAll(/'([a-z]+-\d+)': require\('\.\.\/\.\.\/assets\/cards\/([a-z]+-\d+)\.png'\)/g)];
    expect(mappedIds).toHaveLength(35);
    expect(mappedIds.every((match) => allCards.some((card) => card.id === match[1]))).toBe(true);
    expect(mappedIds.every((match) => match[1] === match[2])).toBe(true);
  });

  it('has one valid, distinct portrait PNG for each photo-backed word', () => {
    const hashes = new Set<string>();
    for (const card of allCards.filter((item) => Number(item.id.split('-')[1]) < 5)) {
      const image = readFileSync(join(process.cwd(), 'assets', 'cards', `${card.id}.png`));
      expect(image.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      const width = image.readUInt32BE(16);
      const height = image.readUInt32BE(20);
      expect(width).toBeGreaterThanOrEqual(800);
      expect(height).toBeGreaterThan(width);
      hashes.add(createHash('sha256').update(image).digest('hex'));
    }
    expect(hashes.size).toBe(35);
  });
});
