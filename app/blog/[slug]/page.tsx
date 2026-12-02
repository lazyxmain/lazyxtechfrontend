import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { Markdown } from '@/components/markdown';
import { getAllPosts, getPost, formatDate } from '@/lib/blog';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPost(params.slug);
  if (!post) return { title: 'Article not found' };
  const url = `/blog/${post.slug}`;
  return {
    title: { absolute: `${post.title} | ${SITE_NAME}` },
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: { title: post.title, description: post.description, url, type: 'article', publishedTime: post.date, siteName: SITE_NAME, images: [{ url: post.image, alt: post.imageAlt }] },
    twitter: { card: 'summary_large_image', title: post.title, description: post.description, images: [post.image] },
  };
}

export default function BlogArticle({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();
  const related = getAllPosts().filter((p) => p.slug !== post.slug).slice(0, 3);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        image: post.image.startsWith('http') ? post.image : `${SITE_URL}${post.image}`,
        datePublished: post.date,
        dateModified: post.date,
        keywords: post.keywords.join(', '),
        author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: url,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main-content" className="mx-auto max-w-[820px] px-5 pb-24 pt-36 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-foreground-muted">
          <ol className="flex flex-wrap gap-2"><li><Link href="/">Home</Link></li><li aria-hidden="true">/</li><li><Link href="/blog">Blog</Link></li></ol>
        </nav>
        <article>
          <header>
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tightest sm:text-5xl">{post.title}</h1>
            {post.description && <p className="mt-5 text-lg leading-relaxed text-foreground-muted">{post.description}</p>}
            <p className="mt-6 text-sm text-foreground-muted">By LazyXTech Team, Bhopal · {formatDate(post.date)} · {post.readingMinutes} min read</p>
          </header>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image} alt={post.imageAlt} width={1200} height={675} className="mt-10 w-full rounded-2xl border border-border object-cover" />
          <div className="mt-6">
            <Markdown source={post.content} />
          </div>
        </article>
        <section className="mt-16 rounded-3xl border border-border bg-surface p-7 sm:p-10">
          <h2 className="font-display text-2xl font-semibold">Need a website, app or better Google ranking?</h2>
          <p className="mt-3 text-foreground-muted">LazyXTech is a software and web development company in Bhopal. Tell us what you need and get a free quote.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/contact" className="inline-flex rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">Get a free quote</Link>
            <Link href="/software-company-bhopal" className="inline-flex rounded-xl border border-border px-6 py-3 text-sm font-semibold">Why LazyXTech</Link>
          </div>
        </section>
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-xl font-semibold">More articles</h2>
            <ul className="mt-5 space-y-3">
              {related.map((r) => (
                <li key={r.slug}><Link href={`/blog/${r.slug}`} className="underline underline-offset-4">{r.title}</Link></li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
