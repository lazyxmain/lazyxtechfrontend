import { ArrowUpRight, MessageCircle, Mail, Check } from 'lucide-react';
import { Reveal } from '@/components/reveal';
import { SectionHeading } from '@/components/section-heading';
import { COMPANY, buildMailto } from '@/lib/site';

const plans = [
  {
    name: 'Starter Website',
    inr: '₹25,000',
    usd: '$299',
    description: 'A clean, fast website for a new business, freelancer or local brand.',
    features: ['Up to 5 pages', 'Mobile-first responsive design', 'Contact + WhatsApp integration', 'Basic technical SEO', 'Deployment & launch support'],
  },
  {
    name: 'Business Website',
    inr: '₹55,000',
    usd: '$649',
    description: 'A polished business website built to generate trust, enquiries and organic traffic.',
    features: ['Up to 10–12 pages', 'Custom UI aligned to your brand', 'CMS / blog setup', 'Advanced SEO foundation', 'Analytics + Search Console setup', '6 months support'],
    featured: true,
  },
  {
    name: 'E-commerce',
    inr: '₹1,00,000',
    usd: '$1,199',
    description: 'A complete online store for selling products in India or internationally.',
    features: ['Shopify / WooCommerce', 'Product & collection setup', 'Payments + shipping integration', 'Mobile-optimised storefront', 'Conversion-focused product pages', '6 months support'],
  },
  {
    name: 'Custom Web / App',
    inr: '₹2,50,000+',
    usd: '$2,999+',
    description: 'For portals, dashboards, SaaS products and custom applications that need deeper functionality.',
    features: ['Custom architecture & UI', 'Next.js / React / Node.js', 'Database + API integration', 'Authentication & dashboards', 'Third-party integrations', 'Dedicated project planning'],
  },
];

export function Pricing() {
  const quoteMail = buildMailto({ service: 'Pricing / Project Quote' });
  const whatsapp = COMPANY.whatsapp;

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tag="Pricing"
          titleId="pricing-title"
          title="Clear Starting Prices. No Guesswork."
          description="Choose the market you are buying from. Indian clients see INR pricing; international clients can switch to USD. Final pricing depends on scope, integrations and content."
          className="max-w-4xl"
        />

        <div className="mt-8 flex justify-center sm:mt-10">
          <div className="inline-flex rounded-xl border border-border bg-surface p-1" role="group" aria-label="Currency">
            <button
              type="button"
              data-currency="inr"
              className="currency-toggle rounded-lg bg-foreground px-5 py-2.5 text-sm font-semibold text-background"
            >
              India · ₹ INR
            </button>
            <button
              type="button"
              data-currency="usd"
              className="currency-toggle rounded-lg px-5 py-2.5 text-sm font-semibold text-foreground-muted transition-colors hover:text-foreground"
            >
              International · $ USD
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-5 lg:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan, i) => (
            <Reveal key={plan.name} delay={(i % 2) * 0.08} y={28} className="h-full">
              <article className={`relative flex h-full flex-col rounded-2xl border bg-surface p-6 sm:p-7 ${plan.featured ? 'border-foreground/30 ring-1 ring-foreground/10' : 'border-border'}`}>
                {plan.featured && (
                  <span className="absolute right-5 top-5 rounded-full bg-lime px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-lime-fg">
                    Most Popular
                  </span>
                )}

                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">{plan.name}</p>
                <div className="mt-5">
                  <p className="price-inr font-display text-3xl font-semibold tracking-tight sm:text-4xl">{plan.inr}</p>
                  <p className="price-usd hidden font-display text-3xl font-semibold tracking-tight sm:text-4xl">{plan.usd}</p>
                  <p className="mt-1 text-xs text-foreground-muted">starting price · project-based</p>
                </div>

                <p className="mt-5 min-h-[72px] text-sm leading-relaxed text-foreground-muted">{plan.description}</p>

                <ul className="mt-6 space-y-3 border-t border-border pt-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5 text-sm">
                      <Check size={16} className="mt-0.5 shrink-0 text-foreground" />
                      <span className="text-foreground/80">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-col gap-2 pt-7">
                  <a
                    href={quoteMail}
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-lime hover:text-lime-fg"
                  >
                    Get a Quote
                    <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold transition-colors hover:border-foreground/40"
                  >
                    <MessageCircle size={16} />
                    WhatsApp
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-bg p-5 text-center sm:mt-10 sm:p-6">
          <p className="text-sm text-foreground-muted">
            Need something different? <a href={quoteMail} className="font-semibold text-foreground underline underline-offset-4">Email us</a> or <a href={whatsapp} target="_blank" rel="noreferrer" className="font-semibold text-foreground underline underline-offset-4">WhatsApp us</a> with your requirements. We will prepare a scope-based quote.
          </p>
        </div>
      </div>

      <style jsx>{`
        .currency-toggle[data-currency="usd"] ~ * {}
      `}</style>

      <script
        dangerouslySetInnerHTML={{
          __html: `
            (() => {
              const section = document.getElementById('pricing');
              if (!section || section.dataset.currencyReady) return;
              section.dataset.currencyReady = '1';
              const buttons = section.querySelectorAll('.currency-toggle');
              const inr = section.querySelectorAll('.price-inr');
              const usd = section.querySelectorAll('.price-usd');
              buttons.forEach((button) => button.addEventListener('click', () => {
                const isUsd = button.getAttribute('data-currency') === 'usd';
                inr.forEach((el) => el.classList.toggle('hidden', isUsd));
                usd.forEach((el) => el.classList.toggle('hidden', !isUsd));
                buttons.forEach((b) => {
                  const active = b === button;
                  b.classList.toggle('bg-foreground', active);
                  b.classList.toggle('text-background', active);
                  b.classList.toggle('text-foreground-muted', !active);
                });
              }));
            })();
          `,
        }}
      />
    </section>
  );
}
