'use client';

/** A big sentence whose words light up one by one as you scroll past it. */
import { useEffect, useRef } from 'react';

const TEXT = 'Most agencies go quiet after launch. We stay. Same people, same WhatsApp group, for six months after your site goes live. Because a website is not a one-time thing, it is part of how your business runs.';
const HIGHLIGHT = new Set(['stay.', 'six', 'months', 'business']);

export function Statement() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLSpanElement>('.scrub-word'));
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section aria-label="Our promise" className="relative py-24 sm:py-36">
      <div ref={ref} className="mx-auto max-w-[1200px] px-5 md:px-8">
        <p className="font-display text-[1.9rem] font-semibold leading-[1.15] tracking-tightest sm:text-5xl lg:text-[4.2rem]">
          {TEXT.split(' ').map((w, i) => (
            <span key={i}>
              <span className={`scrub-word ${HIGHLIGHT.has(w) ? 'scrub-hl' : ''}`}>{w}</span>{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
