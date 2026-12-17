import { Lines } from '@/components/fx/lines';
import { RollNumber } from '@/components/fx/roll-number';
import { AsciiBox } from '@/components/fx/ascii-box';
import { Reveal } from '@/components/reveal';

const rows = [
  { k: 'Day 01', label: 'Call + written quote', value: 'Free' },
  { k: 'Week 01', label: 'Screens designed', value: 'You approve' },
  { k: 'Build', label: 'Development', value: 'Regular demos' },
  { k: 'Launch', label: 'Speed, SEO, security', value: 'Checked' },
  { k: '6 months', label: 'Fixes + small changes', value: 'Included' },
];

/** Paper sheet that slides up over the dark story: the problem, a slot counter and the ASCII plan. */
export function Problem() {
  return (
    <section
      id="why"
      data-map="Why us"
      aria-labelledby="why-title"
      className="relative z-20 -mt-[60vh] rounded-t-[18px] bg-bg pb-20 pt-16 shadow-[0_-40px_80px_-30px_rgba(0,0,0,0.5)] sm:pb-28 sm:pt-24 lg:-mt-[100vh]"
    >
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_0.5fr] lg:items-end">
          <div>
            <Lines
              as="h2"
              id="why-title"
              className="font-display text-[1.9rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.4rem]"
              lines={['Most agencies go quiet', 'the day you launch.', <span key="l" className="text-foreground/40">We stick around.</span>]}
            />
            <Reveal delay={0.3}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-foreground/70 sm:text-lg">
                A website or app is never really finished. Things break, content changes and new ideas come
                up. So support is part of every project we take on.
              </p>
            </Reveal>
          </div>
          <Reveal className="lg:justify-self-end">
            <div className="flex items-end gap-5">
              <span className="flex font-display text-[6rem] font-medium leading-[0.8] tracking-[-0.05em] sm:text-[9rem]">
                <RollNumber value="6" />
              </span>
              <div className="pb-2 font-mono text-[12px] uppercase leading-relaxed tracking-wide">
                <div className="text-foreground">months of support</div>
                <div className="text-foreground/50">after launch · included</div>
              </div>
            </div>
          </Reveal>
        </div>

        <AsciiBox className="mt-16 sm:mt-24" title="A LazyXTech project, start to finish" rows={rows} footer={['Price', 'Agreed before we start']} />
      </div>
    </section>
  );
}
