import { ArrowUpRight, Instagram, Play } from 'lucide-react';

type InstagramPost = {
  id: string;
  caption: string;
  mediaType: string;
  mediaUrl: string;
  permalink: string;
  timestamp: string | null;
};

async function getInstagramPosts(): Promise<{ username: string; posts: InstagramPost[] }> {
  const base = new URL(process.env.LAZYXTECH_API_URL || process.env.BACKEND_PUBLIC_URL || 'https://lazyxtech-backend.onrender.com').origin;
  try {
    const response = await fetch(`${base}/api/public/instagram`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(9000),
    });
    if (!response.ok) return { username: 'lazytech1', posts: [] };
    const data = await response.json();
    return {
      username: typeof data.username === 'string' ? data.username : 'lazytech1',
      posts: Array.isArray(data.posts) ? data.posts.filter((post: InstagramPost) => post.mediaUrl && post.permalink) : [],
    };
  } catch {
    return { username: 'lazytech1', posts: [] };
  }
}

function formatDate(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function PostCard({ post, index }: { post: InstagramPost; index: number }) {
  return (
    <a key={post.id} href={post.permalink} target="_blank" rel="noopener noreferrer"
      aria-label={`Open Instagram post ${index + 1}: ${post.caption.slice(0, 100)}`}
      className="group relative isolate aspect-square min-w-0 overflow-hidden rounded-xl border border-border bg-surface sm:rounded-2xl">
      {/* Instagram CDN media URLs are dynamic; native img avoids remote-host build configuration. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={post.mediaUrl} alt={post.caption ? post.caption.slice(0, 160) : 'LazyXTech Instagram post'}
        loading="lazy" decoding="async" width="640" height="640"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/10 opacity-80 transition-opacity group-hover:opacity-100" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5 text-white sm:gap-3 sm:p-4">
        <div className="min-w-0">
          {post.timestamp && <time dateTime={post.timestamp} className="text-[10px] font-medium uppercase tracking-wider text-white/70 sm:text-xs">{formatDate(post.timestamp)}</time>}
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed sm:text-sm">{post.caption || 'See what we are building at LazyXTech.'}</p>
        </div>
        <span className="shrink-0 rounded-full border border-white/30 bg-black/20 p-1.5 backdrop-blur-sm sm:p-2">
          {post.mediaType === 'VIDEO' || post.mediaType === 'REELS' ? <Play size={14} fill="currentColor" aria-hidden="true" /> : <ArrowUpRight size={14} aria-hidden="true" />}
        </span>
      </div>
    </a>
  );
}

export async function InstagramShowcase() {
  const { username, posts } = await getInstagramPosts();
  const firstPosts = posts.slice(0, 4);
  const remainingPosts = posts.slice(4);

  return (
    <section id="instagram" aria-labelledby="instagram-title" className="relative overflow-hidden border-t border-border py-14 sm:py-20 md:py-28">
      <div className="pointer-events-none absolute -right-40 top-10 h-80 w-80 rounded-full bg-lime/10 blur-3xl" aria-hidden="true" />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">
              <Instagram size={14} aria-hidden="true" /> Follow our journey
            </span>
            <h2 id="instagram-title" className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
              A little more <span className="text-foreground-muted">from our world.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground-muted sm:text-base">
              Ideas, launches, behind-the-scenes and practical tech insights from the LazyXTech team.
            </p>
          </div>
          <a href={`https://www.instagram.com/${username}/`} target="_blank" rel="noopener noreferrer"
            className="group inline-flex w-fit items-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5">
            <Instagram size={16} aria-hidden="true" /> @{username}
            <ArrowUpRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {posts.length > 0 ? (
          <div className="mt-8 sm:mt-12">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {firstPosts.map((post, index) => <PostCard key={post.id} post={post} index={index} />)}
            </div>

            {remainingPosts.length > 0 && (
              <details className="group mt-6 sm:mt-8">
                <summary className="mx-auto flex w-fit cursor-pointer list-none items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground/40 hover:bg-surface/80 [&::-webkit-details-marker]:hidden">
                  View all posts
                  <span className="rounded-full bg-foreground/10 px-2 py-0.5 text-xs tabular-nums">{remainingPosts.length}</span>
                  <ArrowUpRight size={15} aria-hidden="true" className="transition-transform group-open:rotate-45" />
                </summary>
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {remainingPosts.map((post, index) => <PostCard key={post.id} post={post} index={index + 4} />)}
                </div>
              </details>
            )}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
            <Instagram size={28} className="mx-auto text-foreground-muted" aria-hidden="true" />
            <p className="mt-4 font-medium">Our latest Instagram updates are on the way.</p>
            <p className="mt-1 text-sm text-foreground-muted">Visit our profile to see the latest from LazyXTech.</p>
            <a href={`https://www.instagram.com/${username}/`} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">
              Visit Instagram <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
