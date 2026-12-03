import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { loadPuzzle, loadSolution, resetPuzzleIndex, discoverAvailableDates, getMostRecentAvailableDate, checkPuzzleExists } from './puzzleLoader';

// Single puzzle and solution files go through fileFetch. Month files are
// unavailable in these tests unless a test says otherwise, so the older
// single-file path is what gets tested.
const fileFetch = vi.fn();
const withoutMonthFiles = (url) => (url.endsWith('month.json') ? Promise.resolve({ ok: false }) : fileFetch(url));
global.fetch = vi.fn(withoutMonthFiles);

describe('puzzleLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fileFetch.mockReset();
    global.fetch.mockImplementation(withoutMonthFiles);
    resetPuzzleIndex();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadPuzzle', () => {
    it('should load puzzle for today when no date is provided', async () => {
      const mockPuzzle = {
        date: '2025-12-24',
        north_pole: { x: 500, y: 500 },
        houses: [{ id: 1, x: 100, y: 100 }],
        optimal_distance: 1000
      };

      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPuzzle
      });

      const result = await loadPuzzle();

      expect(result.puzzleData).toEqual(mockPuzzle);
      expect(result.isTest).toBe(false);
    });

    it('should load puzzle for specific date when date object is provided', async () => {
      const mockPuzzle = {
        date: '2025-12-01',
        north_pole: { x: 500, y: 500 },
        houses: [{ id: 1, x: 100, y: 100 }],
        optimal_distance: 1000
      };

      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPuzzle
      });

      const dateObj = { year: '2025', month: '12', day: '01' };
      const result = await loadPuzzle(dateObj);

      expect(fileFetch).toHaveBeenCalledWith('/puzzles/2025/12/01_medium.json');
      expect(result.puzzleData).toEqual(mockPuzzle);
      expect(result.isTest).toBe(false);
    });

    it('should construct correct puzzle path from date object', async () => {
      const mockPuzzle = {
        date: '2025-12-15',
        north_pole: { x: 500, y: 500 },
        houses: [],
        optimal_distance: 1000
      };

      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPuzzle
      });

      const dateObj = { year: '2025', month: '12', day: '15' };
      await loadPuzzle(dateObj);

      expect(fileFetch).toHaveBeenCalledWith('/puzzles/2025/12/15_medium.json');
    });

    it('should load puzzle with specified difficulty', async () => {
      const mockPuzzle = {
        date: '2025-12-15',
        north_pole: { x: 500, y: 500 },
        houses: [],
        optimal_distance: 1000
      };

      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockPuzzle
      });

      const dateObj = { year: '2025', month: '12', day: '15' };
      await loadPuzzle(dateObj, 'hard');

      expect(fileFetch).toHaveBeenCalledWith('/puzzles/2025/12/15_hard.json');
    });

    it('should fallback to most recent puzzle when puzzle is not found', async () => {
      const mockRecentPuzzle = {
        date: '2025-12-25',
        north_pole: { x: 500, y: 500 },
        houses: [],
        optimal_distance: 1000
      };

      // Mock fetch sequence:
      // 1. Requested puzzle (99_medium) fails
      // 2. Legacy format for same date (99) fails
      // 3. findMostRecentPuzzle checks 98_medium, 97_medium, ..., 25_medium
      
      fileFetch.mockImplementation((url) => {
        if (url.includes('99_medium.json')) return Promise.resolve({ ok: false });
        if (url.includes('99.json')) return Promise.resolve({ ok: false });
        if (url.includes('25_medium.json')) return Promise.resolve({ 
          ok: true, 
          json: async () => mockRecentPuzzle 
        });
        // For findMostRecentPuzzle loop
        return Promise.resolve({ ok: false });
      });

      const dateObj = { year: '2025', month: '12', day: '99' };
      const result = await loadPuzzle(dateObj);

      expect(result.puzzleData).toEqual(mockRecentPuzzle);
      expect(result.actualDate).toBe('2025-12-25');
    });

    it('should fallback to legacy puzzle format when difficulty puzzle not found', async () => {
      const mockLegacyPuzzle = {
        date: '2025-12-15',
        north_pole: { x: 500, y: 500 },
        houses: [],
        optimal_distance: 1000
      };

      // First fetch fails (difficulty puzzle not found)
      fileFetch.mockResolvedValueOnce({
        ok: false
      });

      // Legacy format for same date succeeds
      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockLegacyPuzzle
      });

      const dateObj = { year: '2025', month: '12', day: '15' };
      const result = await loadPuzzle(dateObj, 'easy');

      expect(fileFetch).toHaveBeenCalledTimes(2);
      expect(fileFetch).toHaveBeenNthCalledWith(1, '/puzzles/2025/12/15_easy.json');
      expect(fileFetch).toHaveBeenNthCalledWith(2, '/puzzles/2025/12/15.json');
      expect(result.puzzleData).toEqual(mockLegacyPuzzle);
    });

    it('should throw error when both puzzle and fallback fail', async () => {
      // All fetches fail
      fileFetch.mockResolvedValue({
        ok: false
      });

      const dateObj = { year: '2025', month: '12', day: '99' };

      await expect(loadPuzzle(dateObj)).rejects.toThrow('Puzzle not found');
    });

    it('should handle network errors gracefully', async () => {
      fileFetch.mockRejectedValueOnce(new Error('Network error'));

      const dateObj = { year: '2025', month: '12', day: '01' };

      await expect(loadPuzzle(dateObj)).rejects.toThrow();
    });
  });

  describe('loadSolution', () => {
    it('should load solution for given puzzle date', async () => {
      const mockSolution = {
        date: '2025-12-15',
        route: [
          { type: 'north_pole', x: 500, y: 500 },
          { type: 'house', id: 1, x: 100, y: 100 },
          { type: 'north_pole', x: 500, y: 500 }
        ],
        optimal_distance: 1000
      };

      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSolution
      });

      const result = await loadSolution('2025-12-15');

      expect(fileFetch).toHaveBeenCalledWith('/puzzles/2025/12/15_medium_solution.json');
      expect(result).toEqual(mockSolution);
    });

    it('should load solution with specified difficulty', async () => {
      const mockSolution = {
        date: '2025-12-15',
        route: [],
        optimal_distance: 1000
      };

      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSolution
      });

      await loadSolution('2025-12-15', 'hard');

      expect(fileFetch).toHaveBeenCalledWith('/puzzles/2025/12/15_hard_solution.json');
    });

    it('should parse date string correctly', async () => {
      const mockSolution = {
        date: '2025-12-01',
        route: [],
        optimal_distance: 1000
      };

      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSolution
      });

      await loadSolution('2025-12-01');

      expect(fileFetch).toHaveBeenCalledWith('/puzzles/2025/12/01_medium_solution.json');
    });

    it('should fallback to legacy solution format when difficulty solution not found', async () => {
      const mockSolution = {
        date: '2025-12-15',
        route: [],
        optimal_distance: 1000
      };

      // First fetch fails (difficulty solution not found)
      fileFetch.mockResolvedValueOnce({
        ok: false
      });

      // Fallback to legacy format succeeds
      fileFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockSolution
      });

      const result = await loadSolution('2025-12-15', 'easy');

      expect(fileFetch).toHaveBeenCalledTimes(2);
      expect(fileFetch).toHaveBeenNthCalledWith(1, '/puzzles/2025/12/15_easy_solution.json');
      expect(fileFetch).toHaveBeenNthCalledWith(2, '/puzzles/2025/12/15_solution.json');
      expect(result).toEqual(mockSolution);
    });

    it('should throw error when solution is not found', async () => {
      // Both difficulty and legacy format fail
      fileFetch.mockResolvedValue({
        ok: false
      });

      await expect(loadSolution('2025-12-99')).rejects.toThrow('Solution not found');
    });

    it('should handle network errors when loading solution', async () => {
      fileFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(loadSolution('2025-12-15')).rejects.toThrow('Network error');
    });
  });

  describe('with the puzzle index', () => {
    const index = {
      easy: ['2026-12-31', '2027-01-06'],
      medium: ['2026-12-30', '2026-12-31', '2027-01-05', '2027-01-06'],
      hard: ['2027-01-06']
    };
    const puzzle = { date: '2027-01-06', north_pole: { x: 500, y: 500 }, houses: [], optimal_distance: 1 };

    beforeEach(() => {
      global.fetch.mockImplementation((url) => {
        if (url.endsWith('puzzles/index.json')) return Promise.resolve({ ok: true, json: async () => index });
        if (url.endsWith('2027/01/06_medium.json')) return Promise.resolve({ ok: true, json: async () => puzzle });
        return Promise.resolve({ ok: false });
      });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('falls back across months to the latest puzzle', async () => {
      const result = await loadPuzzle({ year: '2027', month: '02', day: '01' }, 'medium');
      expect(result.actualDate).toBe('2027-01-06');
      expect(result.puzzleData).toEqual(puzzle);
    });

    it('lists the days of a month from the index', async () => {
      expect(await discoverAvailableDates('2027', '01', 'medium')).toEqual([5, 6]);
      expect(await discoverAvailableDates('2027', '02', 'medium')).toEqual([]);
    });

    it('checks existence from the index without probing files', async () => {
      expect(await checkPuzzleExists('2026', '12', '31', 'medium')).toBe(true);
      expect(await checkPuzzleExists('2026', '12', '29', 'medium')).toBe(false);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('finds the most recent date when the current month has none', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2027, 1, 14));
      expect(await getMostRecentAvailableDate('medium')).toBe('2027-01-06');
    });
  });

  describe('with month files', () => {
    const route = [{ type: 'north_pole', x: 500, y: 500 }, { type: 'house', id: 1, x: 100, y: 100 }, { type: 'north_pole', x: 500, y: 500 }];
    const puzzle = level => ({ date: '2026-12-03', north_pole: { x: 500, y: 500 }, houses: [{ id: 1, x: 100, y: 100 }], optimal_distance: 1, optimal_route: route, level });
    const bundle = { easy: { '03': puzzle('easy') }, medium: { '03': puzzle('medium') }, hard: { '03': puzzle('hard') } };

    beforeEach(() => {
      global.fetch.mockImplementation((url) => {
        if (url.endsWith('2026/12/month.json')) return Promise.resolve({ ok: true, json: async () => bundle });
        return Promise.resolve({ ok: false });
      });
    });

    it('serves every level and day of a month from one download', async () => {
      const easy = await loadPuzzle({ year: '2026', month: '12', day: '03' }, 'easy');
      const hard = await loadPuzzle({ year: '2026', month: '12', day: '03' }, 'hard');
      expect(easy.puzzleData.level).toBe('easy');
      expect(hard.puzzleData.level).toBe('hard');
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('gives easy and medium answers from the month file', async () => {
      expect(await loadSolution('2026-12-03', 'medium')).toEqual({ date: '2026-12-03', route });
    });

    it('never gives hard answers from the month file', async () => {
      await expect(loadSolution('2026-12-03', 'hard')).rejects.toThrow();
    });
  });
});

