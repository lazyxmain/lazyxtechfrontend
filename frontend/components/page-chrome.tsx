'use client';

/**
 * Small fixed UI around the page, like an editor:
 *  - a minimap (top right) of every section, with a window that follows your scroll; click to jump
 *  - a corner launcher (bottom right) that opens quick contact options
 */
import { useEffect, useRef, useState } from 'react';
import { Plus, Mail, MessageCircle, ArrowUpRight } from 'lucide-react';
import { COMPANY } from '@/lib/site';
import { cn } from '@/lib/utils';

type Part = { id: string; label: string; dark: boolean; a: number; b: number };

export function PageChrome() {
  const [parts, setParts] = useState<Part[]>([]);
  const win = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const measure = () => {
      const H = document.documentElement.scrollHeight;
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-map]'));
      setParts(els.map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        return { id: el.id, label: el.dataset.map || '', dark: el.dataset.tone === 'dark', a: top / H, b: (top + r.height) / H };
      }));
    };
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const H = document.documentElement.scrollHeight;
        if (win.current) {
          win.current.style.left = `${(window.scrollY / H) * 100}%`;
          win.current.style.width = `${Math.max(4, (window.innerHeight / H) * 100)}%`;
        }
      });
    };
    measure();
    onScroll();
    const t = setTimeout(measure, 1500);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener('resize', measure); window.removeEventListener('scroll', onScroll); };
  }, []);

  return (
    <>
      <div className="fixed right-4 top-4 z-[190] hidden lg:block">
        <div className="relative h-[54px] w-[112px] overflow-hidden rounded-[6px] border border-foreground/20 bg-bg/80 backdrop-blur" onMouseLeave={() => setHover(null)}>
          {parts.map((p) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              aria-label={`Go to ${p.label}`}
              onMouseEnter={() => setHover(p.label)}
              className={cn('absolute inset-y-0 border-r border-foreground/10 transition-opacity hover:opacity-70', p.dark ? 'bg-[#232321]' : 'bg-[#e6e1d8]')}
              style={{ left: `${p.a * 100}%`, width: `${(p.b - p.a) * 100}%` }}
            >
              <span className={cn('absolute left-1 top-1.5 h-[3px] w-[60%] rounded-full', p.dark ? 'bg-white/30' : 'bg-foreground/25')} />
              <span className={cn('absolute left-1 top-3 h-[2px] w-[40%] rounded-full', p.dark ? 'bg-white/20' : 'bg-foreground/15')} />
            </a>
          ))}
          <div ref={win} className="pointer-events-none absolute inset-y-0 border-x-2 border-lime bg-lime/20" />
        </div>
        <div className={cn('mt-1.5 text-right font-mono text-[10px] uppercase tracking-wide text-foreground/60 transition-opacity', hover ? 'opacity-100' : 'opacity-0')}>{hover ?? '·'}</div>
      </div>

      <div className="fixed bottom-4 right-4 z-[190] flex flex-col items-end gap-2">
        <div className={cn('w-64 origin-bottom-right rounded-[10px] border border-white/10 bg-[#1b1b19] p-3 text-white shadow-2xl transition-all duration-300', open ? 'scale-100 opacity-100' : 'pointer-events-none scale-90 opacity-0')}>
          <p className="px-1 pb-2 font-mono text-[10px] uppercase tracking-wide text-white/50">Start a project</p>
          <a href="/#contact" onClick={() => setOpen(false)} className="flex items-center justify-between rounded-md bg-lime px-3 py-2.5 text-sm font-semibold text-[#06231d]">Get a free quote <ArrowUpRight size={16} /></a>
          <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-1.5 flex items-center gap-2 rounded-md px-3 py-2.5 text-sm hover:bg-white/10"><MessageCircle size={16} /> WhatsApp us</a>
          <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm hover:bg-white/10"><Mail size={16} /> {COMPANY.email}</a>
        </div>
        <div className="flex items-end gap-1.5">
          <span className={cn('hidden rounded-[5px] bg-[#e9e5dd] px-2 py-1 font-mono text-[11px] uppercase text-[#1b1b19] shadow transition-opacity sm:block', open && 'opacity-0')}>Let&apos;s talk</span>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close contact options' : 'Open contact options'}
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-[#1b1b19] text-white shadow-xl transition-colors hover:bg-black"
          >
            <Plus size={18} className={cn('transition-transform duration-300', open && 'rotate-45')} />
          </button>
        </div>
      </div>
    </>
  );
}
