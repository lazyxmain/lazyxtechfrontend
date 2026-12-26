'use client';

/**
 * One particle sculpture for the whole top of the page.
 * It sits in the hero (slot #stage-hero), and as you scroll it slides down and to the left
 * into the pinned slot of the story section (#stage-story). There the shape follows the
 * step you are reading, with small chips that "play" inside it.
 */
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const ParticleHero = dynamic(
  () => import('@/components/particle-hero').then((module) => module.ParticleHero),
  { ssr: false },
);
import { STORY } from '@/lib/story';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function ParticleStage() {
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<number | null>(null);
  const [inStory, setInStory] = useState(false);
  const [particlesEnabled, setParticlesEnabled] = useState(false);

  useEffect(() => {
    // Load the WebGL module only on desktop; mobile gets the lightweight CSS artwork.
    setParticlesEnabled(window.matchMedia('(min-width: 760px)').matches);
    const onStep = (e: Event) => setStep((e as CustomEvent<number>).detail);
    window.addEventListener('lx-step', onStep);
    let raf = 0;
    let lastInStory = false;
    const update = () => {
      const el = box.current;
      const a = document.getElementById('stage-hero');
      const b = document.getElementById('stage-story');
      if (!el || !a || !b) return;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 while the story is below the fold, 1 once its pinned slot reaches the top
      const t = ease(Math.max(0, Math.min(1, (vh - rb.top) / vh)));
      const x = lerp(ra.left, rb.left, t), y = lerp(ra.top, rb.top, t);
      const w = lerp(ra.width, rb.width, t), h = lerp(ra.height, rb.height, t);
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.visibility = y + h < -50 || y > vh + 50 ? 'hidden' : 'visible';
      const nextInStory = t > 0.6;
      if (nextInStory !== lastInStory) {
        lastInStory = nextInStory;
        setInStory(nextInStory);
      }
    };

    const mobile = window.matchMedia('(max-width: 759px)').matches;
    if (mobile) {
      // On phones, update the stage only when scroll/resize actually changes its position.
      const scheduleUpdate = () => {
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
      };
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
      update();
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('scroll', scheduleUpdate);
        window.removeEventListener('resize', scheduleUpdate);
        window.removeEventListener('lx-step', onStep);
      };
    }

    // Geometry only changes on scroll/resize. Avoid a permanent RAF loop that
    // repeatedly forces layout reads while the visitor is idle.
    const scheduleUpdate = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
    };
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('lx-step', onStep);
    };
  }, []);

  const active = inStory && step !== null ? STORY[step] : null;

  return (
    <div ref={box} className="pointer-events-none fixed left-0 top-0 z-10 will-change-transform" style={{ width: 0, height: 0, visibility: "hidden" }}>
      <div className="pointer-events-auto absolute inset-0">
        {particlesEnabled ? (
          <ParticleHero className="h-full w-full" shape={active ? active.shape : undefined} hideLabel={inStory} />
        ) : (
          <div className="particle-mobile-fallback" aria-hidden="true">
            <div className="particle-mobile-orbit">
              <span className="particle-mobile-core">LX</span>
              <i className="particle-mobile-dot" />
            </div>
          </div>
        )}
      </div>
      {/* chips that play inside the sculpture for the current step */}
      {active && (
        <div key={step} className="pointer-events-none absolute inset-0">
          {active.chips.map((c, i) => (
            <span
              key={c}
              className="absolute flex items-center gap-2 rounded-[6px] bg-[#e9e5dd] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide text-[#1b1b19] shadow-[0_12px_30px_-12px_rgba(0,0,0,0.6)] sm:text-[12px]"
              style={{ ...CHIP_POS[i % CHIP_POS.length], animation: `chipIn .6s cubic-bezier(.2,.8,.2,1) ${0.25 + i * 0.18}s both, chipFloat 4s ease-in-out ${1 + i * 0.5}s infinite` }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#03a383]" />
              {c}
            </span>
          ))}
          <div className="absolute bottom-[8%] left-1/2 hidden -translate-x-1/2 text-center lg:block" style={{ animation: 'chipIn .6s ease .1s both' }}>
            <div className="font-mono text-[11px] uppercase tracking-wide text-white/50">
              {String((step ?? 0) + 1).padStart(2, '0')} / {String(STORY.length).padStart(2, '0')}
            </div>
            <div className="mt-1 font-display text-xl font-medium tracking-tight text-white sm:text-2xl">{active.title}</div>
          </div>
        </div>
      )}
    </div>
  );
}

const CHIP_POS: React.CSSProperties[] = [
  { left: '8%', top: '18%' },
  { right: '8%', top: '30%' },
  { left: '12%', top: '62%' },
];
