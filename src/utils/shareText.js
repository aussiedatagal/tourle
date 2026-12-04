import { getStatistics } from './scoreStorage';

// The message the Share buttons copy: short enough to paste into a chat
export function buildShareText({ puzzleData, difficulty, efficiency }) {
  const date = puzzleData.date.replace(' (Test)', '');
  const url = `${window.location.origin}${window.location.pathname}?date=${date}&difficulty=${difficulty}`;
  const [, month, day] = date.split('-');
  const monthName = new Date(2000, Number(month) - 1, 1).toLocaleString('en-AU', { month: 'short' });
  const level = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const stats = getStatistics();
  const streak = stats && stats.currentStreak > 1 ? ` 🔥 ${stats.currentStreak} days in a row` : '';
  return `🎅 Santa's Sleigh Route, ${Number(day)} ${monthName} (${level})\n`
    + `My route scored ${efficiency} (100% is the shortest)${streak}\n${url}`;
}
