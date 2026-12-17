'use client';

/**
 * One particle sculpture for the whole top of the page.
 * It sits in the hero (slot #stage-hero), and as you scroll it slides down and to the left
 * into the pinned slot of the story section (#stage-story). There the shape follows the
 * step you are reading, with small chips that "play" inside it.
 */
import { useEffect, useRef, useState } from 'react';
import { ParticleHero } from '@/components/particle-hero';
import { STORY } from '@/lib/story';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function ParticleStage() {
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<number | null>(null);
  const [inStory, setInStory] = useState(false);

  useEffect(() => {
    const onStep = (e: Event) => setStep((e as CustomEvent<number>).detail);
    window.addEventListener('lx-step', onStep);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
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
      setInStory(t > 0.6);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('lx-step', onStep); };
  }, []);

  const active = inStory && step !== null ? STORY[step] : null;

  return (
    <div ref={box} className="pointer-events-none fixed left-0 top-0 z-10 will-change-transform" style={{ width: 0, height: 0 }}>
      <div className="pointer-events-auto absolute inset-0">
        <ParticleHero className="h-full w-full" shape={active ? active.shape : undefined} hideLabel={inStory} />
      </div>
      {/* chips that play inside the sculpture for the current step */}
      {active && (
        <div key={step} className="pointer-events-none absolute inset-0">
          {active.chips.map((c, i) => (
            <span
              key={c}
              className="absolute flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3.5 py-2 text-xs font-semibold shadow-[0_12px_30px_-12px_rgba(0,0,0,0.25)] backdrop-blur sm:text-sm"
              style={{ ...CHIP_POS[i % CHIP_POS.length], animation: `chipIn .6s cubic-bezier(.2,.8,.2,1) ${0.25 + i * 0.18}s both, chipFloat 4s ease-in-out ${1 + i * 0.5}s infinite` }}
            >
              <span className="h-2 w-2 rounded-full bg-lime" />
              {c}
            </span>
          ))}
          <div className="absolute bottom-[8%] left-1/2 hidden -translate-x-1/2 text-center lg:block" style={{ animation: 'chipIn .6s ease .1s both' }}>
            <div className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground-muted">
              {String((step ?? 0) + 1).padStart(2, '0')} / {String(STORY.length).padStart(2, '0')}
            </div>
            <div className="mt-1 font-display text-xl font-semibold tracking-tight sm:text-2xl">{active.title}</div>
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
