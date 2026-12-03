import { useEffect, useMemo, useState } from 'react';
import { discoverAvailableDates } from '../utils/puzzleLoader';
import { getBestScore } from '../utils/scoreStorage';
import { todayString } from '../utils/linkParams';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// One door per day of the month. Doors open once their day arrives; days
// you've finished show your best score at this level.
export function AdventCalendar({ selectedDate, onDateChange, difficulty = 'medium', refreshKey }) {
  const today = todayString();
  const [year, month] = (selectedDate || today).split('-');
  const [available, setAvailable] = useState(null);

  useEffect(() => {
    let current = true;
    discoverAvailableDates(year, month, difficulty).then(days => {
      if (current) setAvailable(new Set(days));
    });
    return () => { current = false; };
  }, [year, month, difficulty]);

  const doors = useMemo(() => {
    const count = new Date(Number(year), Number(month), 0).getDate();
    return Array.from({ length: count }, (_, i) => {
      const day = i + 1;
      const date = `${year}-${month}-${String(day).padStart(2, '0')}`;
      const best = getBestScore(date, difficulty);
      let state = 'open';
      if (date > today) state = 'locked';
      else if (available && !available.has(day)) state = 'missing';
      return { day, date, state, best: best ? Math.round(parseFloat(best.efficiency)) : null };
    });
    // refreshKey re-reads saved scores after a finished route
  }, [year, month, difficulty, available, today, refreshKey]);

  return (
    <nav className="advent" aria-label={`${MONTHS[Number(month) - 1]} puzzles`}>
      <h2 className="advent-title">{MONTHS[Number(month) - 1]} {year}</h2>
      <div className="advent-grid">
        {doors.map(door => {
          const selected = door.date === selectedDate;
          const label = door.state === 'locked'
            ? `${door.day}, opens on the day`
            : door.state === 'missing'
              ? `${door.day}, no puzzle`
              : `${door.day}${door.best !== null ? `, done, best ${door.best}%` : ''}`;
          return (
            <button
              key={door.date}
              type="button"
              className={`advent-door is-${door.state}${door.best !== null ? ' is-done' : ''}${selected ? ' is-selected' : ''}${door.day === 25 ? ' is-christmas' : ''}`}
              disabled={door.state !== 'open'}
              aria-pressed={selected}
              aria-label={label}
              onClick={() => onDateChange(door.date)}
            >
              <span className="advent-day">{door.day}</span>
              {door.best !== null && <span className="advent-score">{door.best}%</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
