import { useEffect, useState } from 'react';

const PAUSE_MS = 300;   // let the last line finish drawing
const FLY_MS = 2400;    // sleigh flies the player's route
const BEST_MS = 1400;   // then the best route draws in gold

const IDLE = { phase: 'idle', progress: 0, best: null };

// After a finished route: Santa flies the player's route, then the shortest
// route draws in gold under it. Hard puzzles keep their answer hidden. With
// reduced motion the gold route appears straight away.
export function useVictoryLap({ gameComplete, puzzleData, difficulty }) {
  const [lap, setLap] = useState(IDLE);

  useEffect(() => {
    if (!gameComplete) {
      setLap(IDLE);
      return undefined;
    }
    const best = difficulty === 'hard' ? null : puzzleData?.optimal_route || null;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setLap({ phase: 'done', progress: 1, best });
      return undefined;
    }
    let frame = null;
    const start = performance.now() + PAUSE_MS;
    const tick = (now) => {
      const t = now - start;
      if (t < 0) {
        setLap({ phase: 'flying', progress: 0, best: null });
      } else if (t < FLY_MS) {
        setLap({ phase: 'flying', progress: t / FLY_MS, best: null });
      } else if (best && t < FLY_MS + BEST_MS) {
        setLap({ phase: 'best', progress: (t - FLY_MS) / BEST_MS, best });
      } else {
        setLap({ phase: 'done', progress: 1, best });
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [gameComplete, puzzleData, difficulty]);

  return lap;
}
