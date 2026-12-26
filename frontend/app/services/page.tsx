import { ServicesMore } from '@/components/seo-copy';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { SERVICES } from '@/lib/services';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Web Development Company in India | LazyXTech' },
  description: 'LazyXTech is a web development company serving businesses across India. Explore custom Next.js and React websites, WordPress development, Shopify stores, mobile apps and technical SEO.' ,
  alternates: { canonical: '/services' },
  openGraph: { title: 'Web Development Company in India | LazyXTech', description: 'Custom Next.js and React websites, WordPress development, Shopify stores, mobile apps and SEO for businesses across India.', url: '/services', type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'LazyXTech web development services in India' }] },
  twitter: { card: 'summary_large_image', title: 'Web Development Company in India | LazyXTech', description: 'Custom Next.js and React websites, WordPress development, Shopify stores, mobile apps and SEO for businesses across India.', images: ['/og-image.png'] },
};
export default function ServicesPage() {
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: 'Web Development Services in India', url: `${SITE_URL}/services`,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    mainEntity: { '@type': 'ItemList', itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/services/${s.slug}`, name: s.title })) },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <Navbar />
    <main id="main-content" className="mx-auto min-h-screen max-w-[1200px] px-5 pb-24 pt-36 md:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground-muted"><ol className="flex gap-2"><li><Link href="/">Home</Link></li><li aria-hidden="true">/</li><li aria-current="page">Services</li></ol></nav>
      <header className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">What we build</p><h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tightest sm:text-6xl">Web Development Company Serving Businesses Across India</h1><p className="mt-6 text-lg leading-relaxed text-foreground-muted">LazyXTech helps startups and growing businesses plan, build and improve digital products. From custom websites and online stores to mobile apps and technical SEO, choose the service that fits your next step.</p></header>
      <section aria-labelledby="service-list-title" className="mt-14"><h2 id="service-list-title" className="sr-only">Our development and SEO services</h2><ul className="grid gap-4 sm:grid-cols-2">{SERVICES.map(s => <li key={s.slug}><Link href={`/services/${s.slug}`} title={`${s.title} services in India`} className="block h-full rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-foreground/40 sm:p-8"><h2 className="font-display text-xl font-semibold">{s.title}</h2><p className="mt-3 text-sm leading-relaxed text-foreground-muted">{s.short}</p><span className="mt-5 inline-flex text-sm font-semibold">Explore {s.title} <span aria-hidden="true" className="ml-2">↗</span></span></Link></li>)}</ul></section>
      <section aria-labelledby="service-fit-title" className="mt-16 rounded-3xl border border-border bg-surface p-6 sm:p-9">
        <h2 id="service-fit-title" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Choose a service by the result you need</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-foreground-muted">If you need a stronger first impression and more enquiries, start with a custom business website. If your team publishes content regularly, WordPress may be easier to manage. If you sell products, Shopify gives you a focused commerce platform. If people cannot find your existing website, begin with an SEO audit before investing in a redesign.</p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
          <li><Link className="underline underline-offset-4" href="/services/custom-website-development">Plan a custom website</Link></li>
          <li><Link className="underline underline-offset-4" href="/services/wordpress-development">Build on WordPress</Link></li>
          <li><Link className="underline underline-offset-4" href="/services/shopify-development">Launch a Shopify store</Link></li>
          <li><Link className="underline underline-offset-4" href="/services/seo-optimization">Improve search visibility</Link></li>
          <li><Link className="underline underline-offset-4" href="/contact">Talk through your project</Link></li>
        </ul>
      </section>
      <section aria-labelledby="approach-title" className="mt-16 max-w-3xl"><h2 id="approach-title" className="font-display text-2xl font-semibold">A practical, transparent development process</h2><p className="mt-4 leading-relaxed text-foreground-muted">We start by understanding your goals, audience, required features and budget. Then we recommend a suitable platform and scope, design and develop the solution, test it across devices, and support you after launch. Every development project includes six months of post-launch support.</p><p className="mt-4 leading-relaxed text-foreground-muted">Based in Bhopal, Madhya Pradesh, LazyXTech works with businesses across India. Read our <Link className="underline underline-offset-4" href="/web-development-services-india">guide to choosing web development services in India</Link> or <Link className="underline underline-offset-4" href="/#contact">tell us about your project</Link>.</p></section>
      <ServicesMore />
    </main><Footer />
  </>;
}