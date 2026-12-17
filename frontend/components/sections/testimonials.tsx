import { SectionTag } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';
import { TESTIMONIALS } from '@/lib/testimonials';

const initials = (n: string) => n.replace('Dr. ', '').split(' ').map((w) => w[0]).join('').slice(0, 2);

export function Testimonials() {
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="relative py-6 sm:py-10">
      <div className="mx-auto max-w-[1400px] px-3 sm:px-5 md:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#0c1412] px-5 py-14 text-white sm:px-10 sm:py-20 md:px-16 md:py-24">
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lime/25 blur-[110px]" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-sky-400/15 blur-[110px]" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="[&>div>div]:border-white/[0.15] [&>div>div]:bg-white/5 [&>div>div]:text-white/70">
                <SectionTag>Kind Words</SectionTag>
              </div>
              <h2 id="testimonials-title" className="mt-5 max-w-2xl text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tightest sm:text-6xl">
                Don&apos;t take our word for it.
              </h2>
            </div>
            <p className="max-w-sm text-white/60">Here is what a few of the people we have built for have to say about working with us.</p>
          </div>

          <div className="relative mt-12 grid grid-cols-1 gap-4 sm:mt-16 md:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={(i % 3) * 0.08} y={28} className="h-full">
                <figure className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition-colors duration-500 hover:border-lime/40 hover:bg-white/[0.07] sm:p-8">
                  <div className="font-display text-6xl leading-none text-lime">&ldquo;</div>
                  <blockquote className="mt-2 flex-1 text-lg leading-relaxed text-white/90">{t.quote}</blockquote>
                  <figcaption className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-lime to-sky-400 font-display text-sm font-semibold text-[#0c1412]">
                      {initials(t.name)}
                    </span>
                    <span>
                      <span className="block font-semibold">{t.name}</span>
                      <span className="block text-sm text-white/55">{t.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
