'use client';

/** A terminal-style box: + corners, dashed edges and rows with dotted leaders that type in one by one. */
import { useEffect, useState, type CSSProperties } from 'react';
import { useInViewOnce } from '@/components/use-in-view';
import { cn } from '@/lib/utils';

export type AsciiRow = { k: string; label: string; value: string };

export function AsciiBox({ title, rows, footer, className, show }: { title: string; rows: AsciiRow[]; footer?: [string, string]; className?: string; show?: boolean }) {
  const [ref, seen] = useInViewOnce<HTMLDivElement>();
  const inView = show ?? seen;
  // a highlight bar walks down the rows, like a cursor reading the plan
  const [hi, setHi] = useState(-1);
  useEffect(() => {
    if (!inView) return;
    let i = -1;
    const t = setInterval(() => { i = (i + 1) % (rows.length + 2); setHi(i < rows.length ? i : -1); }, 1100);
    return () => clearInterval(t);
  }, [inView, rows.length]);
  const Edge = () => (
    <div className="flex items-center gap-1 text-foreground/50" aria-hidden="true">
      <span>+</span>
      <span className="ascii-edge h-px flex-1 border-t border-dashed border-foreground/40" />
      <span>+</span>
    </div>
  );
  return (
    <div ref={ref} className={cn('font-mono text-[12px] uppercase leading-relaxed sm:text-[13px]', inView && 'ascii-in', className)}>
      <Edge />
      <div className="border-x border-dashed border-foreground/30 px-4 py-5 sm:px-8 sm:py-7">
        <div className="ascii-row mb-4 flex justify-between text-foreground/60" style={{ '--ri': 0 } as CSSProperties}>
          <span>{title}</span>
          <span className="hidden sm:inline">[ lazyx.in ]</span>
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
          {rows.map((r, i) => (
            <li key={r.label} className={cn('ascii-row flex items-baseline gap-3 px-1 transition-colors duration-200', hi === i && 'bg-foreground text-bg [&_*]:!text-bg')} style={{ '--ri': i + 1 } as CSSProperties}>
              <span className="hidden w-28 shrink-0 text-foreground/50 sm:block">{r.k}</span>
              <span className="min-w-0 truncate font-medium text-foreground">{r.label}</span>
              <span className="leader" aria-hidden="true" />
              <span className="shrink-0 text-right text-[#037a64]">{r.value}</span>
            </li>
          ))}
        </ul>
        {footer && (
          <div className="ascii-row mt-5 flex min-w-0 items-baseline gap-3 border-t border-dashed border-foreground/30 pt-4" style={{ '--ri': rows.length + 1 } as CSSProperties}>
            <span className="shrink-0 font-medium">{footer[0]}</span>
            <span className="leader" aria-hidden="true" />
            <span className="shrink-0 bg-foreground px-2 py-0.5 text-background">{footer[1]}</span>
          </div>
        )}
      </div>
      <Edge />
    </div>
  );
}
