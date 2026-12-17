'use client';

/** Line mask reveal: every line slides up out of its own clipped row when scrolled into view. */
import { createElement, type CSSProperties } from 'react';
import { useInViewOnce } from '@/components/use-in-view';
import { cn } from '@/lib/utils';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'div';

export function Lines({ lines, as = 'div', className, delay = 0, id }: { lines: React.ReactNode[]; as?: Tag; className?: string; delay?: number; id?: string }) {
  const [ref, inView] = useInViewOnce<HTMLElement>();
  return createElement(
    as,
    { ref, id, className: cn(inView && 'ln-in', className), style: { '--ld': `${delay}s` } as CSSProperties },
    lines.map((l, i) => (
      <span key={i} className="ln">
        <span style={{ '--li': i } as CSSProperties}>{l}</span>
      </span>
    )),
  );
}
