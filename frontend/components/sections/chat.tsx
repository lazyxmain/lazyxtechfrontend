'use client';

import { useEffect, useRef, useState } from 'react';
import { Hash, Paperclip, Smile, Send, FileText, Lock } from 'lucide-react';

type Msg = { who: 'you' | 'us'; text?: string; file?: { name: string; meta: string }; preview?: boolean; react?: string };

const MSGS: Msg[] = [
  { who: 'you', text: 'Hi! I need a new website for my clinic. Can you help?' },
  { who: 'us', text: 'Of course. Quick 15 min call today? After that we send a plan with price and timeline.' },
  { who: 'us', file: { name: 'Proposal.pdf', meta: 'Scope · timeline · cost' } },
  { who: 'you', text: 'Looks good, let\u2019s start!', react: '👍 2' },
  { who: 'us', text: 'First preview is ready, have a look 👇', preview: true },
  { who: 'you', text: 'Love it. Can we make the button green?' },
  { who: 'us', text: 'Done ✅ Just refresh the link.', react: '🔥 1' },
  { who: 'us', text: 'We are live! 🚀 Fixes and small changes for the next 6 months are on us.' },
];

const STEPS = ['Talk', 'Plan & price', 'Build with previews', 'Launch', '6 months support'];

export function Chat() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [shown, setShown] = useState(0); // messages posted so far, like a live chat
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on || shown >= MSGS.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 300 : 900);
    return () => clearTimeout(t);
  }, [on, shown]);

  return (
    <section
      id="process"
      aria-labelledby="chat-title"
      className="relative z-20 -mt-[60vh] rounded-t-[2.5rem] border-t border-border bg-bg pb-16 pt-16 shadow-[0_-40px_80px_-40px_rgba(0,0,0,0.25)] sm:rounded-t-[3.5rem] sm:pb-24 sm:pt-24 lg:-mt-[100vh]"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground-muted sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" />How we work
          </span>
          <h2 id="chat-title" className="mt-5 text-balance font-display text-[2rem] font-semibold leading-[1.04] tracking-tightest sm:text-5xl lg:text-[3.6rem]">
            Working with us feels like a group chat.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-foreground-muted sm:text-lg">
            No ticket systems, no account managers. You get a shared channel with the people building your project, and you see every step as it happens.
          </p>
          <ol className="mt-8 space-y-3">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-4" style={on ? { animation: `msgIn .5s ease ${0.2 + i * 1.4}s both` } : { opacity: 0 }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface font-display text-sm font-semibold">{i + 1}</span>
                <span className="font-medium">{s}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* chat window */}
        <div ref={ref} className="relative">
          <div className="pointer-events-none absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-lime/30 via-sky-200/40 to-violet-200/30 blur-2xl" aria-hidden="true" />
          <div className="relative flex h-[600px] overflow-hidden rounded-[1.75rem] border border-border bg-surface shadow-[0_50px_100px_-50px_rgba(0,0,0,0.45)]">
            {/* sidebar */}
            <aside className="hidden w-56 shrink-0 flex-col bg-[#0f1b18] p-4 text-sm text-white/70 sm:flex">
              <div className="flex items-center gap-2 font-semibold text-white">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime font-display text-xs text-[#0f1b18]">LX</span>
                LazyXTech × You
              </div>
              <div className="mt-6 text-[11px] uppercase tracking-[0.14em] text-white/40">Channels</div>
              <ul className="mt-2 space-y-1">
                {['general', 'project-website', 'design-feedback'].map((c, i) => (
                  <li key={c} className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 ${i === 1 ? 'bg-lime/20 text-white' : ''}`}><Hash size={14} />{c}</li>
                ))}
                <li className="flex items-center gap-1.5 rounded-md px-2 py-1.5"><Lock size={13} />invoices</li>
              </ul>
              <div className="mt-6 text-[11px] uppercase tracking-[0.14em] text-white/40">People</div>
              <ul className="mt-2 space-y-2">
                {[['LazyXTech team', true], ['You', true]].map(([n, o]) => (
                  <li key={n as string} className="flex items-center gap-2 px-2">
                    <span className={`h-2 w-2 rounded-full ${o ? 'bg-lime' : 'bg-white/30'}`} />{n as string}
                  </li>
                ))}
              </ul>
            </aside>

            {/* channel */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <div className="flex items-center gap-1.5 font-semibold"><Hash size={16} />project-website</div>
                <div className="flex -space-x-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-foreground text-[10px] font-semibold text-background">LX</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-sky-300 text-[10px] font-semibold">YOU</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-end gap-3 overflow-hidden px-4 py-4 sm:px-5">
                {MSGS.slice(0, shown).map((m, i) => (
                  <div
                    key={i}
                    className={`flex shrink-0 gap-2.5 ${m.who === 'you' ? 'flex-row-reverse' : ''}`}
                    style={{ animation: 'msgIn .5s cubic-bezier(.2,.8,.2,1) both' }}
                  >
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${m.who === 'us' ? 'bg-foreground text-lime' : 'bg-sky-200 text-foreground'}`}>
                      {m.who === 'us' ? 'LX' : 'You'}
                    </span>
                    <div className={`max-w-[80%] ${m.who === 'you' ? 'items-end text-right' : ''} flex flex-col`}>
                      {m.text && (
                        <div className={`rounded-2xl px-3.5 py-2 text-[13px] leading-snug sm:text-sm ${m.who === 'us' ? 'rounded-tl-sm bg-bg' : 'rounded-tr-sm bg-lime/20'}`}>{m.text}</div>
                      )}
                      {m.file && (
                        <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-3.5 py-2.5 text-left">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500"><FileText size={18} /></span>
                          <span><span className="block text-sm font-semibold">{m.file.name}</span><span className="block text-xs text-foreground-muted">{m.file.meta}</span></span>
                        </div>
                      )}
                      {m.preview && (
                        <div className="mt-1.5 w-56 overflow-hidden rounded-xl border border-border bg-surface text-left">
                          <div className="h-20 bg-gradient-to-br from-lime/40 via-sky-100 to-white p-3">
                            <div className="h-2 w-16 rounded bg-foreground/70" />
                            <div className="mt-2 h-1.5 w-24 rounded bg-foreground/20" />
                            <div className="mt-3 h-4 w-14 rounded-full bg-foreground" />
                          </div>
                          <div className="px-3 py-2 text-xs"><b>preview link</b> · your-clinic site</div>
                        </div>
                      )}
                      {m.react && <span className="mt-1 inline-flex w-fit rounded-full border border-border bg-surface px-2 py-0.5 text-xs">{m.react}</span>}
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-2 pl-10 text-xs text-foreground-muted" style={shown < MSGS.length ? { opacity: 0 } : { animation: 'msgIn .4s ease .6s both' }}>
                  <span className="flex gap-1">
                    {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 rounded-full bg-foreground-muted" style={{ animation: `typing 1.2s ${d * 0.2}s infinite` }} />)}
                  </span>
                  You are typing…
                </div>
              </div>

              <div className="m-3 flex items-center gap-3 rounded-xl border border-border px-3.5 py-2.5 text-sm text-foreground-muted">
                <Paperclip size={16} /><span className="flex-1">Message #project-website</span><Smile size={16} />
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime text-lime-fg"><Send size={14} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
