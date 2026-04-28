import { describe, expect, it } from 'vitest';
import { Rng, hashString } from './rng';

describe('Rng', () => {
  it('is deterministic for same seed', () => {
    const a = new Rng('seed-1');
    const b = new Rng('seed-1');
    for (let i = 0; i < 100; i++) expect(a.next()).toBeCloseTo(b.next(), 12);
  });

  it('different seeds produce different sequences', () => {
    const a = new Rng('seed-1');
    const b = new Rng('seed-2');
    expect(a.next()).not.toBe(b.next());
  });

  it('shuffle is deterministic + permutation-preserving', () => {
    const a = new Rng('s').shuffle([1, 2, 3, 4, 5, 6, 7, 8]);
    const b = new Rng('s').shuffle([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(a).toEqual(b);
    expect(a.slice().sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('hashString stable', () => {
    expect(hashString('foo')).toBe(hashString('foo'));
    expect(hashString('foo')).not.toBe(hashString('bar'));
  });
});
