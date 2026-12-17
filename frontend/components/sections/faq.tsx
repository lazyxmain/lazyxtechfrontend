import { Lines } from '@/components/fx/lines';
import { Reveal } from '@/components/reveal';
import { FAQS } from '@/lib/site';
import { Plus } from 'lucide-react';

/** Dark FAQ: sticky title on the left, numbered questions (native <details>, crawlable) on the right. */
export function FAQ() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative bg-[#1b1b19] py-20 text-white sm:py-28 md:py-32">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="font-mono text-[12px] uppercase tracking-wide text-white/60 sm:text-[13px]"><span className="text-lime">{'//'}</span> FAQ</p>
          <Lines as="h2" id="faq-title" className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]" lines={['Before you', 'get in touch.']} />
          <a href="#contact" className="mt-8 inline-flex gap-[3px] font-mono text-[12px] uppercase">
            <span className="rounded-[6px] bg-white px-4 py-3 text-[#1b1b19]">Ask</span>
            <span className="rounded-[6px] bg-white/10 px-4 py-3">Us anything</span>
          </a>
        </div>
        <div className="min-w-0 border-t border-white/10">
          {FAQS.map((f, i) => (
            <Reveal key={f.q} delay={(i % 4) * 0.04} y={12}>
              <details className="group border-b border-white/10">
                <summary className="flex cursor-pointer list-none items-baseline gap-4 py-5 font-mono text-[13px] uppercase tracking-wide sm:text-[14px] [&::-webkit-details-marker]:hidden">
                  <span className="shrink-0 text-white/35">0.{String(i + 1).padStart(3, '0')}</span>
                  <span className="min-w-0 flex-1 text-white/90 transition-colors group-hover:text-white">{f.q}</span>
                  <Plus size={16} className="shrink-0 text-white/50 transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="pb-6 pl-[4.2rem] text-[15px] leading-relaxed text-white/65">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
