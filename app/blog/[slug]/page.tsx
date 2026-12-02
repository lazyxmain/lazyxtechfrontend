import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { Markdown, headings } from '@/components/markdown';
import { ReadingProgress } from '@/components/blog/reading-progress';
import { Share } from '@/components/blog/share';
import { COMPANY } from '@/lib/site';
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
    title: { absolute: post.title.length > 52 ? post.title : `${post.title} | ${SITE_NAME}` },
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
  const toc = headings(post.content);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReadingProgress />
      <Navbar />
      <main id="main-content">
        {/* Header */}
        <header className="relative overflow-hidden bg-gradient-to-b from-[#cef0e9] via-[#e6f5f2] to-background pb-40 pt-36">
          <div aria-hidden="true" className="absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(rgba(26,42,39,.08) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div aria-hidden="true" className="absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-lime/20 blur-3xl" />
          <div className="relative mx-auto max-w-[900px] px-5 text-center md:px-8">
            <nav aria-label="Breadcrumb" className="text-sm text-foreground-muted">
              <ol className="flex flex-wrap justify-center gap-2"><li><Link href="/" className="hover:text-foreground">Home</Link></li><li aria-hidden="true">/</li><li><Link href="/blog" className="hover:text-foreground">Blog</Link></li></ol>
            </nav>
            {post.keywords[0] && <p className="mt-6 inline-flex rounded-full border border-foreground/10 bg-white/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-foreground/70">{post.keywords[0]}</p>}
            <h1 className="mt-5 font-display text-3xl font-semibold leading-[1.1] sm:text-5xl">{post.title}</h1>
            {post.description && <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-foreground-muted">{post.description}</p>}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-foreground-muted">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime font-display text-xs font-bold text-lime-fg">LX</span>
              <span className="font-medium text-foreground">LazyXTech Team</span>
              <span aria-hidden="true">·</span><span>{formatDate(post.date)}</span>
              <span aria-hidden="true">·</span><span>{post.readingMinutes} min read</span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1200px] px-5 md:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.image} alt={post.imageAlt} width={1200} height={675} className="relative -mt-28 w-full rounded-3xl border border-border object-cover shadow-[0_40px_90px_-40px_rgba(0,0,0,0.5)] lg:mx-auto lg:max-w-[980px]" />

          <div className="mt-14 grid gap-12 pb-24 lg:grid-cols-[minmax(0,1fr)_300px]">
            <article className="min-w-0 lg:pl-10">
              <Markdown source={post.content} />
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
                <span className="text-sm font-semibold">Share this article</span>
                <Share url={url} title={post.title} />
              </div>
            </article>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              {toc.length > 0 && (
                <nav aria-label="Table of contents" className="rounded-2xl border border-border bg-surface p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">In this article</p>
                  <ol className="mt-4 space-y-2.5 text-sm">
                    {toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="text-foreground/75 transition-colors hover:text-foreground">{h.text}</a></li>)}
                  </ol>
                </nav>
              )}
              <div className="rounded-2xl bg-[#0f211e] p-6 text-white">
                <p className="font-display text-lg font-semibold">Need help with this?</p>
                <p className="mt-2 text-sm leading-relaxed text-white/70">Talk to a software company in Bhopal. Free consultation, written quote.</p>
                <Link href="/contact" className="mt-5 flex justify-center rounded-xl bg-lime px-5 py-3 text-sm font-semibold text-lime-fg">Get a free quote</Link>
                <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-2 flex justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold">WhatsApp us</a>
              </div>
            </aside>
          </div>

          {related.length > 0 && (
            <section className="border-t border-border py-16">
              <h2 className="font-display text-2xl font-semibold">Keep reading</h2>
              <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <article key={r.slug} className="group overflow-hidden rounded-2xl border border-border bg-surface">
                    <Link href={`/blog/${r.slug}`} className="block aspect-[16/9] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.image} alt={r.imageAlt} loading="lazy" width={1200} height={675} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                    </Link>
                    <div className="p-5"><h3 className="font-display text-lg font-semibold leading-snug"><Link href={`/blog/${r.slug}`}>{r.title}</Link></h3><p className="mt-2 text-xs text-foreground-muted">{formatDate(r.date)} · {r.readingMinutes} min read</p></div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="mb-24 grid items-center gap-6 rounded-3xl border border-border bg-surface p-8 sm:p-12 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-2xl font-semibold">Planning a website, app or online store?</h2>
              <p className="mt-3 text-foreground-muted">LazyXTech builds fast, SEO-ready websites and apps for businesses in Bhopal and across India.</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/contact" className="rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-background">Get a free quote</Link>
              <Link href="/software-company-bhopal" className="rounded-xl border border-border px-6 py-3 text-sm font-semibold">Why LazyXTech</Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
