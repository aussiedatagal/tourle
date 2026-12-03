import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AdventCalendar } from './AdventCalendar';

vi.mock('../utils/puzzleLoader', () => ({ discoverAvailableDates: vi.fn(() => Promise.resolve([1, 2, 3, 4])) }));
vi.mock('../utils/scoreStorage', () => ({
  getBestScore: vi.fn((date) => (date === '2026-12-02' ? { efficiency: '97.40%' } : null))
}));

describe('AdventCalendar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12));
  });
  afterEach(() => vi.useRealTimers());

  it('opens doors up to today and locks the rest', async () => {
    render(<AdventCalendar selectedDate="2026-12-03" onDateChange={() => {}} />);
    await waitFor(() => expect(screen.getByLabelText('3')).not.toBeDisabled());
    expect(screen.getByLabelText('4, opens on the day')).toBeDisabled();
    expect(screen.getByLabelText('25, opens on the day')).toBeDisabled();
    expect(screen.getAllByRole('button')).toHaveLength(31);
  });

  it('shows the best score on finished days', async () => {
    render(<AdventCalendar selectedDate="2026-12-03" onDateChange={() => {}} />);
    await waitFor(() => expect(screen.getByLabelText('2, done, best 97%')).toBeInTheDocument());
    expect(screen.getByText('97%')).toBeInTheDocument();
  });

  it('picks a day when its door is tapped', async () => {
    const onDateChange = vi.fn();
    render(<AdventCalendar selectedDate="2026-12-03" onDateChange={onDateChange} />);
    await waitFor(() => expect(screen.getByLabelText('1')).not.toBeDisabled());
    fireEvent.click(screen.getByLabelText('1'));
    expect(onDateChange).toHaveBeenCalledWith('2026-12-01');
  });
});
