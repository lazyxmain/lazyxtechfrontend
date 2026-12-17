'use client';

/** Dark carousel: the quote types itself out, with [<] 01 / 03 [>] controls like a terminal pager. */
import { useEffect, useState } from 'react';
import { TESTIMONIALS } from '@/lib/testimonials';
import { Lines } from '@/components/fx/lines';
import { useInViewOnce } from '@/components/use-in-view';
import { cn } from '@/lib/utils';

const initials = (n: string) => n.replace('Dr. ', '').split(' ').map((w) => w[0]).join('').slice(0, 2);

export function Testimonials() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [ref, inView] = useInViewOnce<HTMLDivElement>();
  const t = TESTIMONIALS[i];
  const total = TESTIMONIALS.length;

  useEffect(() => {
    if (!inView) return;
    setN(0);
    const id = setInterval(() => setN((k) => (k >= t.quote.length ? k : k + 2)), 22);
    return () => clearInterval(id);
  }, [i, inView, t.quote.length]);

  const go = (d: number) => setI((v) => (v + d + total) % total);

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative bg-[#1b1b19] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <p className="font-mono text-[12px] uppercase tracking-wide text-white/60 sm:text-[13px]"><span className="text-lime">{'//'}</span> Kind words</p>
        <Lines as="h2" id="testimonials-title" className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]" lines={["Don't take our", 'word for it.']} />

        <div ref={ref} className="mt-14 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
          <figure className="flex min-h-[380px] flex-col justify-between rounded-[6px] bg-[#232321] p-7 sm:p-10">
            <blockquote className="font-display text-2xl font-medium leading-snug tracking-tight sm:text-[2rem]" aria-label={t.quote}>
              <span aria-hidden="true">&ldquo;{t.quote.slice(0, n)}{n >= t.quote.length ? '”' : ''}</span>
              <span className="caret" aria-hidden="true" />
            </blockquote>
            <figcaption className="mt-10 flex items-center gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 font-mono text-[12px]">{initials(t.name)}</span>
              <span className="font-mono text-[12px] uppercase tracking-wide">
                <span className="block text-white">{t.name}</span>
                <span className="block text-white/45">{t.role}</span>
              </span>
            </figcaption>
          </figure>
          <div className="flex flex-col gap-3">
            {TESTIMONIALS.map((x, k) => (
              <button key={x.name} onClick={() => setI(k)} className={cn('flex flex-1 items-center gap-3 rounded-[6px] p-5 text-left transition-colors', k === i ? 'bg-white text-[#1b1b19]' : 'bg-[#232321] text-white/60 hover:text-white')}>
                <span className="font-mono text-[11px]">{String(k + 1).padStart(2, '0')}</span>
                <span className="font-mono text-[12px] uppercase tracking-wide">{x.name}<span className="block opacity-60">{x.role}</span></span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 font-mono text-[13px] text-white/60">
          <button onClick={() => go(-1)} aria-label="Previous" className="hover:text-white">[&lt;]</button>
          <span className="text-white">{String(i + 1).padStart(2, '0')}</span> / {String(total).padStart(2, '0')}
          <button onClick={() => go(1)} aria-label="Next" className="hover:text-white">[&gt;]</button>
        </div>
      </div>
    </section>
  );
}
