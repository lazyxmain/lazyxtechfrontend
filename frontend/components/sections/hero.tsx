'use client';

/**
 * Hero + first scroll scene.
 * Desktop: the screen pins. Scrolling first widens the dark type-vortex panel to full width,
 * then a paper-coloured circle grows from the centre and reveals the next scene inside it
 * (headline, a giant rolling counter and the ASCII plan). Mobile: the same blocks, stacked.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { TextVortex } from '@/components/text-vortex';
import { AsciiBox } from '@/components/fx/ascii-box';
import { Scramble } from '@/components/fx/scramble';
import { useInViewOnce } from '@/components/use-in-view';
import { cn } from '@/lib/utils';

const line = (i: number) => ({ '--li': i } as CSSProperties);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const rows = [
  { k: 'Day 01', label: 'Call + written quote', value: 'Free' },
  { k: 'Week 01', label: 'Screens designed', value: 'You approve' },
  { k: 'Build', label: 'Development', value: 'Regular demos' },
  { k: 'Launch', label: 'Speed, SEO, security', value: 'Checked' },
  { k: '6 months', label: 'Fixes + small changes', value: 'Included' },
];

function BigRoll({ go }: { go: boolean }) {
  // spins 0-9 three times and lands on 6
  const target = 36;
  return (
    <span className="relative inline-block h-[0.82em] overflow-hidden align-bottom leading-[0.82]">
      <span className="flex flex-col" style={{ transform: go ? `translateY(-${target * 0.82}em)` : 'none', transition: 'transform 2.4s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        {Array.from({ length: target + 1 }, (_, k) => <span key={k} className="h-[0.82em]">{k % 10}</span>)}
      </span>
    </span>
  );
}

export function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(false);
  const zoom = useRef(1);
  const [ioRef, seen] = useInViewOnce<HTMLDivElement>();

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    let raf = 0;
    const reset = () => {
      [left.current, dark.current, paper.current].forEach((el) => el && el.removeAttribute('style'));
    };
    const tick = () => {
      raf = 0;
      const el = wrap.current;
      if (!el || !mq.matches) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = clamp(-r.top / total);
      const a = ease(clamp(p / 0.25)); // widen dark panel
      const z = clamp((p - 0.1) / 0.6); // dive into the vortex
      const b = clamp((p - 0.3) / 0.5); // paper circle grows out of the centre
      zoom.current = 1 + z * z * 3.2;
      if (left.current) { left.current.style.transform = `translateX(${-a * 25}%)`; left.current.style.opacity = String(1 - a); }
      if (dark.current) dark.current.style.left = `${50 * (1 - a)}%`;
      if (paper.current) {
        const R = Math.pow(b, 1.6) * Math.hypot(window.innerWidth, window.innerHeight) * 0.56;
        paper.current.style.clipPath = `circle(${R}px at 50% 50%)`;
        paper.current.style.visibility = b > 0 ? 'visible' : 'hidden';
      }
      if (b > 0.7) setGo(true);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMq = () => { if (mq.matches) on(); else reset(); };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    mq.addEventListener('change', onMq);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); mq.removeEventListener('change', onMq); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => { if (seen && !window.matchMedia('(min-width: 1024px)').matches) setGo(true); }, [seen]);

  return (
    <section ref={wrap} id="home" data-map="Intro" aria-labelledby="hero-title" className="relative lg:h-[300vh]">
      <div className="relative lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden">
        {/* dark vortex panel */}
        <div ref={dark} className="relative h-[56svh] min-h-[360px] bg-[#1b1b19] lg:absolute lg:inset-y-0 lg:left-1/2 lg:right-0 lg:h-auto">
          <TextVortex className="absolute inset-0" zoom={zoom} />
          <div className="pointer-events-none absolute bottom-4 left-4 hidden font-mono text-[10px] uppercase leading-relaxed tracking-wide text-white/40 lg:block" aria-hidden="true">
            <div>lazyx.in / studio</div>
            <div>fig. 01 · move or hold</div>
          </div>
        </div>

        {/* text side */}
        <div ref={left} className="relative z-10 flex flex-col justify-center bg-bg px-5 pb-16 pt-10 will-change-transform sm:px-10 lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2 lg:bg-transparent lg:px-[min(6vw,5.5rem)] lg:pb-24 lg:pt-28">
          <p className="hero-in font-mono text-[12px] uppercase tracking-wide text-foreground/80 sm:text-[13px]" style={{ '--d': '0.15s' } as CSSProperties}>
            Web, app &amp; software studio. India → worldwide.
          </p>
          <h1 id="hero-title" className="ln-hero mt-5 font-display text-[2.5rem] font-medium leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[3.6vw] 2xl:text-[4.4rem]" style={{ '--ld': '0.25s' } as CSSProperties}>
            <span className="ln"><span style={line(0)}>We build websites</span></span>
            <span className="ln"><span style={line(1)}>and apps people</span></span>
            <span className="ln"><span style={line(2)}>actually <span className="text-[#03a383]">use.</span></span></span>
          </h1>
          <p className="hero-in mt-7 max-w-[32rem] text-base leading-relaxed text-foreground/70 sm:text-[17px]" style={{ '--d': '0.6s' } as CSSProperties}>
            Business websites, online stores, Android and iPhone apps, and custom software like HR and hotel
            systems. You talk to the people writing the code, get a clear price before we start, and we stay
            with you for 6 months after launch.
          </p>
          <div className="hero-in mt-9 flex flex-wrap items-center gap-2" style={{ '--d': '0.75s' } as CSSProperties}>
            <a href="#contact" className="group flex items-stretch gap-[3px] font-mono text-[13px] uppercase">
              <span className="rounded-[8px] bg-[#1b1b19] px-5 py-3.5 text-white transition-colors group-hover:bg-black"><Scramble text="Get" /></span>
              <span className="relative rounded-[8px] bg-[#1b1b19] px-5 py-3.5 text-white transition-colors group-hover:bg-lime group-hover:text-[#06231d]">
                <Scramble text="A free quote" />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-lime group-hover:bg-[#06231d]" />
              </span>
            </a>
            <a href="#projects" className="rounded-[8px] bg-foreground/[0.08] px-5 py-3.5 font-mono text-[13px] uppercase transition-colors hover:bg-foreground/[0.14]">
              <Scramble text="See our work" />
            </a>
          </div>
          <a href="#why" className="hero-in absolute bottom-6 left-5 hidden items-center gap-3 font-mono text-[12px] uppercase tracking-wide text-foreground/70 sm:left-10 lg:left-[min(6vw,5.5rem)] lg:flex" style={{ '--d': '1.1s' } as CSSProperties}>
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-foreground/50">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground" style={{ animation: 'scrollDot 1.6s ease-in-out infinite' }} />
            </span>
            Scroll to dive in
          </a>
        </div>

        {/* paper circle scene */}
        <div ref={paper} id="why" className="relative z-20 bg-bg lg:invisible lg:absolute lg:inset-0" style={{ clipPath: undefined }}>
          <div ref={ioRef} className="mx-auto grid h-full max-w-[1400px] grid-cols-1 gap-10 px-5 py-16 sm:px-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:px-8 lg:pb-12 lg:pt-32">
            <div className="flex flex-col justify-between">
              <div>
                <h2 className={cn('font-display text-[2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-5xl xl:text-[3.4rem]', go && 'ln-in')}>
                  <span className="ln"><span style={line(0)}>Most agencies go quiet</span></span>
                  <span className="ln"><span style={line(1)}>the day you launch.</span></span>
                  <span className="ln"><span style={line(2)} className="text-foreground/40">We stick around.</span></span>
                </h2>
                <p className={cn('mt-5 max-w-md text-base leading-relaxed text-foreground/65 transition-opacity delay-300 duration-700', go ? 'opacity-100' : 'opacity-0')}>
                  A website or app is never really finished. Things break, content changes and new ideas come up.
                  So support is part of every project.
                </p>
              </div>
              <div className="mt-10 lg:mt-0">
                <div className="font-display text-[8rem] font-medium leading-none tracking-[-0.06em] sm:text-[10rem] xl:text-[12rem]"><BigRoll go={go} /></div>
                <div className="mt-3 flex items-center gap-3 font-mono text-[12px] uppercase tracking-wide">
                  <span>Months of support after launch</span>
                  <span className="bg-foreground/10 px-1.5 py-0.5">Included</span>
                </div>
              </div>
            </div>
            <div className="flex items-end">
              <AsciiBox className="w-full" show={go} title="A LazyXTech project" rows={rows} footer={['Price', 'Agreed before we start']} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
