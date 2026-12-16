import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { COMPANY, SITE_URL } from '@/lib/site';
import { SERVICES } from '@/lib/services';
import { genImage } from '@/lib/images';

const PATH = '/software-company-bhopal';
const title = 'IT & Software Company in Bhopal | Web & App Development | LazyXTech';
const description =
  'LazyXTech is an IT and software company in Bhopal, MP. Website development, Shopify stores, mobile apps, custom software and local SEO, with 6 months of free support.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['IT company in Bhopal', 'IT companies in Bhopal', 'Bhopal IT companies', 'website design company Bhopal', 'software company in Bhopal', 'top software company Bhopal', 'software agency Bhopal', 'web development company Bhopal', 'app development company Bhopal', 'IT company Bhopal', 'top IT company in Bhopal', 'best software company in Bhopal', 'website developer Bhopal'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: PATH, type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'LazyXTech, software company in Bhopal' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

const faqs: [string, string][] = [
  ['Which is the best IT company in Bhopal?', 'The best IT company for you is the one that shows real work, gives a written scope and price, uses modern technology, lets you own your code and domain, and supports you after launch. LazyXTech is a Bhopal IT company that meets all of these, with 6 months of free support on every project. Compare a few companies on these points before you decide.'],
  ['Is LazyXTech an IT company or a web design agency?', 'Both. LazyXTech is an IT and software company in Bhopal that designs and develops websites, builds e-commerce stores, mobile apps and custom software, and handles SEO and Google Business Profile setup.'],
  ['Which is a good software company in Bhopal for a small business?', 'Look for a team that shows live work, explains technology in simple words, gives a written scope and price, lets you own your domain and code, and offers support after launch. LazyXTech follows all of these and includes 6 months of free support on every development project.'],
  ['What does LazyXTech build?', 'Business websites, custom Next.js and React web apps, WordPress websites, Shopify and e-commerce stores, Android and iPhone apps with React Native, and SEO including local SEO for Bhopal businesses.'],
  ['How much does a website cost in Bhopal?', 'It depends on pages, design, features and integrations. We share a clear written quote after understanding your requirement, with recurring costs like domain and hosting listed separately.'],
  ['Do you work only with Bhopal clients?', 'No. We are based in Bhopal and also work with businesses in Indore, Jabalpur, Gwalior, across India and abroad over phone, WhatsApp and video calls.'],
  ['Can you help my business show on Google Maps in Bhopal?', 'Yes. We set up and optimise Google Business Profile, local landing pages, structured data and reviews strategy, which are the main factors for local map results.'],
  ['How long does a project take?', 'A business website usually takes a few weeks. Online stores, apps and custom software take longer. You get a timeline with milestones before we start.'],
];

const industries = ['Coaching institutes and schools', 'Clinics, doctors and hospitals', 'Restaurants, cafes and hotels', 'Real estate and builders', 'Retail shops and e-commerce brands', 'Startups and service businesses'];

const steps = [
  ['Free consultation', 'We understand your business, goal and budget on a call or in person in Bhopal.'],
  ['Written scope and quote', 'Pages, features, timeline and price in writing. No hidden costs.'],
  ['Design and build', 'Mobile-first design, fast code, and SEO set up from day one.'],
  ['Launch and 6 months support', 'We launch, connect Google Search Console and stay with you for fixes and updates.'],
];

export default function BhopalPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${SITE_URL}${PATH}#webpage`, url: `${SITE_URL}${PATH}`, name: title, description, about: { '@id': `${SITE_URL}/#localbusiness` }, mainEntity: { '@id': `${SITE_URL}/#localbusiness` }, isPartOf: { '@id': `${SITE_URL}/#website` }, inLanguage: 'en-IN' },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL }, { '@type': 'ListItem', position: 2, name: 'IT Company in Bhopal', item: `${SITE_URL}${PATH}` }] },
      ...SERVICES.map((sv) => ({ '@type': 'Service', '@id': `${SITE_URL}${PATH}#${sv.slug}`, name: `${sv.title.split(' (')[0]} in Bhopal`, serviceType: sv.title.split(' (')[0], url: `${SITE_URL}/services/${sv.slug}`, provider: { '@id': `${SITE_URL}/#localbusiness` }, areaServed: [{ '@type': 'City', name: 'Bhopal' }, { '@type': 'State', name: 'Madhya Pradesh' }] })),
      { '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };
  const h2 = 'font-display text-2xl font-semibold sm:text-3xl';
  const p = 'mt-4 leading-relaxed text-foreground-muted';
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1100px] px-5 pb-24 pt-36 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground-muted"><ol className="flex flex-wrap gap-2"><li><Link href="/">Home</Link></li><li aria-hidden="true">/</li><li aria-current="page">IT Company in Bhopal</li></ol></nav>
        <header className="max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">Bhopal, Madhya Pradesh</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tightest sm:text-6xl">IT &amp; Software Development Company in Bhopal</h1>
          <p className="mt-6 text-lg leading-relaxed text-foreground-muted">LazyXTech is an IT and software company in Bhopal that designs and develops fast websites, online stores, mobile apps and custom software for local businesses and companies across India. Clear pricing, full ownership of your code, SEO built in, and 6 months of free support after launch.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="inline-flex rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">Get a free quote</Link>
            <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl border border-border px-6 py-3 text-sm font-semibold">WhatsApp {COMPANY.phoneDisplay}</a>
          </div>
        </header>
        {genImage('bhopal-hero') && (
          <div className="mt-12 aspect-[21/9] overflow-hidden rounded-3xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={genImage('bhopal-hero')!} alt="Bhopal city and Upper Lake, home of LazyXTech" width={1280} height={800} className="h-full w-full object-cover" />
          </div>
        )}

        <div className="mt-16 max-w-4xl space-y-14">
          <section aria-labelledby="services">
            <h2 id="services" className={h2}>IT and software development services in Bhopal</h2>
            <p className={p}>One team for everything your business needs online. Pick a service to see details, process and pricing.</p>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {SERVICES.map((s) => (
                <li key={s.slug} className="rounded-2xl border border-border bg-surface p-5">
                  <Link href={`/services/${s.slug}`} className="font-semibold underline-offset-4 hover:underline">{s.title.split(' (')[0]} in Bhopal</Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="why">
            <h2 id="why" className={h2}>Why businesses choose LazyXTech</h2>
            <ul className="mt-5 list-disc space-y-3 pl-6 leading-relaxed text-foreground-muted">
              <li><strong className="text-foreground">Local team in Bhopal.</strong> Meet us, talk in Hindi or English, and work with people who know the local market.</li>
              <li><strong className="text-foreground">SEO from day one.</strong> Fast pages, proper titles, schema, sitemap and Google Search Console set up on every website.</li>
              <li><strong className="text-foreground">You own everything.</strong> Domain, hosting, code and analytics stay in your name.</li>
              <li><strong className="text-foreground">Written scope, honest price.</strong> No surprise charges in the middle of the project.</li>
              <li><strong className="text-foreground">6 months free support.</strong> Fixes and small changes after launch are included.</li>
            </ul>
          </section>

          <section aria-labelledby="industries">
            <h2 id="industries" className={h2}>Businesses we help in Bhopal</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {industries.map((x) => <li key={x} className="rounded-xl border border-border px-4 py-3 text-sm">{x}</li>)}
            </ul>
          </section>

          <section aria-labelledby="process">
            <h2 id="process" className={h2}>How we work</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {steps.map(([t, d], i) => (
                <li key={t} className="rounded-2xl border border-border bg-surface p-5">
                  <span className="text-xs font-semibold text-foreground-muted">Step {i + 1}</span>
                  <h3 className="mt-1 font-semibold">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="areas">
            <h2 id="areas" className={h2}>Serving Bhopal and nearby cities</h2>
            <p className={p}>We work with clients across Bhopal, including MP Nagar, Arera Colony, New Market, Kolar Road, Hoshangabad Road, Bairagarh and Ayodhya Bypass, and with businesses in Indore, Jabalpur, Gwalior, Ujjain and the rest of India.</p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-border">
              <iframe title="LazyXTech service area: Bhopal" src="https://www.google.com/maps?q=Bhopal,+Madhya+Pradesh&output=embed" className="h-72 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </section>

          <section aria-labelledby="compare">
            <h2 id="compare" className={h2}>How to compare IT companies in Bhopal</h2>
            <p className={p}>There are many IT companies in Bhopal. Before you sign with any of them, check these points. A good partner will answer all of them clearly.</p>
            <ul className="mt-5 list-disc space-y-3 pl-6 leading-relaxed text-foreground-muted">
              <li><strong className="text-foreground">Live work you can open.</strong> Ask for links to real websites and apps, not only screenshots.</li>
              <li><strong className="text-foreground">Written scope and fixed price.</strong> Pages, features, timeline and cost on paper before you pay.</li>
              <li><strong className="text-foreground">Ownership.</strong> Domain, hosting, source code and Google accounts should be in your name.</li>
              <li><strong className="text-foreground">Speed and SEO.</strong> Ask how they make pages load fast and show on Google and Google Maps.</li>
              <li><strong className="text-foreground">Support after launch.</strong> Ask how long free support lasts and what it covers. Ours is 6 months.</li>
              <li><strong className="text-foreground">Reviews.</strong> Read their Google reviews and ask to speak with a past client.</li>
            </ul>
          </section>

          <section aria-labelledby="contact-bhopal">
            <h2 id="contact-bhopal" className={h2}>Contact LazyXTech, Bhopal</h2>
            <dl className="mt-6 grid gap-4 rounded-2xl border border-border bg-surface p-6 text-sm sm:grid-cols-2">
              <div><dt className="font-semibold">Company</dt><dd className="mt-1 text-foreground-muted">{COMPANY.name}, IT and software company</dd></div>
              <div><dt className="font-semibold">Phone / WhatsApp</dt><dd className="mt-1"><a href={`tel:${COMPANY.phone}`} className="underline underline-offset-4">{COMPANY.phoneDisplay}</a></dd></div>
              <div><dt className="font-semibold">Email</dt><dd className="mt-1"><a href={`mailto:${COMPANY.email}`} className="underline underline-offset-4">{COMPANY.email}</a></dd></div>
              <div><dt className="font-semibold">Service area</dt><dd className="mt-1 text-foreground-muted">{COMPANY.city}, {COMPANY.region}, and clients across India and abroad</dd></div>
              <div><dt className="font-semibold">Hours</dt><dd className="mt-1 text-foreground-muted">{COMPANY.hours}</dd></div>
              <div><dt className="font-semibold">Google</dt><dd className="mt-1 flex flex-wrap gap-3">
                {COMPANY.googleBusinessProfile && <a href={COMPANY.googleBusinessProfile} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">View on Google Maps</a>}
                {COMPANY.googleReviewUrl && <a href={COMPANY.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Leave a review</a>}
              </dd></div>
            </dl>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className={h2}>Frequently asked questions</h2>
            <div className="mt-5 divide-y divide-border rounded-2xl border border-border bg-surface">
              {faqs.map(([q, a]) => <details key={q} className="p-5"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-sm leading-relaxed text-foreground-muted">{a}</p></details>)}
            </div>
          </section>
        </div>

        <section aria-labelledby="cta" className="mt-16 rounded-3xl border border-border bg-surface p-7 sm:p-10">
          <h2 id="cta" className="font-display text-2xl font-semibold">Looking for an IT company in Bhopal?</h2>
          <p className="mt-3 max-w-2xl text-foreground-muted">Call or WhatsApp {COMPANY.phoneDisplay}, or send your requirement. We reply within one working day with next steps. Read our <Link href="/blog/how-to-choose-software-company-in-bhopal" className="underline underline-offset-4">guide to choosing a software company in Bhopal</Link>.</p>
          <Link href="/contact" className="mt-6 inline-flex rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">Discuss your project</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
