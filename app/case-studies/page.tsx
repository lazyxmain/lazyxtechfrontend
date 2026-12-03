import { HowWeWork } from '@/components/seo-copy';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { CASE_STUDIES } from '@/lib/case-studies';
import { SITE_URL } from '@/lib/site';
import { genImage } from '@/lib/images';

const title = 'Case Studies: Custom Software We Have Built | LazyXTech';
const description =
  'Custom software LazyXTech has designed and built: an HRM + CRM platform, a hotel management system and the UpRestro restaurant POS. Read how each one came together.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/case-studies' },
  openGraph: { title, description, url: '/case-studies', type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'LazyXTech case studies' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

export default function CaseStudiesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'LazyXTech case studies',
    itemListElement: CASE_STUDIES.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'CreativeWork', name: c.name, description: c.summary, url: `${SITE_URL}/case-studies/${c.slug}`, creator: { '@id': `${SITE_URL}/#organization` } },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1100px] px-5 pb-24 pt-36 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground-muted"><ol className="flex flex-wrap gap-2"><li><Link href="/">Home</Link></li><li aria-hidden="true">/</li><li aria-current="page">Case Studies</li></ol></nav>
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">Our work</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-6xl">Case Studies</h1>
          <p className="mt-6 text-lg leading-relaxed text-foreground-muted">A few things we have designed and built. Every one of them started the same way: sitting with the people who would use it and asking how their day really works. Then we turned that into software they actually want to open.</p>
        </header>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {CASE_STUDIES.map((c, i) => {
            const img = c.image ? genImage(c.image) : null;
            return (
              <Link key={c.slug} href={`/case-studies/${c.slug}`} id={c.slug} className={`group flex scroll-mt-32 flex-col overflow-hidden rounded-3xl border border-border bg-surface transition-colors hover:border-lime/50 ${i === 0 ? 'md:col-span-2 md:flex-row' : ''}`}>
                {img && (
                  <div className={`overflow-hidden ${i === 0 ? 'aspect-[16/10] md:aspect-auto md:w-[55%]' : 'aspect-[16/10]'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={`${c.name}: ${c.type}`} width={1280} height={800} loading={i === 0 ? 'eager' : 'lazy'} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                )}
                <div className={`flex flex-1 flex-col p-7 sm:p-9 ${i === 0 ? 'md:justify-center' : ''}`}>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">{c.type} · {c.industry}</p>
                  <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{c.name}</h2>
                  <p className="mt-3 text-lg leading-relaxed text-foreground-muted">{c.tagline}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {c.modules.slice(0, 4).map((m) => <li key={m.title} className="rounded-full border border-border px-3 py-1 text-xs font-medium">{m.title}</li>)}
                  </ul>
                  <span className="mt-auto inline-flex items-center gap-1 pt-7 text-sm font-semibold">Read the full story <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
                </div>
              </Link>
            );
          })}
        </div>
        <section className="mt-16 rounded-3xl border border-border p-7 sm:p-10">
          <h2 className="font-display text-2xl font-semibold">Need a similar system for your business?</h2>
          <p className="mt-3 max-w-2xl text-foreground-muted">CRM, HRM, hotel, restaurant POS or any custom software. Tell us how your business works and we will suggest a simple solution with a clear quote.</p>
          <Link href="/contact" className="mt-6 inline-flex rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">Get a free quote</Link>
        </section>
        <HowWeWork className="mt-16" />
      </main>
      <Footer />
    </>
  );
}
