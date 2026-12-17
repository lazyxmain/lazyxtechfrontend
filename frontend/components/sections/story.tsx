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
    <section id="what-we-build" aria-label="What we build" className="relative">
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
              <div className="rounded-3xl border border-border bg-surface/80 p-7 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.35)] backdrop-blur sm:p-10">
                <span className="inline-flex items-center gap-2 rounded-full bg-lime/[0.15] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#037a64]">
                  {String(i + 1).padStart(2, '0')} · {s.tag}
                </span>
                <h2 className="mt-5 text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tightest sm:text-5xl">{s.title}</h2>
                <p className="mt-5 text-base leading-relaxed text-foreground-muted sm:text-lg">{s.body}</p>
                <ul className="mt-7 grid gap-3">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-sm sm:text-base">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-background"><Check size={13} /></span>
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
