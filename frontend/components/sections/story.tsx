'use client';

import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { STORY } from '@/lib/story';

export function Story() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = Number((e.target as HTMLElement).dataset.i);
        refs.current.forEach((r, j) => r?.classList.toggle('story-on', j === i));
        window.dispatchEvent(new CustomEvent('lx-step', { detail: i }));
      }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <section id="what-we-build" data-map="What we build" data-tone="dark" aria-label="What we build" className="relative bg-[#1b1b19] text-white">
      <div className="halftone pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 px-5 md:px-8 lg:grid-cols-2 lg:gap-12">
        {/* pinned slot: the particle sculpture slides in here */}
        <div className="sticky top-16 z-0 h-[42vh] lg:top-0 lg:h-screen">
          <div id="stage-story" className="absolute inset-0 lg:inset-y-[8vh]" />
        </div>

        <div className="relative z-[11] -mt-[42vh] lg:mt-0 lg:pt-[20vh]">
          {STORY.map((s, i) => (
            <div
              key={s.tag}
              data-i={i}
              ref={(el) => { refs.current[i] = el; }}
              className="story-step flex min-h-[100svh] flex-col justify-end pb-[5vh] lg:min-h-screen lg:justify-center lg:py-10"
            >
              <div className="rounded-[12px] border border-dashed border-white/20 bg-[#232321]/90 p-7 backdrop-blur sm:p-10">
                <span className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-wide text-lime">
                  {String(i + 1).padStart(3, '0')} / {s.tag}
                </span>
                <h2 className="mt-5 text-balance font-display text-4xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-5xl">{s.title}</h2>
                <p className="mt-5 text-base leading-relaxed text-white/65 sm:text-lg">{s.body}</p>
                <ul className="mt-7 grid gap-3">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 border-t border-dashed border-white/15 pt-3 font-mono text-[13px] uppercase tracking-wide text-white/85">
                      <Check size={14} className="shrink-0 text-lime" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
          {/* room for the next section to slide over the pinned sculpture */}
          <div className="h-[60vh] lg:h-screen" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
