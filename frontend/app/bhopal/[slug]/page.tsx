import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { COMPANY, SITE_URL } from '@/lib/site';
import { getService } from '@/lib/services';
import { PROJECTS } from '@/lib/projects';
import { getPost } from '@/lib/blog';
import { LOCAL_PAGES, getLocalPage } from '@/lib/local-pages';

export const dynamicParams = false;
export const generateStaticParams = () => LOCAL_PAGES.map((p) => ({ slug: p.slug }));

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props): Metadata {
  const p = getLocalPage(params.slug);
  if (!p) return {};
  const path = `/bhopal/${p.slug}`;
  return {
    title: { absolute: p.metaTitle },
    description: p.metaDescription,
    keywords: p.keywords,
    alternates: { canonical: path },
    openGraph: { title: p.metaTitle, description: p.metaDescription, url: path, type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `LazyXTech, ${p.name}` }] },
    twitter: { card: 'summary_large_image', title: p.metaTitle, description: p.metaDescription, images: ['/og-image.png'] },
  };
}

export default function BhopalServicePage({ params }: Props) {
  const page = getLocalPage(params.slug);
  if (!page) notFound();
  const service = getService(page.serviceSlug);
  const url = `${SITE_URL}/bhopal/${page.slug}`;
  const projects = PROJECTS.filter((x) => page.projects?.includes(x.slug));
  // A post can be unpublished from the dashboard: never link to a page that 404s.
  const guides = page.guides.filter((g) => !g.href.startsWith('/blog/') || getPost(g.href.replace('/blog/', '')));
  const others = LOCAL_PAGES.filter((x) => x.slug !== page.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: page.metaTitle, description: page.metaDescription, about: { '@id': `${url}#service` }, isPartOf: { '@id': `${SITE_URL}/#website` }, inLanguage: 'en-IN' },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'IT Company in Bhopal', item: `${SITE_URL}/software-company-bhopal` },
          { '@type': 'ListItem', position: 3, name: page.name, item: url },
        ],
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: page.name,
        serviceType: page.name.replace(/ in Bhopal$/, ''),
        description: page.metaDescription,
        url,
        provider: { '@id': `${SITE_URL}/#localbusiness` },
        areaServed: [{ '@type': 'City', name: 'Bhopal' }, { '@type': 'State', name: 'Madhya Pradesh' }],
        ...(page.priceFrom ? { offers: { '@type': 'Offer', priceCurrency: 'INR', url, priceSpecification: { '@type': 'PriceSpecification', minPrice: page.priceFrom, priceCurrency: 'INR' } } } : {}),
      },
      { '@type': 'FAQPage', mainEntity: page.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };

  const h2 = 'font-display text-2xl font-semibold tracking-tight sm:text-3xl';
  const muted = 'leading-relaxed text-foreground-muted';
  const link = 'underline underline-offset-4';
  const whatsapp = `${COMPANY.whatsapp}?text=${encodeURIComponent(`Hi LazyXTech, I want to know more about: ${page.name}`)}`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1100px] px-5 pb-24 pt-36 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground-muted">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/software-company-bhopal">IT Company in Bhopal</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{page.name}</li>
          </ol>
        </nav>

        <header className="max-w-4xl">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tightest sm:text-6xl">{page.h1}</h1>
          <p className={`mt-6 text-lg ${muted}`}>{page.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">WhatsApp {COMPANY.phoneDisplay}</a>
            <Link href="/contact" className="inline-flex rounded-xl border border-border px-6 py-3 text-sm font-semibold">Get a free quote</Link>
          </div>
        </header>

        <div className="mt-16 max-w-4xl space-y-16">
          <section aria-labelledby="pricing">
            <h2 id="pricing" className={h2}>{page.pricing.heading}</h2>
            <p className={`mt-4 ${muted}`}>{page.pricing.intro}</p>
            <dl className="mt-6 divide-y divide-border rounded-2xl border border-border bg-surface">
              {page.pricing.rows.map(([name, price, detail]) => (
                <div key={name} className="grid gap-1 p-5 sm:grid-cols-[200px_1fr] sm:gap-6">
                  <dt><span className="font-semibold">{name}</span><span className="mt-1 block text-sm">{price}</span></dt>
                  <dd className={`text-sm ${muted}`}>{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-foreground-muted">See all plans on the <Link href="/pricing" className={link}>pricing page</Link>.</p>
          </section>

          {page.sections.map((s) => (
            <section key={s.heading}>
              <h2 className={h2}>{s.heading}</h2>
              {s.intro && <p className={`mt-4 ${muted}`}>{s.intro}</p>}
              <dl className="mt-6 space-y-5">
                {s.items.map(([t, d]) => (
                  <div key={t}><dt className="font-semibold">{t}</dt><dd className={`mt-1 ${muted}`}>{d}</dd></div>
                ))}
              </dl>
            </section>
          ))}

          <section aria-labelledby="process">
            <h2 id="process" className={h2}>How the project runs</h2>
            <ol className="mt-6 space-y-4">
              {page.steps.map(([t, d], i) => (
                <li key={t} className="flex gap-4"><span className="w-6 shrink-0 font-display font-semibold text-foreground-muted">{i + 1}</span><p className={muted}><strong className="text-foreground">{t}.</strong> {d}</p></li>
              ))}
            </ol>
          </section>

          {projects.length > 0 && (
            <section aria-labelledby="work">
              <h2 id="work" className={h2}>Live work you can open</h2>
              <ul className="mt-6 space-y-5">
                {projects.map((x) => (
                  <li key={x.slug}>
                    <a href={x.url} target="_blank" rel="noopener noreferrer" className={`font-semibold ${link}`}>{x.name}</a>
                    <span className="text-foreground-muted"> · {x.type}</span>
                    <p className={`mt-1 ${muted}`}>{x.problem}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm"><Link href="/projects" className={link}>All projects</Link></p>
            </section>
          )}

          <section aria-labelledby="faq">
            <h2 id="faq" className={h2}>Questions people ask us</h2>
            <div className="mt-5 divide-y divide-border rounded-2xl border border-border bg-surface">
              {page.faqs.map(([q, a]) => (
                <details key={q} className="p-5"><summary className="cursor-pointer font-semibold">{q}</summary><p className={`mt-3 text-sm ${muted}`}>{a}</p></details>
              ))}
            </div>
          </section>

          <section aria-labelledby="area">
            <h2 id="area" className={h2}>Where we work</h2>
            <p className={`mt-4 ${muted}`}>
              Our team is based in Bhopal and works with businesses across the city, from MP Nagar, Arera Colony and New Market to Kolar Road, Hoshangabad Road, Bairagarh and Ayodhya Bypass. We work online over calls, WhatsApp and video, so clients in Indore, Jabalpur, Gwalior and other countries get the same process. Hours: {COMPANY.hours}.{' '}
              <a href={COMPANY.googleBusinessProfile} target="_blank" rel="noopener noreferrer" className={link}>See us on Google Maps</a>.
            </p>
          </section>

          <nav aria-labelledby="more">
            <h2 id="more" className={h2}>Read next</h2>
            <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {guides.map((g) => <li key={g.href}><Link href={g.href} className={link}>{g.label}</Link></li>)}
              {service && <li><Link href={`/services/${service.slug}`} className={link}>{service.title.split(' (')[0]} service details</Link></li>}
              {others.map((o) => <li key={o.slug}><Link href={`/bhopal/${o.slug}`} className={link}>{o.name}</Link></li>)}
            </ul>
          </nav>
        </div>

        <section aria-labelledby="cta" className="mt-16 rounded-3xl border border-border bg-surface p-7 sm:p-10">
          <h2 id="cta" className="font-display text-2xl font-semibold">Tell us what you need</h2>
          <p className={`mt-3 max-w-2xl ${muted}`}>Send a message with your business name and what you want to build. We reply within one working day with questions or a written quote.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">Message on WhatsApp</a>
            <a href={`tel:${COMPANY.phone}`} className="inline-flex rounded-xl border border-border px-6 py-3 text-sm font-semibold">Call {COMPANY.phoneDisplay}</a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
