'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Scramble } from '@/components/fx/scramble';

const navLinks = [
  { label: 'Work', href: '/work' },
  { label: 'Services', href: '/services' },
  { label: 'Process', href: '/process' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const ticker = [
  'Taking new projects for 2027',
  'Free quote within one working day',
  '6 months of support after every launch',
  'Websites · apps · custom software',
];

/** Floating dark pill with a dotted frame, scrambling mono links and a ticker strip underneath. */
export function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-[200] flex justify-center px-3 sm:top-4">
        <div className="hero-in halftone pointer-events-auto w-full max-w-[760px] rounded-[14px] bg-[#111] p-[5px] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)]" style={{ '--d': '0.05s' } as React.CSSProperties}>
          <div className="rounded-[10px] bg-[#1b1b19] px-2.5 pb-2 pt-2">
            <div className="flex items-center gap-1">
              <Link href="/#home" aria-label="LazyXTech home" className="mr-1 flex shrink-0 items-center gap-2 rounded-md px-1 py-1">
                <img src="/logo-light.svg" alt="" width="28" height="28" className="h-7 w-7 object-contain" />
                <span className="font-mono text-[12px] font-medium uppercase tracking-wide text-white sm:hidden">LazyXTech</span>
              </Link>
              <nav aria-label="Primary" className="hidden flex-1 items-center justify-between sm:flex">
                {navLinks.slice(0, 6).map((l) => (
                  <Link key={l.href} href={l.href} className="rounded-md px-2 py-1.5 font-mono text-[12px] uppercase tracking-wide text-white/60 transition-colors hover:bg-white/10 hover:text-white">
                    <Scramble text={l.label} />
                  </Link>
                ))}
              </nav>
              <Link href="/contact" className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-md bg-lime px-2.5 py-1.5 font-mono text-[12px] font-medium uppercase text-[#06231d] transition-colors hover:bg-white sm:ml-1 sm:flex">
                <span className="relative flex h-1.5 w-1.5"><span className="absolute inset-0 animate-ping rounded-full bg-[#06231d]/60" /><span className="relative h-1.5 w-1.5 rounded-full bg-[#06231d]" /></span>
                <Scramble text="Quote" />
              </Link>
              <button
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
                aria-controls="mobile-menu"
                className="ml-auto rounded-md bg-white/10 px-3 py-1.5 font-mono text-[12px] uppercase text-white sm:hidden"
              >
                Menu
              </button>
            </div>
            <div className="mt-2 overflow-hidden rounded-[5px] bg-[#e9e5dd] py-[3px]" aria-hidden="true">
              <div className="flex w-max animate-marquee whitespace-nowrap font-mono text-[11px] uppercase tracking-wide text-[#1b1b19]">
                {[0, 1].map((k) => (
                  <span key={k} className="flex">
                    {ticker.map((t) => (
                      <span key={t} className="flex items-center gap-3 px-3">
                        {t}<span className="text-[#03a383]">✦</span>
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>


      {/* Mobile menu: always mounted, toggled with CSS (no animation library) */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={cn(
          'fixed inset-0 z-[300] lg:hidden',
          open ? 'visible' : 'invisible delay-300'
        )}
      >
        <div
          onClick={() => setOpen(false)}
          className={cn(
            'absolute inset-0 bg-foreground/40 backdrop-blur-sm transition-opacity duration-300',
            open ? 'opacity-100' : 'opacity-0'
          )}
        />
        <div
          className={cn(
            'absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col overflow-y-auto bg-bg p-6 shadow-2xl transition-transform duration-300 ease-out',
            open ? 'translate-x-0' : 'translate-x-full'
          )}
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-semibold">LazyXTech</span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border"
            >
              <X size={18} />
            </button>
          </div>

          <nav aria-label="Mobile" className="mt-8 flex flex-col">
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                style={
                  open
                    ? {
                        animation: 'mobile-menu-item 0.4s ease-out both',
                        animationDelay: `${0.08 + i * 0.05}s`,
                      }
                    : undefined
                }
                className="flex items-center justify-between border-b border-border py-4 font-display text-2xl font-medium tracking-tight"
              >
                {link.label}
                <ArrowUpRight size={20} className="text-foreground-muted" />
              </Link>
            ))}
          </nav>

          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            tabIndex={open ? 0 : -1}
            className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-lime py-4 text-base font-semibold text-lime-fg"
          >
            Start a Project
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </>
  );
}
