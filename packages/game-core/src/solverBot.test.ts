import { describe, expect, it } from 'vitest';
import { generateLevel } from './generator';
import { isSolvable, solve } from './solverBot';
import type { Theme } from './types';

const TEST_THEME: Theme = {
  id: 'animal',
  name: 'test',
  unlockType: 'free',
  palette: { primary: '#000', secondary: '#000', bg: '#fff' },
  tiles: [
    { emoji: '🐶', bgColor: '#fff', label: '강아지' },
    { emoji: '🐱', bgColor: '#fff', label: '고양이' },
    { emoji: '🐰', bgColor: '#fff', label: '토끼' },
    { emoji: '🦊', bgColor: '#fff', label: '여우' },
    { emoji: '🐻', bgColor: '#fff', label: '곰' },
    { emoji: '🐼', bgColor: '#fff', label: '판다' },
    { emoji: '🐨', bgColor: '#fff', label: '코알라' },
    { emoji: '🐯', bgColor: '#fff', label: '호랑이' },
    { emoji: '🦁', bgColor: '#fff', label: '사자' },
    { emoji: '🐮', bgColor: '#fff', label: '소' },
    { emoji: '🐷', bgColor: '#fff', label: '돼지' },
    { emoji: '🐸', bgColor: '#fff', label: '개구리' },
    { emoji: '🐵', bgColor: '#fff', label: '원숭이' },
    { emoji: '🐔', bgColor: '#fff', label: '닭' },
    { emoji: '🐧', bgColor: '#fff', label: '펭귄' },
    { emoji: '🐢', bgColor: '#fff', label: '거북이' },
    { emoji: '🦉', bgColor: '#fff', label: '부엉이' },
    { emoji: '🦄', bgColor: '#fff', label: '유니콘' },
  ],
};

describe('solver bot end-to-end', () => {
  it('solves easy level 1', () => {
    const state = generateLevel({ level: 1, theme: TEST_THEME, seed: 'lv1' });
    expect(solve(state)).toBe(true);
  });

  it('solves level 50', () => {
    const state = generateLevel({ level: 50, theme: TEST_THEME, seed: 'lv50' });
    expect(isSolvable(state)).toBe(true);
  });

  it('solves level 100', () => {
    const state = generateLevel({ level: 100, theme: TEST_THEME, seed: 'lv100' });
    expect(isSolvable(state)).toBe(true);
  });

  it('100 distinct seeded levels are all generated as solvable', () => {
    let solved = 0;
    const total = 100;
    for (let i = 0; i < total; i++) {
      const state = generateLevel({
        level: 1 + (i % 100),
        theme: TEST_THEME,
        seed: `bench-${i}`,
      });
      if (solve(state)) solved++;
    }
    // generator already filters; expect 100% solvable here.
    expect(solved).toBe(total);
  });
});
