import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { Contact } from '@/components/sections/contact';
import { COMPANY } from '@/lib/site';

/**
 * Landing page for paid ads (Meta / Google). Not indexed, so it never competes with SEO pages.
 * Ads should link here with UTM tags, e.g. /get-quote?utm_source=meta&utm_campaign=india-leads
 * Every form lead is saved with source "ads-get-quote | source=meta | campaign=..." in the dashboard.
 */
export const metadata: Metadata = {
  title: { absolute: 'Get a Free Website Quote in 24 Hours | LazyXTech' },
  description: 'Business websites, online stores and apps built in weeks, with a clear written price and 6 months of free support. Get your free quote today.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/get-quote' },
};

const points = [
  ['Clear written price', 'Pages, features and timeline in writing before we start. No hidden costs.'],
  ['Live in 2 to 4 weeks', 'A fast, mobile-first business website that ranks on Google and brings enquiries.'],
  ['6 months free support', 'Fixes, small changes and help on WhatsApp after launch, at no extra cost.'],
  ['You own everything', 'Your domain, your code, your accounts. No lock-in.'],
];

const waText = encodeURIComponent('Hi LazyXTech, I saw your ad. I want a quote for a website / app.');

export default function GetQuotePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-28">
        <section className="mx-auto max-w-[1100px] px-5 md:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">Free quote · Reply within 24 hours</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-tight tracking-tightest sm:text-6xl">
            Get a website that brings you customers, not just visitors.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground-muted">
            LazyXTech builds business websites, Shopify stores, mobile apps and custom software for businesses across India and abroad. Tell us what you need and get a written quote, free.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact" className="inline-flex rounded-xl bg-[#04CFA5] px-6 py-3 text-sm font-semibold text-black">Get my free quote</a>
            <a href={`${COMPANY.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl border border-border px-6 py-3 text-sm font-semibold">
              WhatsApp {COMPANY.phoneDisplay}
            </a>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2">
            {points.map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-border p-5">
                <p className="font-display text-lg font-semibold">{t}</p>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{d}</p>
              </li>
            ))}
          </ul>
        </section>
        <Contact standalone source="ads-get-quote" />
      </main>
      <Footer />
    </>
  );
}
