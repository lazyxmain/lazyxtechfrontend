import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { SITE_URL } from '@/lib/site';

const PATH = '/offshore-development-company-india';
const title = 'Offshore Web & Software Development Company in India | LazyXTech';
const description = 'Hire an offshore development team in India for websites, Shopify stores, mobile apps and custom software. Clear scope, overlap with US, UK, EU, UAE and Australia hours.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['offshore development company India', 'outsource web development to India', 'hire developers in India', 'offshore software development', 'web development agency for US startups', 'Shopify developer India', 'React Native developers India'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: PATH, type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'LazyXTech offshore development team in India' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

const regions: [string, string][] = [
  ['United States', 'We keep a daily overlap in your morning (EST) and send a written update before your day starts, so work moves while you sleep.'],
  ['United Kingdom and Europe', 'Most of our working day overlaps with GMT and CET. Calls are easy to schedule and we work to GDPR-friendly practices for forms and data.'],
  ['UAE and Middle East', 'Only 1.5 hours apart from Dubai, so we work almost the same hours. Arabic-ready layouts (right-to-left) are supported.'],
  ['Australia and Singapore', 'Our afternoon is your evening. We plan handovers so you wake up to progress and a short summary.'],
];

const models: { name: string; fit: string; body: string }[] = [
  { name: 'Fixed-scope project', fit: 'Best for websites, stores and first app versions', body: 'We agree the scope, design and price in writing before we start. You pay in milestones and see progress every week.' },
  { name: 'Dedicated developer', fit: 'Best for ongoing product work', body: 'A developer from our team works on your product full-time or part-time, with our lead reviewing the code and planning with you.' },
  { name: 'Support and growth plan', fit: 'Best after launch', body: 'Monthly hours for fixes, speed, SEO and new features, so your site or app keeps improving without hiring in-house.' },
];

const faqs: [string, string][] = [
  ['Why outsource web or app development to India?', 'You get experienced developers at a lower cost than most local agencies, plus time-zone coverage that lets work continue outside your office hours. The risk is quality and communication, which is why the partner you choose matters more than the country.'],
  ['How do you handle communication across time zones?', 'Every project has one point of contact, a shared board for tasks, a written weekly update and a call at a time that suits you. Urgent questions get a reply within your working day.'],
  ['Who owns the code and accounts?', 'You do. Code is in your repository, and the domain, hosting, store and app store accounts are registered in your name. We agree this in writing before work starts.'],
  ['How do payments work for international clients?', 'We invoice by milestone, and agree the currency and payment method with you before work starts. There are no hidden monthly fees.'],
  ['Can you sign an NDA?', 'Yes. We are happy to sign an NDA before you share product details.'],
  ['What do you build most often?', 'Fast business websites with Next.js or WordPress, Shopify stores, React Native mobile apps and custom web applications such as dashboards, booking systems and internal tools.'],
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebPage', '@id': `${SITE_URL}${PATH}#webpage`, url: `${SITE_URL}${PATH}`, name: title, description, isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${SITE_URL}/#organization` }, inLanguage: 'en' },
    { '@type': 'Service', name: 'Offshore web and software development', serviceType: 'Offshore software development', provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: ['United States', 'United Kingdom', 'European Union', 'United Arab Emirates', 'Australia', 'Singapore', 'India'].map((n) => ({ '@type': 'Country', name: n })),
      description },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL }, { '@type': 'ListItem', position: 2, name: 'Offshore Development Company in India', item: `${SITE_URL}${PATH}` }] },
    { '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ],
};

const h2 = 'font-display text-2xl font-semibold tracking-tight sm:text-3xl';

export default function OffshorePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1100px] px-5 pb-24 pt-36 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground-muted">
          <ol className="flex flex-wrap gap-2"><li><Link href="/" className="hover:text-foreground">Home</Link></li><li aria-hidden="true">/</li><li aria-current="page" className="text-foreground">Offshore Development Company in India</li></ol>
        </nav>
        <header className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">For founders in the US, UK, Europe, UAE and Australia</p>
          <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">An offshore development team in India that works like your own</h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-foreground-muted sm:text-xl">LazyXTech designs and builds websites, Shopify stores, mobile apps and custom software for businesses around the world. You get a senior point of contact, written updates and code you own, at a cost that makes sense for a growing company.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="rounded-xl bg-[#04CFA5] px-6 py-3 font-semibold text-[#03241c]">Get a free estimate</Link>
            <Link href="/case-studies" className="rounded-xl border border-border px-6 py-3 font-semibold">See our work</Link>
          </div>
        </header>

        <article className="mt-16 max-w-4xl space-y-14">
          <section aria-labelledby="why">
            <h2 id="why" className={h2}>What you get when you work with us</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {['One project lead who speaks with you directly, not a chain of account managers', 'A written scope and fixed price before any work starts', 'Weekly demos and a short written update every week', 'Code in your own repository, accounts in your name', 'Fast, SEO-ready builds with Next.js, React, WordPress or Shopify', '6 months of free support after launch on most projects'].map((t) => (
                <li key={t} className="flex gap-3 rounded-2xl border border-border bg-surface p-4 text-[15px] leading-relaxed">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime/15 text-lime"><Check size={14} strokeWidth={3} /></span>{t}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="regions">
            <h2 id="regions" className={h2}>Working across time zones</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {regions.map(([r, b]) => (
                <div key={r} className="rounded-2xl border border-border bg-surface p-6"><h3 className="font-display text-lg font-semibold">{r}</h3><p className="mt-2 text-[15px] leading-relaxed text-foreground-muted">{b}</p></div>
              ))}
            </div>
          </section>

          <section aria-labelledby="models">
            <h2 id="models" className={h2}>Ways to work together</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {models.map((m) => (
                <div key={m.name} className="rounded-2xl border border-border bg-surface p-6"><h3 className="font-display text-lg font-semibold">{m.name}</h3><p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-lime">{m.fit}</p><p className="mt-3 text-[15px] leading-relaxed text-foreground-muted">{m.body}</p></div>
              ))}
            </div>
          </section>

          <section aria-labelledby="services">
            <h2 id="services" className={h2}>What we build</h2>
            <p className="mt-4 leading-relaxed text-foreground-muted">
              <Link href="/services/custom-website-development" className="font-semibold text-foreground underline-offset-4 hover:underline">Custom websites</Link>,{' '}
              <Link href="/services/wordpress-development" className="font-semibold text-foreground underline-offset-4 hover:underline">WordPress sites</Link>,{' '}
              <Link href="/services/shopify-development" className="font-semibold text-foreground underline-offset-4 hover:underline">Shopify stores</Link>,{' '}
              mobile apps and custom software such as dashboards, booking systems and internal tools. See how we approached real projects in our <Link href="/case-studies" className="font-semibold text-foreground underline-offset-4 hover:underline">case studies</Link>, or read our <Link href="/blog" className="font-semibold text-foreground underline-offset-4 hover:underline">blog</Link> for practical guides.
            </p>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className={h2}>Frequently asked questions</h2>
            <div className="mt-5 divide-y divide-border rounded-2xl border border-border bg-surface">
              {faqs.map(([q, a]) => <details key={q} className="p-5"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 leading-relaxed text-foreground-muted">{a}</p></details>)}
            </div>
          </section>
        </article>

        <section aria-labelledby="cta" className="mt-16 rounded-3xl bg-[#07140F] p-7 text-white sm:p-10">
          <h2 id="cta" className="font-display text-2xl font-semibold sm:text-3xl">Tell us what you want to build</h2>
          <p className="mt-3 max-w-2xl text-white/75">Share a short brief. We reply within one business day with questions, a suggested approach and a clear estimate.</p>
          <Link href="/contact" className="mt-6 inline-flex rounded-xl bg-[#04CFA5] px-6 py-3 font-semibold text-[#03241c]">Get a free estimate</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
