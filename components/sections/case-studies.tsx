import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';
import { CASE_STUDIES } from '@/lib/case-studies';
import { genImage } from '@/lib/images';

export function CaseStudies() {
  return (
    <section id="case-studies" aria-labelledby="case-studies-title" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tag="Case Studies"
          titleId="case-studies-title"
          title="Real Problems We Have Solved."
          description="Custom software we have built for businesses: from managing clients and teams to running hotels and restaurants."
          className="max-w-4xl"
        />
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 md:grid-cols-3">
          {CASE_STUDIES.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.08} y={28} className="h-full">
              <Link
                href={`/case-studies/${c.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 transition-colors duration-500 hover:bg-bg sm:p-8"
              >
                {c.image && genImage(c.image) && (
                  <div className="-mx-6 -mt-6 mb-6 aspect-[16/10] overflow-hidden sm:-mx-8 sm:-mt-8">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={genImage(c.image)!} alt={`${c.name}: ${c.type}`} width={1280} height={800} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </div>
                )}
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">{c.type}</span>
                <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">{c.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground-muted">{c.summary}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {c.features.slice(0, 3).map((f) => (
                    <li key={f} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />{f}</li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold">
                  Read case study <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
