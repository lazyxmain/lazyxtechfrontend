import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { CASE_STUDIES } from '@/lib/case-studies';
import { SITE_URL } from '@/lib/site';
import { genImage } from '@/lib/images';

const title = 'Case Studies | Custom Software by LazyXTech, Bhopal';
const description =
  'See custom software LazyXTech has built: an HRM + CRM platform, a hotel management system and UpRestro restaurant POS. Software company in Bhopal.';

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
      item: { '@type': 'CreativeWork', name: c.name, description: c.summary, url: `${SITE_URL}/case-studies#${c.slug}`, creator: { '@id': `${SITE_URL}/#organization` } },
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
          <p className="mt-6 text-lg leading-relaxed text-foreground-muted">Custom software we have designed and built for real business problems. Each project started with how the business actually works, then turned it into a simple digital system.</p>
        </header>
        <div className="mt-16 space-y-10">
          {CASE_STUDIES.map((c) => (
            <article key={c.slug} id={c.slug} className="scroll-mt-32 overflow-hidden rounded-3xl border border-border bg-surface p-7 sm:p-10">
              {c.image && genImage(c.image) && (
                <div className="-mx-7 -mt-7 mb-8 aspect-[21/9] overflow-hidden sm:-mx-10 sm:-mt-10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={genImage(c.image)!} alt={`${c.name}: ${c.type}`} width={1280} height={800} loading="lazy" className="h-full w-full object-cover" />
                </div>
              )}
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">{c.type} · {c.industry}</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">{c.name}</h2>
              <p className="mt-3 text-lg text-foreground-muted">{c.summary}</p>
              <div className="mt-8 grid gap-8 md:grid-cols-2">
                <div><h3 className="font-semibold">The problem</h3><p className="mt-2 leading-relaxed text-foreground-muted">{c.problem}</p></div>
                <div><h3 className="font-semibold">What we built</h3><p className="mt-2 leading-relaxed text-foreground-muted">{c.solution}</p></div>
              </div>
              <h3 className="mt-8 font-semibold">Key features</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {c.features.map((f) => <li key={f} className="flex gap-2 text-sm"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />{f}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <section className="mt-16 rounded-3xl border border-border p-7 sm:p-10">
          <h2 className="font-display text-2xl font-semibold">Need a similar system for your business?</h2>
          <p className="mt-3 max-w-2xl text-foreground-muted">CRM, HRM, hotel, restaurant POS or any custom software. Tell us how your business works and we will suggest a simple solution with a clear quote.</p>
          <Link href="/contact" className="mt-6 inline-flex rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">Get a free quote</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
