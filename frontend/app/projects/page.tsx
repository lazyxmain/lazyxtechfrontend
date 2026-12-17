import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { ProjectCard } from '@/components/project-card';
import { Testimonials } from '@/components/sections/testimonials';
import { PROJECTS } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';

const title = 'Our Projects: Live Websites and Software We Built | LazyXTech';
const description =
  'Live projects by LazyXTech: an education platform, an HR system, hotel management software and business websites. Open any of them and see the work for yourself.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/projects' },
  openGraph: { title, description, url: '/projects', type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'LazyXTech projects' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

export default function ProjectsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'LazyXTech projects',
    itemListElement: PROJECTS.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'CreativeWork', name: p.name, description: p.problem, url: p.url, creator: { '@id': `${SITE_URL}/#organization` } },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content">
        <div className="mx-auto max-w-[1400px] px-5 pb-8 pt-36 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground-muted"><ol className="flex flex-wrap gap-2"><li><Link href="/">Home</Link></li><li aria-hidden="true">/</li><li aria-current="page">Projects</li></ol></nav>
          <header className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">Our work</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-6xl">Projects</h1>
            <p className="mt-6 text-lg leading-relaxed text-foreground-muted">Here is some of what we have built. Every project below is live, so you do not have to take our word for it. Open it, click around, and if you like what you see, let&apos;s talk.</p>
          </header>
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROJECTS.map((p, i) => <ProjectCard key={p.slug} p={p} eager={i < 2} />)}
          </div>
        </div>
        <Testimonials />
        <div className="mx-auto max-w-[1400px] px-5 pb-24 md:px-8">
          <div className="rounded-3xl bg-foreground p-8 text-background sm:p-12">
            <h2 className="font-display text-2xl font-semibold sm:text-4xl">Got something similar in mind?</h2>
            <p className="mt-4 max-w-2xl text-background/70">Tell us what you need in a couple of lines. We will get back within a day with honest thoughts on time and cost.</p>
            <Link href="/contact" className="mt-8 inline-block rounded-xl bg-lime px-6 py-3 font-semibold text-lime-fg">Start a conversation</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
