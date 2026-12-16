import { Quote } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';
import { TESTIMONIALS } from '@/lib/testimonials';

export function Testimonials() {
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tag="Kind Words"
          titleId="testimonials-title"
          title="What People We Have Worked With Say."
          className="max-w-4xl"
        />
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.08} y={28} className="h-full">
              <figure className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <Quote size={26} className="text-lime" aria-hidden="true" />
                <blockquote className="mt-5 flex-1 text-base leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime font-display text-sm font-semibold text-lime-fg">
                    {t.name.replace('Dr. ', '').split(' ').map((w) => w[0]).join('').slice(0, 2)}
                  </span>
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    <span className="block text-sm text-foreground-muted">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
