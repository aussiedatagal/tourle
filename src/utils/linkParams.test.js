import { describe, it, expect } from 'vitest';
import { readLinkParams, todayString } from './linkParams';

const now = new Date(2026, 11, 10);

describe('readLinkParams', () => {
  it('reads a past date and a level', () => {
    expect(readLinkParams('?date=2026-12-03&difficulty=hard', now)).toEqual({ date: '2026-12-03', difficulty: 'hard' });
  });
  it('accepts today', () => {
    expect(readLinkParams('?date=2026-12-10', now).date).toBe('2026-12-10');
  });
  it('ignores future dates and unknown levels', () => {
    expect(readLinkParams('?date=2026-12-20&difficulty=extreme', now)).toEqual({ date: null, difficulty: null });
  });
  it('ignores malformed dates', () => {
    expect(readLinkParams('?date=12/03/2026', now).date).toBeNull();
  });
  it('formats today with padding', () => {
    expect(todayString(new Date(2027, 0, 6))).toBe('2027-01-06');
  });
});
