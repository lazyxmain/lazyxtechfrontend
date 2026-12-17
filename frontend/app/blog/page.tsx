import { BlogMore } from '@/components/seo-copy';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { getAllPosts, formatDate } from '@/lib/blog';
import { SITE_URL } from '@/lib/site';

const title = 'Web Development & SEO Blog | LazyXTech Bhopal';
const description =
  'Practical guides on websites, apps, Shopify, WordPress and local SEO for businesses in Bhopal and across India, from the LazyXTech team.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/blog' },
  openGraph: { title, description, url: '/blog', type: 'website', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'LazyXTech blog' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

export default function BlogIndex() {
  const posts = getAllPosts();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE_URL}/blog#blog`,
    name: 'LazyXTech Blog',
    url: `${SITE_URL}/blog`,
    publisher: { '@id': `${SITE_URL}/#organization` },
    blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.date })),
  };
  const [featured, ...rest] = posts;
  const topics = Array.from(new Set(posts.flatMap((p) => p.keywords.slice(0, 2)))).slice(0, 8);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#cef0e9] via-[#e6f5f2] to-background pb-20 pt-36 sm:pb-24">
          <div aria-hidden="true" className="absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(rgba(26,42,39,.08) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div aria-hidden="true" className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-lime/25 blur-3xl" />
          <div className="relative mx-auto max-w-[1200px] px-5 md:px-8">
            <p className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-white/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-foreground/70">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" /> LazyXTech Blog
            </p>
            <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.05] sm:text-6xl">
              Grow your business online, <span className="bg-[linear-gradient(transparent_64%,#04CFA5_64%,#04CFA5_92%,transparent_92%)]">one guide at a time.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground-muted">
              Practical advice on websites, apps, e-commerce and local SEO for businesses in Bhopal and across India. A new article every Monday.
            </p>
            {topics.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {topics.map((t) => <li key={t} className="rounded-full border border-foreground/[0.15] bg-white/60 px-3 py-1.5 text-xs text-foreground/70">{t}</li>)}
              </ul>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-[1200px] px-5 pb-24 md:px-8">
          {featured ? (
            <>
              {/* Featured */}
              <article className="group relative -mt-12 grid overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)] md:grid-cols-[1.25fr_1fr] md:items-center">
                <Link href={`/blog/${featured.slug}`} className="block aspect-[16/9] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={featured.image} alt={featured.imageAlt} width={1200} height={675} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                </Link>
                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <span className="w-fit rounded-full bg-lime px-3 py-1 text-xs font-semibold text-lime-fg">Latest article</span>
                  <h2 className="mt-5 font-display text-2xl font-semibold leading-tight sm:text-3xl">
                    <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
                  </h2>
                  <p className="mt-4 leading-relaxed text-foreground-muted">{featured.description}</p>
                  <p className="mt-6 text-sm text-foreground-muted">{formatDate(featured.date)} · {featured.readingMinutes} min read</p>
                  <Link href={`/blog/${featured.slug}`} className="mt-7 inline-flex w-fit items-center gap-2 rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-lime hover:text-lime-fg">
                    Read article <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>

              {rest.length > 0 && (
                <>
                  <h2 className="mt-20 font-display text-2xl font-semibold">More articles</h2>
                  <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((post) => (
                      <article key={post.slug} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_-30px_rgba(0,0,0,0.4)]">
                        <Link href={`/blog/${post.slug}`} className="block aspect-[16/9] overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={post.image} alt={post.imageAlt} loading="lazy" width={1200} height={675} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                        </Link>
                        <div className="flex flex-1 flex-col p-6">
                          {post.keywords[0] && <span className="w-fit rounded-full bg-lime/[0.15] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground/70">{post.keywords[0]}</span>}
                          <h3 className="mt-3 font-display text-xl font-semibold leading-snug"><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground-muted">{post.description}</p>
                          <p className="mt-auto pt-5 text-xs text-foreground-muted">{formatDate(post.date)} · {post.readingMinutes} min read</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <p className="mt-14 rounded-2xl border border-dashed border-border p-10 text-center text-foreground-muted">First article is coming soon.</p>
          )}

          {/* CTA */}
          <section className="mt-20 grid items-center gap-6 rounded-3xl bg-[#0f211e] p-8 text-white sm:p-12 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">Want these results for your business?</h2>
              <p className="mt-3 text-white/70">Websites, apps and local SEO from a team in Bhopal. Free consultation, clear written quote.</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/contact" className="rounded-xl bg-lime px-6 py-3 text-sm font-semibold text-lime-fg">Get a free quote</Link>
              <Link href="/projects" className="rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold">See our work</Link>
            </div>
          </section>
        </div>
        <BlogMore />
      </main>
      <Footer />
    </>
  );
}
