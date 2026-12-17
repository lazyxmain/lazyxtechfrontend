'use client';

import { useState } from 'react';
import { ArrowUpRight, MessageCircle, Check } from 'lucide-react';
import { Reveal } from '@/components/reveal';
import { Lines } from '@/components/fx/lines';
import { COMPANY, buildMailto } from '@/lib/site';

const plans = [
  {
    name: 'Starter Website',
    inr: '₹14,999',
    usd: '$299',
    description: 'A clean, fast website for a new business, freelancer or local brand.',
    features: ['Up to 5 pages', 'Mobile-first responsive design', 'Contact + WhatsApp integration', 'Basic technical SEO', 'Deployment & launch support'],
  },
  {
    name: 'Business Website',
    inr: '₹34,999',
    usd: '$649',
    description: 'A polished business website built to generate trust, enquiries and organic traffic.',
    features: ['Up to 10–12 pages', 'Custom UI aligned to your brand', 'CMS / blog setup', 'Advanced SEO foundation', 'Analytics + Search Console setup', '6 months support'],
    featured: true,
  },
  {
    name: 'E-commerce',
    inr: '₹64,999',
    usd: '$1,199',
    description: 'A complete online store for selling products in India or internationally.',
    features: ['Shopify / WooCommerce', 'Product & collection setup', 'Payments + shipping integration', 'Mobile-optimised storefront', 'Conversion-focused product pages', '6 months support'],
  },
  {
    name: 'Custom Web / App',
    inr: '₹1,49,999+',
    usd: '$2,999+',
    description: 'For portals, dashboards, SaaS products and custom applications that need deeper functionality.',
    features: ['Custom architecture & UI', 'Next.js / React / Node.js', 'Database + API integration', 'Authentication & dashboards', 'Third-party integrations', 'Dedicated project planning'],
  },
];

export function Pricing({ standalone = false }: { standalone?: boolean } = {}) {
  const [currency, setCurrency] = useState<'inr' | 'usd'>('inr');
  const quoteMail = buildMailto({ service: 'Pricing / Project Quote' });

  const [pick, setPick] = useState(1);
  const plan = plans[pick];
  const price = currency === 'inr' ? plan.inr : plan.usd;

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative py-20 sm:py-28 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-wide text-foreground/70 sm:text-[13px]"><span className="text-[#03a383]">{'//'}</span> Pricing</p>
            <Lines as={standalone ? 'h1' : 'h2'} id="pricing-title" className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]" lines={['Clear starting prices.', 'No guesswork.', <span key="c" className="text-foreground/40">6 months support.</span>]} />
          </div>
          <div className="flex gap-[3px] font-mono text-[12px] uppercase" role="group" aria-label="Currency">
            <button type="button" onClick={() => setCurrency('inr')} className={`rounded-[6px] px-4 py-2.5 transition-colors ${currency === 'inr' ? 'bg-[#1b1b19] text-white' : 'bg-foreground/[0.08] hover:bg-foreground/[0.14]'}`}>India · ₹</button>
            <button type="button" onClick={() => setCurrency('usd')} className={`rounded-[6px] px-4 py-2.5 transition-colors ${currency === 'usd' ? 'bg-[#1b1b19] text-white' : 'bg-foreground/[0.08] hover:bg-foreground/[0.14]'}`}>Worldwide · $</button>
          </div>
        </div>

        <Reveal y={40} className="mt-12">
          <div className="grid overflow-hidden rounded-[10px] bg-[#1b1b19] text-white lg:grid-cols-[1.2fr_1fr]">
            <div className="flex flex-col justify-between border-b border-white/10 p-7 sm:p-10 lg:border-b-0 lg:border-r">
              <div className="flex flex-wrap gap-1.5 font-mono text-[11px] uppercase">
                {plans.map((p, i) => (
                  <button key={p.name} onClick={() => setPick(i)} className={`rounded-[4px] px-2.5 py-1.5 transition-colors ${i === pick ? 'bg-white text-[#1b1b19]' : 'bg-white/10 text-white/60 hover:text-white'}`}>
                    {p.name}{p.featured ? ' ●' : ''}
                  </button>
                ))}
              </div>
              <div className="mt-10">
                <p className="font-mono text-[11px] uppercase tracking-wide text-white/50">Starting at · project based</p>
                <p key={price} className="mt-2 animate-[fadeIn_.5s_ease] font-display text-[3.6rem] font-medium leading-none tracking-[-0.05em] sm:text-[6.5rem]">{price}</p>
                <p className="mt-6 max-w-md text-white/65">{plan.description}</p>
              </div>
              <div className="mt-10 flex flex-wrap gap-2 font-mono text-[12px] uppercase">
                <a href={quoteMail} className="group flex items-stretch gap-[3px]">
                  <span className="rounded-[6px] bg-white px-4 py-3 text-[#1b1b19]">Get</span>
                  <span className="flex items-center gap-1.5 rounded-[6px] bg-lime px-4 py-3 text-[#06231d]">A quote <ArrowUpRight size={14} /></span>
                </a>
                <a href={COMPANY.whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-[6px] bg-white/10 px-4 py-3 hover:bg-white/20"><MessageCircle size={14} /> WhatsApp</a>
              </div>
            </div>
            <ol key={pick} className="p-7 font-mono text-[13px] uppercase sm:p-10">
              {plan.features.map((f, i) => (
                <li key={f} className="flex animate-[fadeIn_.5s_ease_both] gap-4 border-b border-dashed border-white/15 py-3.5" style={{ animationDelay: `${i * 60}ms` }}>
                  <span className="text-white/35">{String(i + 1).padStart(2, '0')}</span>
                  <span className="flex-1 text-white/85">{f}</span>
                  <Check size={15} className="text-lime" />
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <p className="mt-6 font-mono text-[12px] uppercase leading-relaxed text-foreground/55">
          Need something different? <a href={quoteMail} className="text-foreground underline underline-offset-4">Email us</a> or <a href={COMPANY.whatsapp} target="_blank" rel="noreferrer" className="text-foreground underline underline-offset-4">WhatsApp us</a> and we will prepare a scope-based quote.
        </p>
      </div>
    </section>
  );
}
