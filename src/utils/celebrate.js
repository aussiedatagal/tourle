import confetti from 'canvas-confetti';

// Confetti for a finished route. It plays while Santa flies the route, so it
// is gone before the result box opens. Skipped for reduced motion.
export function celebrate() {
  if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {};
  const duration = 2500;
  const end = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };
  const between = (min, max) => Math.random() * (max - min) + min;
  const timer = setInterval(() => {
    const left = end - Date.now();
    if (left <= 0) {
      clearInterval(timer);
      return;
    }
    const particleCount = 40 * (left / duration);
    confetti({ ...defaults, particleCount, origin: { x: between(0.1, 0.3), y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount, origin: { x: between(0.7, 0.9), y: Math.random() - 0.2 } });
  }, 250);
  return () => clearInterval(timer);
}
