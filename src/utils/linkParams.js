const LEVELS = ['easy', 'medium', 'hard'];

export function todayString(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Reads ?date=YYYY-MM-DD&difficulty=level from a shared link.
// Dates after today are ignored so links can't open puzzles early.
export function readLinkParams(search = window.location.search, now = new Date()) {
  const params = new URLSearchParams(search);
  const date = params.get('date') || '';
  const difficulty = params.get('difficulty');
  return {
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= todayString(now) ? date : null,
    difficulty: LEVELS.includes(difficulty) ? difficulty : null
  };
}
