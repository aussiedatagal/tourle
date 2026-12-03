import { useEffect, useRef } from 'react';

const FLAKES = 45;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// Light snow drawn over the map. Taps pass straight through it. With reduced
// motion it is a still scatter of flakes.
export function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let width = 0;
    let height = 0;
    let frame = null;
    const ratio = window.devicePixelRatio || 1;
    const flakes = Array.from({ length: FLAKES }, () => ({
      x: Math.random(), y: Math.random(),
      r: 1 + Math.random() * 2.2,
      speed: 0.00025 + Math.random() * 0.0005,
      drift: Math.random() * Math.PI * 2
    }));

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x * width, f.y * height, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = () => {
      for (const f of flakes) {
        f.y += f.speed * 16;
        f.drift += 0.01;
        f.x += Math.sin(f.drift) * 0.0004;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (frame === null && !document.hidden && !prefersReducedMotion()) frame = requestAnimationFrame(step);
    };
    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    draw();
    start();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { resize(); draw(); }) : null;
    observer?.observe(canvas);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />;
}
