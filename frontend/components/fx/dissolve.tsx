'use client';

/**
 * Scroll-scrubbed pixel dissolve between two section colours. Blocks and letters flip from the
 * top colour to the bottom colour as the band moves up the screen.
 */
import { useEffect, useRef } from 'react';

const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function Dissolve({ top, bottom, className = 'h-[30vh]' }: { top: string; bottom: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    let noise: number[] = [], chars: string[] = [], cols = 0, rows = 0, raf = 0;
    const S = 14;
    const size = () => {
      const d = Math.min(window.devicePixelRatio, 2);
      cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(cv.clientWidth / S); rows = Math.ceil(cv.clientHeight / S);
      noise = Array.from({ length: cols * rows }, Math.random);
      chars = Array.from({ length: cols * rows }, () => CH[(Math.random() * CH.length) | 0]);
      paint();
    };
    const paint = () => {
      raf = 0;
      const r = cv.getBoundingClientRect(), vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      const W = cv.clientWidth, H = cv.clientHeight;
      ctx.fillStyle = bottom; ctx.fillRect(0, 0, W, H);
      ctx.font = `600 ${S - 3}px ui-monospace, "JetBrains Mono", monospace`;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      const edge = 1.25 - p * 1.6; // where the boundary sits (in rows, 0 top .. 1 bottom)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x, v = y / rows + (noise[i] - 0.5) * 0.55;
          if (v < edge) {
            ctx.fillStyle = top; ctx.fillRect(x * S, y * S, S, S);
            if (edge - v < 0.08) { ctx.fillStyle = bottom; ctx.fillText(chars[i], x * S + S / 2, y * S + S / 2 + 1); }
          } else if (v - edge < 0.05) {
            ctx.fillStyle = top; ctx.fillText(chars[i], x * S + S / 2, y * S + S / 2 + 1);
          }
        }
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const ro = new ResizeObserver(size); ro.observe(cv);
    window.addEventListener('scroll', on, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [top, bottom]);
  return <canvas ref={ref} className={`block w-full ${className}`} aria-hidden="true" />;
}
