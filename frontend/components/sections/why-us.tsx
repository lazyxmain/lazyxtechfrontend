import { MessageCircle, FileCheck2, Search, Gauge, CalendarCheck, Code2 } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';

function Tile({ className = '', icon: Icon, title, desc, children, dark = false }: {
  className?: string; icon: typeof Gauge; title: string; desc: string; children?: React.ReactNode; dark?: boolean;
}) {
  return (
    <div className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 transition-all duration-500 hover:-translate-y-1 sm:p-7 ${dark ? 'border-transparent bg-[#0f1b18] text-white' : 'border-border bg-surface hover:border-lime/50 hover:shadow-[0_40px_80px_-50px_rgba(4,207,165,0.6)]'} ${className}`}>
      <div className="relative min-h-[120px] flex-1">{children}</div>
      <div className="relative mt-6 flex items-start gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${dark ? 'bg-white/10' : 'bg-bg'}`}><Icon size={19} /></span>
        <div>
          <h3 className="font-display text-lg font-semibold tracking-tight">{title}</h3>
          <p className={`mt-1 text-sm leading-relaxed ${dark ? 'text-white/60' : 'text-foreground-muted'}`}>{desc}</p>
        </div>
      </div>
    </div>
  );
}

export function WhyUs() {
  return (
    <section id="why-us" aria-labelledby="why-title" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tag="Why LazyXTech"
          titleId="why-title"
          title="Why People Work With Us."
          description="We are not the biggest team out there. We just do what we say, on time, and pick up the phone when you call."
          className="max-w-4xl"
        />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 md:grid-cols-6">
          <Reveal className="md:col-span-4" y={28}>
            <Tile dark icon={MessageCircle} title="Real people, easy to reach" desc="Call, WhatsApp or email. You get a reply from a person, usually within a working day.">
              <div className="flex flex-col gap-2.5">
                <div className="w-fit max-w-[75%] rounded-2xl rounded-tl-sm bg-white/10 px-4 py-2.5 text-sm">Hey, can we change the hero text today?</div>
                <div className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-tr-sm bg-lime px-4 py-2.5 text-sm font-medium text-[#0f1b18]">Yes! Sending a preview in a bit 👍</div>
                <div className="flex items-center gap-2 text-xs text-white/50"><span className="h-2 w-2 animate-pulse rounded-full bg-lime" />LazyXTech is online</div>
              </div>
            </Tile>
          </Reveal>
          <Reveal className="md:col-span-2" delay={0.08} y={28}>
            <Tile icon={Gauge} title="Fast on phones" desc="We start with the phone screen and keep pages light.">
              <svg viewBox="0 0 200 110" className="mx-auto h-28 w-full max-w-[220px]" aria-hidden="true">
                <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="hsl(var(--border))" strokeWidth="14" strokeLinecap="round" />
                <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#04CFA5" strokeWidth="14" strokeLinecap="round" strokeDasharray="252" strokeDashoffset="30" className="transition-all duration-1000 group-hover:[stroke-dashoffset:8]" />
                <text x="100" y="92" textAnchor="middle" className="fill-current font-display text-[28px] font-semibold">Fast</text>
              </svg>
            </Tile>
          </Reveal>
          <Reveal className="md:col-span-2" y={28}>
            <Tile icon={FileCheck2} title="Price in writing" desc="Scope, timeline and cost on paper before we start.">
              <div className="mx-auto w-44 rotate-[-4deg] rounded-xl border border-border bg-bg p-4 shadow-sm transition-transform duration-500 group-hover:rotate-0">
                <div className="h-2 w-20 rounded bg-foreground/70" />
                {[1, 2, 3].map((i) => <div key={i} className="mt-2.5 flex justify-between"><div className="h-1.5 w-20 rounded bg-foreground/[0.15]" /><div className="h-1.5 w-8 rounded bg-foreground/[0.15]" /></div>)}
                <div className="mt-4 flex items-center justify-between border-t border-border pt-2 text-xs font-semibold">Agreed <span className="rounded-full bg-lime px-2 py-0.5 text-[10px]">✓</span></div>
              </div>
            </Tile>
          </Reveal>
          <Reveal className="md:col-span-2" delay={0.08} y={28}>
            <Tile icon={CalendarCheck} title="6 months of support" desc="Fixes and small changes after launch are on us.">
              <div className="grid grid-cols-6 gap-1.5">
                {['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map((m, i) => (
                  <div key={m} className="flex aspect-square items-center justify-center rounded-lg bg-lime/[0.15] text-xs font-semibold text-[#037a64] transition-colors duration-300 group-hover:bg-lime group-hover:text-[#0f1b18]" style={{ transitionDelay: `${i * 70}ms` }}>{m}</div>
                ))}
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-border"><div className="h-full w-full origin-left scale-x-[.3] rounded-full bg-lime transition-transform duration-1000 group-hover:scale-x-100" /></div>
            </Tile>
          </Reveal>
          <Reveal className="md:col-span-2" delay={0.16} y={28}>
            <Tile icon={Search} title="Built to show up on Google" desc="Speed, clean code, proper tags and a sitemap on every site.">
              <div className="rounded-xl border border-border bg-bg p-3.5 text-left">
                <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-foreground-muted"><Search size={12} />best clinic near me</div>
                <div className="mt-3 text-[11px] text-foreground-muted">your-business.com</div>
                <div className="text-sm font-semibold text-[#1a56db]">Your Business · Book an appointment</div>
                <div className="mt-1 h-1.5 w-full rounded bg-foreground/10" /><div className="mt-1 h-1.5 w-2/3 rounded bg-foreground/10" />
              </div>
            </Tile>
          </Reveal>
          <Reveal className="md:col-span-6" y={28}>
            <Tile icon={Code2} title="You talk to the people who write the code" desc="No middlemen. The two of us who build your project are the ones you chat with, and you see preview links as the work moves.">
              <div className="overflow-hidden rounded-xl bg-[#0f1b18] p-4 font-mono text-[12px] leading-relaxed text-white/80 sm:text-[13px]">
                <div><span className="text-lime">$</span> git commit -m <span className="text-amber-200">&quot;Make the book-now button green, as asked&quot;</span></div>
                <div className="text-white/50">[main 4f2a1c9] 1 file changed, 2 insertions(+)</div>
                <div><span className="text-lime">$</span> deploy preview <span className="text-white/50">→</span> <span className="text-sky-300 underline">preview link sent on WhatsApp</span><span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-lime" /></div>
              </div>
            </Tile>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
