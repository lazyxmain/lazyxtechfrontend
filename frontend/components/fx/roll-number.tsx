'use client';

/** Slot-machine digits: each digit spins down a column of numbers and lands on its value when scrolled into view. */
import { useInViewOnce } from '@/components/use-in-view';

export function RollNumber({ value, className }: { value: string; className?: string }) {
  const [ref, inView] = useInViewOnce<HTMLSpanElement>();
  return (
    <span ref={ref} className={`inline-flex overflow-hidden leading-none ${className ?? ''}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex overflow-hidden leading-none">
        {value.split('').map((ch, i) => {
          const d = Number(ch);
          if (Number.isNaN(d) || ch === ' ') return <span key={i} className="whitespace-pre">{ch}</span>;
          const loops = 2; // spin through 0-9 twice before landing
          const target = loops * 10 + d;
          return (
            <span key={i} className="relative inline-block h-[1em] overflow-hidden">
              <span
                className="flex flex-col"
                style={{
                  transform: inView ? `translateY(-${target}em)` : 'translateY(0)',
                  transition: `transform ${1.4 + i * 0.25}s cubic-bezier(0.19, 1, 0.22, 1) ${0.1 + i * 0.08}s`,
                }}
              >
                {Array.from({ length: target + 1 }, (_, k) => <span key={k} className="h-[1em]">{k % 10}</span>)}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
