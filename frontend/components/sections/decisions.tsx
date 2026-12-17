'use client';

/**
 * "Every detail decided": dark section over a flickering field of letters.
 * The numbered points scroll up the left in a zig-zag; on the right a pinned figure, made of letters
 * (our particle sculpture), changes shape with each point. Move the mouse through it to scatter it.
 */
import { useEffect, useRef, useState } from 'react';
import { Lines } from '@/components/fx/lines';
import { Scramble } from '@/components/fx/scramble';
import { NoiseField } from '@/components/fx/noise-field';
import { ParticleHero } from '@/components/particle-hero';
import { cn } from '@/lib/utils';

/* shape per point: 0 X, 1 phone, 2 browser, 3 code, 4 globe */
const ITEMS: [string, string, number][] = [
  ['Designed before it is built', 'You see the screens and agree on them before development starts, so there are no surprises at the end.', 2],
  ['Mobile first', 'Most of your visitors arrive on a phone. We design for the small screen first, then scale up to tablets and laptops.', 1],
  ['Fast by default', 'Server-rendered pages, optimised images and clean code, so the site opens quickly even on slow mobile networks.', 2],
  ['SEO from day one', 'Proper headings, meta tags, sitemap, structured data and Search Console, set up before launch, not added later.', 4],
  ['Edit it yourself', 'Change text, photos, products and prices from a simple dashboard. We show you how it works.', 3],
  ['Secure logins', 'Role-based access for apps and dashboards, HTTPS everywhere and sensible security practices.', 0],
  ['Connected to real data', 'Login, databases, payments, notifications and APIs, so your app works with your business, not demo data.', 3],
  ['The right tool for the job', 'Next.js, WordPress, Shopify or React Native. We pick what fits your goals and budget.', 1],
  ['Direct line to the team', 'Phone, WhatsApp or email. You talk to the people who write the code, not a sales desk.', 4],
  ['6 months of support', 'Bug fixes, small content changes, updates and performance check-ups for six months after launch.', 0],
];

export function Decisions() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <section id="process" data-map="How we work" data-tone="dark" aria-labelledby="process-title" className="relative bg-[#1b1b19] text-white">
      <NoiseField />
      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 px-5 md:px-8 lg:grid-cols-2 lg:gap-10">
        {/* pinned letter figure */}
        <div className="sticky top-14 z-0 h-[40vh] lg:order-2 lg:top-0 lg:h-screen">
          <ParticleHero className="h-full w-full" shape={ITEMS[active][2]} hideLabel />
          <div className="pointer-events-none absolute bottom-6 right-0 hidden font-mono text-[11px] uppercase tracking-wide text-white/50 lg:block">
            {String(active + 1).padStart(3, '0')} / 010 · move to scatter
          </div>
        </div>

        <div className="relative z-10 -mt-[40vh] pt-[44vh] lg:mt-0 lg:pt-[22vh]">
          <p className="font-mono text-[12px] uppercase tracking-wide text-white/60 sm:text-[13px]"><span className="text-lime">{'//'}</span> How we work</p>
          <Lines
            as="h2"
            id="process-title"
            className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]"
            lines={['Every detail decided.', 'So you can skip to', 'the actual work.']}
          />
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/60 sm:text-lg">
            The same checklist runs under every project we ship, small or large. These are the things we never
            leave for later.
          </p>

          <ol className="mt-[20vh] pb-[30vh]">
            {ITEMS.map(([t, d], i) => (
              <li
                key={t}
                data-i={i}
                ref={(el) => { refs.current[i] = el; }}
                className={cn('flex min-h-[46vh] max-w-sm flex-col justify-center transition-opacity duration-500', i % 2 ? 'lg:ml-28' : '', active === i ? 'opacity-100' : 'opacity-25')}
              >
                <div className="rounded-[6px] bg-[#1b1b19]/80 py-2 backdrop-blur-[2px]">
                  <h3 className="font-mono text-[13px] uppercase leading-snug tracking-wide text-white sm:text-[14px]">
                    <span className={active === i ? 'text-lime' : 'text-white/50'}>{String(i + 1).padStart(3, '0')} / </span>
                    {active === i ? <Scramble key={`a${i}`} text={t} playOnMount /> : t}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/65">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
