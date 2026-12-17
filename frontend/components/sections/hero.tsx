import { ArrowUpRight, MapPin } from 'lucide-react';
import { Magnetic } from '@/components/magnetic';
import { RollNumber } from '@/components/fx/roll-number';
import { Scramble } from '@/components/fx/scramble';

const d = (s: number) => ({ '--d': `${s}s` } as React.CSSProperties);

const stats = [
  { value: '4', unit: '', label: 'Live projects' },
  { value: '6', unit: ' mo', label: 'Free support after launch' },
  { value: '1', unit: ' day', label: 'Reply time' },
];

const strip = ['Websites', 'Mobile apps', 'Shopify stores', 'Custom software', 'HR systems', 'Hotel software', 'SEO', 'Dashboards'];

export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative w-full overflow-hidden pt-24 sm:pt-28 md:pt-32 lg:min-h-[100svh]"
    >
      {/* light mesh background */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-lime/25 blur-[120px]" />
        <div className="absolute right-[-10%] top-[20%] h-[620px] w-[620px] rounded-full bg-sky-200/50 blur-[140px]" />
        <div className="absolute bottom-[-20%] left-[30%] h-[420px] w-[420px] rounded-full bg-lime/[0.15] blur-[120px]" />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right, hsl(var(--foreground) / 0.05) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--foreground) / 0.05) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 80%)',
          }}
        />
      </div>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-4 px-5 pb-10 md:px-8 lg:grid-cols-[1fr_1fr] lg:gap-0 lg:pb-14">
        <div className="relative z-10 min-w-0">
          <div
            style={d(0.05)}
            className="hero-in inline-flex max-w-full items-center gap-2.5 rounded-full border border-border bg-surface/70 px-3.5 py-2 text-[11px] font-medium shadow-sm backdrop-blur sm:px-4 sm:text-xs"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" style={{ animationDuration: '2s' }} />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
            </span>
            <span className="min-w-0">Taking new projects · Web &amp; App Development Company in Bhopal, India</span>
          </div>

          <h1
            id="hero-title"
            className="mt-6 text-balance font-display text-[2.4rem] font-semibold leading-[1.02] tracking-ultra min-[400px]:text-[2.8rem] sm:text-7xl lg:text-[5.2rem]"
          >
            <span className="hero-in block" style={d(0.1)}>We build</span>
            <span className="hero-in block" style={d(0.18)}>
              websites &amp; apps
            </span>
            <span className="hero-in block" style={d(0.26)}>
              people{' '}
              <span className="relative inline-block bg-gradient-to-r from-[#03a383] via-lime to-[#38bdf8] bg-clip-text italic text-transparent">
                actually use.
              </span>
            </span>
          </h1>

          <p style={d(0.34)} className="hero-in mt-6 max-w-xl text-base leading-relaxed text-foreground-muted sm:mt-8 sm:text-lg">
            We are a small team that builds websites, online stores, mobile apps and custom software for
            businesses in India and abroad. You talk directly to the people writing the code, you get a
            clear price before we start, and we stick around for 6 months after launch.
          </p>

          <div style={d(0.42)} className="hero-in mt-8 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center sm:mt-10">
            <Magnetic href="#contact" strength={0.4} className="w-full min-[420px]:w-auto">
              <span className="group flex items-center justify-center gap-2 rounded-full bg-foreground px-7 py-4 text-sm font-semibold text-background shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] transition-colors hover:bg-lime hover:text-lime-fg">
                <Scramble text="Get a Free Quote" />
                <ArrowUpRight size={18} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Magnetic>
            <Magnetic href="#projects" strength={0.3} className="w-full min-[420px]:w-auto">
              <span className="group flex items-center justify-center gap-2 rounded-full border border-border bg-surface/70 px-7 py-4 text-sm font-semibold backdrop-blur transition-colors hover:border-foreground/30">
                <Scramble text="See Our Work" />
                <ArrowUpRight size={18} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Magnetic>
          </div>

          <dl style={d(0.5)} className="hero-in mt-10 flex max-w-xl divide-x divide-border rounded-2xl border border-border bg-surface/70 backdrop-blur">
            {stats.map((s) => (
              <div key={s.label} className="flex-1 px-4 py-4 sm:px-6">
                <dd className="flex items-baseline font-display text-2xl font-semibold leading-none tracking-tight sm:text-3xl"><RollNumber value={s.value} />{s.unit && <span className="ml-1.5">{s.unit.trim()}</span>}</dd>
                <dt className="mt-1.5 text-[11px] leading-tight text-foreground-muted sm:text-xs">{s.label}</dt>
              </div>
            ))}
          </dl>

          <p style={d(0.58)} className="hero-in mt-5 flex items-center gap-2 text-xs text-foreground-muted sm:text-sm">
            <MapPin size={15} className="shrink-0 text-foreground" aria-hidden="true" />
            Based in Bhopal, India · Working with clients worldwide
          </p>
        </div>

        <div style={d(0.2)} className="hero-in relative -mx-5 order-first -mb-4 h-[260px] sm:h-[440px] lg:order-none lg:mx-0 lg:mb-0 lg:h-[640px]">
          {/* the particle sculpture is drawn here by <ParticleStage /> and slides into the story on scroll */}
          <div id="stage-hero" className="absolute inset-0" />
        </div>
      </div>

      {/* moving strip */}
      <div className="relative border-y border-border bg-surface/60 py-4 backdrop-blur" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-lg font-medium tracking-tight sm:text-2xl">
          {[...strip, ...strip].map((s, i) => (
            <span key={i} className="flex items-center gap-10 text-foreground/80">
              {s}
              <span className="text-lime">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
