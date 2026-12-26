'use client';

/** Text that "decodes": letters flicker through random characters, then settle. Runs on hover and once on mount. */
import { useCallback, useEffect, useRef, useState } from 'react';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/';

export function Scramble({ text, className, playOnMount = false }: { text: string; className?: string; playOnMount?: boolean }) {
  const [out, setOut] = useState(text);
  const raf = useRef(0);
  const play = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const dur = 380 + text.length * 22;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const fixed = Math.floor(p * text.length);
      setOut(text.split('').map((c, i) => (c === ' ' || i < fixed ? c : CHARS[(Math.random() * CHARS.length) | 0])).join(''));
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [text]);
  useEffect(() => { if (playOnMount) play(); return () => cancelAnimationFrame(raf.current); }, [play, playOnMount]);
  return (
    <span className={className} onMouseEnter={play} onFocus={play}>
      <span aria-hidden="true" className="tabular-nums">{out}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
