import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, MoveUpRight } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { ProjectCard } from '@/components/project-card';
import { PROJECTS } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';

const title = 'Our Work | Websites, Platforms & Software by LazyXTech';
const description = 'Explore live websites, education platforms, HR systems and hospitality software built by LazyXTech. Real projects, real products and practical digital experiences.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/work' },
  openGraph: { title, description, url: '/work', type: 'website', images: ['/og-image.png'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

export default function WorkPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Selected work by LazyXTech',
    itemListElement: PROJECTS.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: project.name,
        description: project.problem,
        url: project.url,
        creator: { '@id': `${SITE_URL}/#organization` },
      },
    })),
  };

  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main id="main-content" className="overflow-hidden">
        <section className="relative bg-[#1b1b19] pb-16 pt-36 text-white sm:pb-24 sm:pt-44">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-white/55"><span className="text-lime">//</span> Selected work · Built to be used</p>
            <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_0.55fr] lg:items-end">
              <h1 className="max-w-4xl font-display text-5xl font-medium leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[6.5rem]">
                Ideas made<br /><span className="text-lime">real.</span>
              </h1>
              <div className="max-w-md pb-2">
                <p className="text-base leading-relaxed text-white/65 sm:text-lg">A look at platforms, websites and software we have designed and built. Every project below links to a live product.</p>
                <div className="mt-6 flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-wide text-white/55">
                  <span className="rounded-full border border-white/15 px-3 py-2">{PROJECTS.length} live projects</span>
                  <span className="rounded-full border border-white/15 px-3 py-2">Web · Software · Platforms</span>
                </div>
              </div>
            </div>
            <div className="mt-12 flex items-center gap-3 border-t border-white/15 pt-5 font-mono text-[11px] uppercase tracking-wide text-white/45">
              <span>01</span><span className="h-px w-10 bg-lime" /><span>Selected projects</span>
              <span className="ml-auto">Scroll to explore ↓</span>
            </div>
          </div>
        </section>

        <section className="relative py-16 sm:py-24 md:py-28">
          <div className="mx-auto max-w-[1400px] px-5 md:px-8">
            <div className="mb-9 flex flex-col justify-between gap-3 sm:mb-12 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-foreground-muted">The portfolio</p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">Built for real-world use.</h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-foreground-muted">Explore each project, see what it solves and try the live experience.</p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-7">
              {PROJECTS.map((project, index) => (
                <div key={project.slug} className="min-w-0">
                  <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-foreground-muted">
                    <span>Project / {String(index + 1).padStart(2, '0')}</span>
                    <a href={project.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">Visit live <MoveUpRight size={12} /></a>
                  </div>
                  <ProjectCard p={project} eager={index < 2} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 md:px-8 md:pb-28">
          <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-7 rounded-2xl bg-[#1b1b19] p-7 text-white sm:p-10 lg:flex-row lg:items-center lg:p-14">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">// Your project could be next</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight sm:text-5xl">Have an idea worth building?</h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">Tell us what you are trying to achieve. We will help shape the right solution, timeline and budget.</p>
            </div>
            <Link href="/contact" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-lime px-6 py-4 font-mono text-xs font-semibold uppercase tracking-wide text-[#06231d] transition-colors hover:bg-white">Start a project <ArrowUpRight size={16} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
