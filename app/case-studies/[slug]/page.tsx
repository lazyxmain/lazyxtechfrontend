import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Check, MessageCircle } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { CASE_STUDIES, getCaseStudy } from '@/lib/case-studies';
import { COMPANY, SITE_URL } from '@/lib/site';
import { genImage } from '@/lib/images';

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = getCaseStudy(params.slug);
  if (!c) return { title: 'Case study not found' };
  const title = `${c.name}: ${c.type} | LazyXTech Case Study`;
  const description = `${c.summary} How we planned, designed and built it, and what changed for the team.`.slice(0, 160);
  const url = `/case-studies/${c.slug}`;
  const image = c.image && genImage(c.image) ? genImage(c.image)! : '/og-image.png';
  return {
    title: { absolute: title.length > 65 ? `${c.name} Case Study | LazyXTech` : title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: c.name }, { url: image, alt: c.name }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
  };
}

export default function CaseStudyPage({ params }: { params: { slug: string } }) {
  const c = getCaseStudy(params.slug);
  if (!c) notFound();
  const img = c.image ? genImage(c.image) : null;
  const others = CASE_STUDIES.filter((x) => x.slug !== c.slug);
  const url = `${SITE_URL}/case-studies/${c.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#work`,
        name: c.name,
        headline: `${c.name}: ${c.type}`,
        description: c.summary,
        url,
        genre: c.type,
        about: c.industry,
        image: img ? `${SITE_URL}${img}` : `${SITE_URL}/og-image.png`,
        creator: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Case Studies', item: `${SITE_URL}/case-studies` },
          { '@type': 'ListItem', position: 3, name: c.name, item: url },
        ],
      },
    ],
  };
  const h2 = 'font-display text-2xl font-semibold tracking-tight sm:text-3xl';

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <header className="relative overflow-hidden border-b border-border bg-[radial-gradient(ellipse_at_top_right,rgba(4,207,165,0.16),transparent_55%)] pb-16 pt-32 sm:pb-24 sm:pt-40">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8">
            <nav aria-label="Breadcrumb" className="text-sm text-foreground-muted">
              <ol className="flex flex-wrap items-center gap-2">
                <li><Link href="/" className="hover:text-foreground">Home</Link></li><li aria-hidden="true">/</li>
                <li><Link href="/case-studies" className="hover:text-foreground">Case Studies</Link></li><li aria-hidden="true">/</li>
                <li aria-current="page" className="text-foreground">{c.name}</li>
              </ol>
            </nav>
            <div className="mt-8 flex flex-wrap gap-2">
              <span className="rounded-full bg-lime/15 px-3 py-1 text-xs font-semibold text-foreground">{c.type}</span>
              <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground-muted">{c.industry}</span>
            </div>
            <h1 className="mt-5 max-w-4xl text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">{c.name}</h1>
            <p className="mt-5 max-w-3xl text-xl leading-relaxed text-foreground-muted sm:text-2xl">{c.tagline}</p>
          </div>
        </header>

        {img && (
          <div className="mx-auto -mt-10 max-w-[1200px] px-5 sm:-mt-14 md:px-8">
            <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_40px_90px_-40px_rgba(0,0,0,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt={`${c.name}: ${c.type}`} width={1280} height={800} className="aspect-[21/9] h-auto w-full object-cover" />
            </div>
          </div>
        )}

        <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 sm:py-20 md:px-8 lg:grid-cols-[1fr_320px]">
          <article className="min-w-0 space-y-16">
            <section>
              <h2 className={h2}>The challenge</h2>
              <div className="mt-5 space-y-4 text-[17px] leading-[1.85] text-foreground/80">
                {c.challenge.map((p) => <p key={p}>{p}</p>)}
              </div>
            </section>

            <section>
              <h2 className={h2}>What the team needed</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {c.needs.map((n) => (
                  <li key={n} className="flex gap-3 rounded-2xl border border-border bg-surface p-4 text-[15px] leading-relaxed">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime/15 text-lime"><Check size={14} strokeWidth={3} /></span>
                    {n}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className={h2}>How we approached it</h2>
              <ol className="mt-8 space-y-0">
                {c.approach.map((s, i) => (
                  <li key={s.title} className="relative grid grid-cols-[48px_1fr] gap-4 pb-8 last:pb-0">
                    {i < c.approach.length - 1 && <span aria-hidden="true" className="absolute left-[23px] top-12 h-[calc(100%-48px)] w-px bg-border" />}
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface font-display text-lg font-semibold">{String(i + 1).padStart(2, '0')}</span>
                    <div className="pt-1.5">
                      <h3 className="text-lg font-semibold">{s.title}</h3>
                      <p className="mt-1.5 leading-relaxed text-foreground-muted">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <h2 className={h2}>What we built</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {c.modules.map((m) => (
                  <div key={m.title} className="rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-lime/50">
                    <h3 className="font-display text-lg font-semibold">{m.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-foreground-muted">{m.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl bg-[#07140F] p-7 text-white sm:p-10">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">What changed</h2>
              <ul className="mt-6 space-y-4">
                {c.outcome.map((o) => (
                  <li key={o} className="flex gap-3 text-[16px] leading-relaxed text-white/85">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#04CFA5] text-[#03241c]"><Check size={12} strokeWidth={3} /></span>
                    {o}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className={h2}>What we would tell anyone building something similar</h2>
              <div className="mt-6 space-y-4">
                {c.learnings.map((l) => (
                  <blockquote key={l} className="rounded-r-2xl border-l-4 border-lime bg-lime/10 py-4 pl-6 pr-4 text-[16px] leading-relaxed">{l}</blockquote>
                ))}
              </div>
            </section>
          </article>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl border border-border bg-surface p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">Project at a glance</h2>
              <dl className="mt-4 divide-y divide-border">
                {c.facts.map((f) => (
                  <div key={f.label} className="flex justify-between gap-4 py-3 text-sm">
                    <dt className="text-foreground-muted">{f.label}</dt>
                    <dd className="text-right font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-5 rounded-3xl bg-[#07140F] p-6 text-white">
              <p className="font-display text-xl font-semibold leading-snug">Need something like this for your business?</p>
              <p className="mt-2 text-sm leading-relaxed text-white/70">Tell us how your team works today. We will suggest the simplest system that fits, with a clear quote.</p>
              <Link href="/contact" className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#04CFA5] px-5 py-3 text-sm font-semibold text-[#03241c]">Get a free quote <ArrowRight size={16} /></Link>
              <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold"><MessageCircle size={16} /> WhatsApp us</a>
            </div>
          </aside>
        </div>

        <section className="border-t border-border py-16 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8">
            <h2 className={h2}>More case studies</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {others.map((o) => {
                const oi = o.image ? genImage(o.image) : null;
                return (
                  <Link key={o.slug} href={`/case-studies/${o.slug}`} className="group flex gap-5 overflow-hidden rounded-3xl border border-border bg-surface p-4 transition-colors hover:border-lime/50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {oi && <img src={oi} alt="" width={320} height={200} loading="lazy" className="hidden aspect-[16/10] w-40 shrink-0 rounded-2xl object-cover sm:block" />}
                    <div className="min-w-0 py-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">{o.type}</p>
                      <h3 className="mt-2 font-display text-xl font-semibold">{o.name}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-foreground-muted">{o.summary}</p>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">Read case study <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5" /></span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
