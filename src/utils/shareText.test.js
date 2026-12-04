import { describe, it, expect, vi } from 'vitest';
import { buildShareText } from './shareText';

vi.mock('./scoreStorage', () => ({ getStatistics: () => ({ currentStreak: 3 }) }));

describe('buildShareText', () => {
  it('names the game, day, level, score and link', () => {
    const text = buildShareText({ puzzleData: { date: '2026-12-04' }, difficulty: 'hard', efficiency: '91.20%' });
    expect(text).toContain("🎅 Santa's Sleigh Route, 4 Dec (Hard)");
    expect(text).toContain('My route scored 91.20% (100% is the shortest) 🔥 3 days in a row');
    expect(text).toContain('?date=2026-12-04&difficulty=hard');
  });
});
