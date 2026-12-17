import { COMPANY } from '@/lib/site';
import { Lines } from '@/components/fx/lines';
import { Reveal } from '@/components/reveal';
import { Scramble } from '@/components/fx/scramble';

export function CTASection() {
  return (
    <section id="start" aria-labelledby="cta-title" className="relative pb-4 pt-20 sm:pt-28 md:pt-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <p className="font-mono text-[12px] uppercase tracking-wide text-foreground/70 sm:text-[13px]"><span className="text-[#03a383]">{'//'}</span> Free consultation</p>
        <Lines
          as="h2"
          id="cta-title"
          className="mt-5 font-display text-[2.6rem] font-medium leading-[1] tracking-[-0.045em] sm:text-7xl lg:text-[7rem]"
          lines={['Have a project', <span key="b">in mind? <span className="text-[#03a383]">Let&apos;s talk.</span></span>]}
        />
        <Reveal delay={0.2} className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg text-base leading-relaxed text-foreground/65 sm:text-lg">
            Tell us what you need. We reply within one business day with questions or a clear proposal.
          </p>
          <div className="flex flex-wrap gap-2 font-mono text-[13px] uppercase">
            <a href="#contact" className="flex gap-[3px]">
              <span className="rounded-[8px] bg-[#1b1b19] px-5 py-3.5 text-white"><Scramble text="Get" /></span>
              <span className="rounded-[8px] bg-lime px-5 py-3.5 text-[#06231d]"><Scramble text="A free quote" /></span>
            </a>
            <a href={`tel:${COMPANY.phone}`} className="rounded-[8px] bg-foreground/[0.08] px-5 py-3.5 hover:bg-foreground/[0.14]"><Scramble text={`Call ${COMPANY.phoneDisplay}`} /></a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
