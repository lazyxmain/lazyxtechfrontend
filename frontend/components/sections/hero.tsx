import { RollNumber } from '@/components/fx/roll-number';
import { Scramble } from '@/components/fx/scramble';

const d = (s: number) => ({ '--d': `${s}s` } as React.CSSProperties);
const line = (s: number) => ({ '--li': s } as React.CSSProperties);

/**
 * Split hero: paper-coloured text side on the left, a dark stage on the right where the particle
 * sculpture lives (drawn by <ParticleStage />, which later carries it down into the story).
 */
export function Hero() {
  return (
    <section id="home" data-map="Intro" aria-labelledby="hero-title" className="relative grid w-full grid-cols-1 lg:min-h-[100svh] lg:grid-cols-2">
      {/* dark stage */}
      <div className="relative h-[52svh] min-h-[340px] overflow-hidden bg-[#1b1b19] lg:order-2 lg:h-auto">
        <div className="halftone pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div id="stage-hero" className="absolute inset-x-0 bottom-0 top-[84px] lg:inset-y-[8%]" />
        <div className="pointer-events-none absolute bottom-4 left-4 hidden font-mono text-[10px] uppercase leading-relaxed tracking-wide text-white/40 lg:block" aria-hidden="true">
          <div>lazyx.in / studio</div>
          <div>23.25° N · 77.41° E</div>
        </div>
      </div>

      {/* text side */}
      <div className="relative flex flex-col justify-center px-5 pb-20 pt-10 sm:px-10 lg:px-[min(6vw,5.5rem)] lg:pb-24 lg:pt-28">
        <p className="hero-in font-mono text-[12px] uppercase tracking-wide text-foreground/80 sm:text-[13px]" style={d(0.15)}>
          Web, app &amp; software studio. India → worldwide.
        </p>
        <h1 id="hero-title" className="ln-hero mt-5 font-display text-[2.6rem] font-medium leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[3.9vw] 2xl:text-[4.6rem]" style={{ '--ld': '0.25s' } as React.CSSProperties}>
          <span className="ln"><span style={line(0)}>Web development</span></span>
          <span className="ln"><span style={line(1)}>company in <em className="font-medium not-italic text-[#03a383]">Bhopal.</em></span></span>
          <span className="ln"><span style={line(2)}>Built for business everywhere.</span></span>
        </h1>
        <p className="hero-in mt-7 max-w-[34rem] text-base leading-relaxed text-foreground/70 sm:text-[17px]" style={d(0.6)}>
          LazyXTech helps businesses in Bhopal and across India turn practical goals into fast, useful digital
          products. We build <a href="/services/custom-website-development" className="underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">custom websites</a>,
          <a href="/services/wordpress-development" className="underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"> WordPress sites</a>,
          <a href="/services/shopify-development" className="underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"> Shopify stores</a>,
          mobile apps and custom business software. Learn more about our <a href="/software-company-bhopal" className="underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">IT and software company in Bhopal</a>. You speak directly with the people building your project,
          approve the scope and price before work begins, and get 6 months of post-launch support.
        </p>

        <div className="hero-in mt-9 flex flex-wrap items-center gap-2" style={d(0.75)}>
          <a href="/contact" className="group flex items-stretch gap-[3px] font-mono text-[13px] uppercase">
            <span className="rounded-[8px] bg-[#1b1b19] px-5 py-3.5 text-white transition-colors group-hover:bg-black"><Scramble text="Get" /></span>
            <span className="relative rounded-[8px] bg-[#1b1b19] px-5 py-3.5 text-white transition-colors group-hover:bg-lime group-hover:text-[#06231d]">
              <Scramble text="A free quote" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-lime group-hover:bg-[#06231d]" />
            </span>
          </a>
          <a href="/projects" className="rounded-[8px] bg-foreground/[0.08] px-5 py-3.5 font-mono text-[13px] uppercase transition-colors hover:bg-foreground/[0.14]">
            <Scramble text="See our work" />
          </a>
        </div>

        <dl className="hero-in mt-12 grid max-w-md grid-cols-3 border-t border-dashed border-foreground/25 pt-5 font-mono text-[11px] uppercase text-foreground/60" style={d(0.9)}>
          <div><dd className="flex font-display text-3xl normal-case tracking-tight text-foreground"><RollNumber value="4" /></dd><dt className="mt-1">Live products</dt></div>
          <div><dd className="flex items-baseline font-display text-3xl normal-case tracking-tight text-foreground"><RollNumber value="6" /><span className="ml-1 text-base">mo</span></dd><dt className="mt-1">Free support</dt></div>
          <div><dd className="flex items-baseline font-display text-3xl normal-case tracking-tight text-foreground"><RollNumber value="1" /><span className="ml-1 text-base">day</span></dd><dt className="mt-1">Reply time</dt></div>
        </dl>

        <a href="#what-we-build" className="hero-in absolute bottom-6 left-5 hidden items-center gap-3 font-mono text-[12px] uppercase tracking-wide text-foreground/70 sm:left-10 sm:flex lg:left-[min(6vw,5.5rem)]" style={d(1.1)}>
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-foreground/50">
            <span className="h-1.5 w-1.5 rounded-full bg-foreground" style={{ animation: 'scrollDot 1.6s ease-in-out infinite' }} />
          </span>
          Scroll to dive in
        </a>
      </div>
    </section>
  );
}
