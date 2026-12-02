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
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[1100px] px-5 pb-24 pt-36 md:px-8">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">LazyXTech Blog</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tightest sm:text-5xl">Guides for growing your business online</h1>
          <p className="mt-5 text-lg leading-relaxed text-foreground-muted">Simple, practical advice on websites, apps and SEO for businesses in Bhopal and across India. New article every week.</p>
        </header>
        {posts.length ? (
          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article key={post.slug} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-lg">
                <Link href={`/blog/${post.slug}`} className="block aspect-[16/9] overflow-hidden bg-foreground/[0.04]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.image} alt={post.imageAlt} loading="lazy" width={1200} height={675} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs text-foreground-muted">{formatDate(post.date)} · {post.readingMinutes} min read</p>
                  <h2 className="mt-3 font-display text-xl font-semibold leading-snug">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground-muted">{post.description}</p>
                  <Link href={`/blog/${post.slug}`} className="mt-auto pt-5 text-sm font-semibold">Read article <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-14 rounded-2xl border border-dashed border-border p-10 text-center text-foreground-muted">First article is coming soon.</p>
        )}
      </main>
      <Footer />
    </>
  );
}
