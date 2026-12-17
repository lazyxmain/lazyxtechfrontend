'use client';

/** "Every detail decided": sticky intro on the left, a numbered 001–010 list on the right that opens row by row. */
import { useState, type CSSProperties } from 'react';
import { Lines } from '@/components/fx/lines';
import { Reveal } from '@/components/reveal';
import { Scramble } from '@/components/fx/scramble';
import { cn } from '@/lib/utils';

const ITEMS = [
  ['Designed before it is built', 'You see the screens and agree on them before development starts, so there are no surprises at the end.'],
  ['Mobile first', 'Most of your visitors arrive on a phone. We design for the small screen first, then scale up to tablets and laptops.'],
  ['Fast by default', 'Server-rendered pages, optimised images and clean code, so the site opens quickly even on slow mobile networks.'],
  ['SEO from day one', 'Proper headings, meta tags, sitemap, structured data and Search Console, set up before launch, not added later.'],
  ['Edit it yourself', 'Change text, photos, products and prices from a simple dashboard. We show you how it works.'],
  ['Secure logins', 'Role-based access for apps and dashboards, HTTPS everywhere and sensible security practices.'],
  ['Connected to real data', 'Login, databases, payments, notifications and APIs, so your app works with your business, not demo data.'],
  ['The right tool for the job', 'Next.js, WordPress, Shopify or React Native. We pick what fits your goals and budget, not one tool for everything.'],
  ['Direct line to the team', 'Phone, WhatsApp or email. You talk to the people who write the code, not a sales desk.'],
  ['6 months of support', 'Bug fixes, small content changes, updates and performance check-ups for six months after launch.'],
];

export function Decisions() {
  const [open, setOpen] = useState(0);
  return (
    <section id="process" data-map="How we work" aria-labelledby="process-title" className="relative bg-bg py-20 sm:py-28 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="font-mono text-[12px] uppercase tracking-wide text-foreground/70 sm:text-[13px]"><span className="text-[#03a383]">{'//'}</span> How we work</p>
          <Lines
            as="h2"
            id="process-title"
            className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]"
            lines={['Every detail decided.', 'So you can focus on', 'your business.']}
          />
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-md text-base leading-relaxed text-foreground/70 sm:text-lg">
              The same checklist runs under every project we ship, small or large. These are the things we
              never leave for later.
            </p>
          </Reveal>
        </div>

        <ol className="border-b border-foreground/15">
          {ITEMS.map(([t, d], i) => {
            const on = open === i;
            return (
              <li key={t}>
                <Reveal className="relative" delay={Math.min(i, 5) * 0.05} y={14}>
                  <span className="row-line absolute inset-x-0 top-0 h-px bg-foreground/20" style={{ transitionDelay: `${i * 60}ms` } as CSSProperties} />
                  <button
                    onClick={() => setOpen(on ? -1 : i)}
                    onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setOpen(i)}
                    aria-expanded={on}
                    className="group flex w-full items-baseline gap-4 py-5 text-left sm:gap-8 sm:py-6"
                  >
                    <span className={cn('w-10 shrink-0 font-mono text-[12px] transition-colors sm:text-[13px]', on ? 'text-[#03a383]' : 'text-foreground/45')}>{String(i + 1).padStart(3, '0')} /</span>
                    <span className="flex-1">
                      <span className={cn('block font-display text-xl font-medium tracking-tight transition-transform duration-500 sm:text-2xl', on && 'translate-x-2')}>
                        <Scramble text={t} />
                      </span>
                      <span className={cn('grid transition-[grid-template-rows,opacity] duration-500 ease-out', on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                        <span className="overflow-hidden">
                          <span className="block max-w-lg pt-2 text-[15px] leading-relaxed text-foreground/65 sm:translate-x-2">{d}</span>
                        </span>
                      </span>
                    </span>
                    <span className={cn('font-mono text-lg leading-none text-foreground/40 transition-transform duration-300', on && 'rotate-45 text-foreground')}>+</span>
                  </button>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
