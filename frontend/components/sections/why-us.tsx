import {
  MapPin,
  ShieldCheck,
  FileText,
  SearchCheck,
  Gauge,
  MessagesSquare,
} from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';

const items = [
  {
    icon: MapPin,
    title: 'Real People, Easy to Reach',
    desc: 'Call us, WhatsApp us or email us. You will get a reply from a person, not a ticket number. We work with clients in India and abroad.',
  },
  {
    icon: ShieldCheck,
    title: '6 Months of Support',
    desc: 'We do not vanish once the site is live. For 6 months, fixes, updates and small changes are on us.',
  },
  {
    icon: FileText,
    title: 'Price and Timeline in Writing',
    desc: 'Before we start, you get a simple document with what we will build, by when, and for how much. No surprise bills later.',
  },
  {
    icon: SearchCheck,
    title: 'Built to Show Up on Google',
    desc: 'The basics Google looks for (speed, clean code, proper tags, a sitemap) are part of every site we build, not an add-on.',
  },
  {
    icon: Gauge,
    title: 'Fast on Phones',
    desc: 'Most of your visitors are on a phone, so that is where we start. Pages load fast even on a slow connection.',
  },
  {
    icon: MessagesSquare,
    title: 'You Talk to the Builders',
    desc: 'No middlemen. You chat with the people building your project and see preview links as the work moves.',
  },
];

export function WhyUs() {
  return (
    <section
      id="why-us"
      aria-labelledby="why-title"
      className="relative py-16 sm:py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tag="Why LazyXTech"
          titleId="why-title"
          title="Why People Work With Us."
          description="We are not the biggest team out there. We just do what we say, on time, and pick up the phone when you call."
          className="max-w-4xl"
        />

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={(i % 3) * 0.08} y={28} className="h-full">
                <div className="group relative flex h-full flex-col bg-surface p-6 transition-colors duration-500 hover:bg-bg sm:p-7 md:p-9">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bg transition-colors duration-500 group-hover:bg-lime">
                    <Icon
                      size={22}
                      aria-hidden="true"
                      className="text-foreground transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <h3 className="mt-6 font-display text-lg font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
