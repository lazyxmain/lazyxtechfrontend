'use client';

import { useState } from 'react';
import { Plus, Mail, MessageCircle, ArrowUpRight } from 'lucide-react';
import { COMPANY } from '@/lib/site';
import { cn } from '@/lib/utils';

export function PageChrome() {
  const [open, setOpen] = useState(false);

  return (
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
  );
}
