'use client';

/** A faint field of random monospace characters that slowly flickers, used behind dark sections. */
import { useEffect, useRef } from 'react';

const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/.:';

export function NoiseField({ className = '', alpha = 0.09 }: { className?: string; alpha?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let grid: string[] = [], cols = 0, rows = 0, raf = 0, visible = false, last = 0;
    const cw = 11, ch = 17;
    const size = () => {
      const d = Math.min(window.devicePixelRatio, 2);
      cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(cv.clientWidth / cw); rows = Math.ceil(cv.clientHeight / ch);
      grid = Array.from({ length: cols * rows }, () => (Math.random() < 0.55 ? ' ' : CH[(Math.random() * CH.length) | 0]));
      paint();
    };
    const paint = () => {
      ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
      ctx.font = '11px ui-monospace, "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';
      ctx.fillStyle = `rgba(233,229,221,${alpha})`;
      for (let i = 0; i < grid.length; i++) if (grid[i] !== ' ') ctx.fillText(grid[i], (i % cols) * cw, ((i / cols) | 0) * ch);
    };
    const loop = (ms: number) => {
      raf = 0;
      if (!visible || still) return;
      if (ms - last > 90) {
        last = ms;
        for (let k = 0; k < grid.length * 0.01; k++) {
          const i = (Math.random() * grid.length) | 0;
          grid[i] = Math.random() < 0.55 ? ' ' : CH[(Math.random() * CH.length) | 0];
        }
        paint();
      }
      raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); });
    io.observe(cv);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [alpha]);
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />;
}
