import { SectionTag } from '@/components/section-heading';
import { Reveal, SmokeText } from '@/components/reveal';

export function About({ standalone = false }: { standalone?: boolean } = {}) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative py-16 sm:py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Visual */}
          <div className="relative order-2 lg:order-1">
            <Reveal y={30}>
              <figure className="relative mx-auto w-full max-w-[22rem] sm:max-w-md">
                <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_30px_80px_-35px_rgba(0,0,0,0.35)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/about-poster.svg"
                    alt="LazyXTech poster: technology that solves real business problems, web and app development company in Bhopal"
                    title="LazyXTech - Web and App Development Company in Bhopal"
                    width={800}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="animate-float absolute left-2 top-[10%] rounded-xl border border-border bg-surface px-3 py-2.5 shadow-md sm:-left-5 sm:px-4 sm:py-3"
                >
                  <div className="text-xs text-foreground-muted">Approach</div>
                  <div className="font-display text-sm font-semibold">Design + Engineering</div>
                </div>
                <div
                  aria-hidden="true"
                  className="animate-float-slow absolute bottom-[12%] right-2 rounded-xl border border-border bg-surface px-3 py-2.5 shadow-md sm:-right-5 sm:px-4 sm:py-3"
                >
                  <div className="text-xs text-foreground-muted">Reach</div>
                  <div className="font-display text-sm font-semibold">Global Clients</div>
                </div>
                <figcaption className="sr-only">LazyXTech brand poster</figcaption>
              </figure>
            </Reveal>
          </div>

          {/* Copy */}
          <div className="order-1 min-w-0 lg:order-2">
            <SectionTag>About</SectionTag>
            <SmokeText
              as={standalone ? 'h1' : 'h2'}
              id="about-title"
              text="A Small Team That Cares About the Details."
              className="mt-5 text-balance font-display text-[1.75rem] font-semibold leading-[1.12] tracking-tightest sm:text-4xl lg:text-[2.8rem]"
            />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-foreground-muted sm:mt-7 sm:space-y-5 sm:text-lg">
              <SmokeText
                text="LazyXTech started with two friends who liked building things for the web. Today we make websites, online stores, apps and custom software for shops, clinics, institutes, hotels and startups, in India and abroad."
                stagger={12}
                delay={0.1}
              />
              <SmokeText
                text="The way we work is simple. We listen first, put the plan and price in writing, show you progress as we go, and stay around for 6 months after launch."
                stagger={12}
                delay={0.2}
              />
              <SmokeText
                text="We work from Bhopal, but most of our work happens over WhatsApp, calls and video, so it does not matter where you are."
                stagger={12}
                delay={0.3}
              />
            </div>

            <Reveal delay={0.2}>
              <dl className="mt-9 grid grid-cols-3 gap-4 sm:mt-10 sm:flex sm:flex-wrap sm:gap-12">
                <Stat value="6 mo" label="Post-launch support" />
                <Stat value="4" label="Live projects" />
                <Stat value="1 day" label="Reply time" />
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dd className="order-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
        {value}
      </dd>
      <dt className="mt-1 text-xs text-foreground-muted sm:text-sm">{label}</dt>
    </div>
  );
}
