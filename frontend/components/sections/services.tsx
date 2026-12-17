import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Lines } from '@/components/fx/lines';
import { Reveal } from '@/components/reveal';
import { CARD_SERVICES } from '@/lib/services';

/** Index-style list. Hovering a row inverts it (black bar), like a cursor line in a terminal. */
export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative py-20 sm:py-28 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-wide text-foreground/70 sm:text-[13px]"><span className="text-[#03a383]">{'//'}</span> What we build</p>
            <Lines as="h2" id="services-title" className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]" lines={['Everything you need', 'to get online.']} />
          </div>
          <Reveal>
            <p className="max-w-md text-base leading-relaxed text-foreground/65 sm:text-lg lg:justify-self-end">
              Your first website, an online store, an app, or just showing up on Google. Every build comes with 6
              months of free support.
            </p>
          </Reveal>
        </div>

        <ul className="mt-14 border-b border-dashed border-foreground/25 font-mono">
          {CARD_SERVICES.map((s, i) => (
            <li key={s.slug}>
              <Reveal y={12} delay={i * 0.04}>
                <Link
                  href={`/services/${s.slug}`}
                  title={`${s.title} services in India`}
                  className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 border-t border-dashed border-foreground/25 px-2 py-5 transition-colors duration-200 hover:bg-[#1b1b19] hover:text-white sm:grid-cols-[3.5rem_1.1fr_1.4fr_auto] sm:py-6"
                >
                  <span className="text-[12px] text-foreground/45 group-hover:text-lime">{String(i + 1).padStart(3, '0')}</span>
                  <span className="font-display text-lg font-medium tracking-tight sm:text-2xl">{s.title}</span>
                  <span className="hidden text-[12px] uppercase leading-relaxed text-foreground/55 group-hover:text-white/60 sm:block">{s.points.slice(0, 3).join(' · ')}</span>
                  <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
