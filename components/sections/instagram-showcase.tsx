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

function PostCard({ post, index, duplicate = false }: { post: InstagramPost; index: number; duplicate?: boolean }) {
  return (
    <a href={post.permalink} target="_blank" rel="noopener noreferrer"
      tabIndex={duplicate ? -1 : undefined}
      aria-label={`Open Instagram post ${index + 1}: ${post.caption.slice(0, 100)}`}
      className="instagram-marquee-card group relative isolate aspect-square w-[68vw] max-w-[280px] shrink-0 overflow-hidden rounded-xl border border-border bg-surface sm:w-[260px] sm:rounded-2xl lg:w-[280px]">
      {/* Instagram CDN media URLs are dynamic; native img avoids remote-host build configuration. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={post.mediaUrl} alt={post.caption ? post.caption.slice(0, 160) : 'LazyXTech Instagram post'}
        loading="lazy" decoding="async" width="640" height="640"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-black/10 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5 text-white sm:gap-3 sm:p-4">
        <div className="min-w-0">
          {post.timestamp && <time dateTime={post.timestamp} className="text-[10px] font-medium uppercase tracking-wider text-white/70 sm:text-xs">{formatDate(post.timestamp)}</time>}
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed sm:text-sm">{post.caption || 'See what we are building at LazyXTech.'}</p>
        </div>
        <span className="shrink-0 rounded-full border border-white/30 bg-black/20 p-1.5 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 sm:p-2">
          {post.mediaType === 'VIDEO' || post.mediaType === 'REELS' ? <Play size={14} fill="currentColor" aria-hidden="true" /> : <ArrowUpRight size={14} aria-hidden="true" />}
        </span>
      </div>
    </a>
  );
}

export async function InstagramShowcase() {
  const { username, posts } = await getInstagramPosts();

  return (
    <section id="instagram" aria-labelledby="instagram-title" className="relative overflow-hidden border-t border-border py-14 sm:py-20 md:py-28">
      <style>{`
        @keyframes lazyx-instagram-marquee {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
        .instagram-marquee-track {
          animation: lazyx-instagram-marquee 48s linear infinite;
          will-change: transform;
        }
        .instagram-marquee:hover .instagram-marquee-track,
        .instagram-marquee:focus-within .instagram-marquee-track {
          animation-play-state: paused;
        }
        @media (max-width: 640px) {
          .instagram-marquee-track { animation-duration: 38s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .instagram-marquee-viewport { overflow-x: auto; }
          .instagram-marquee-track { animation: none; transform: none; }
          .instagram-marquee-copy { display: none; }
        }
      `}</style>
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
            <Instagram size={16} aria-hidden="true" /> @${username}
            <ArrowUpRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {posts.length > 0 ? (
          <div className="instagram-marquee mt-8 overflow-hidden sm:mt-12">
            <div className="instagram-marquee-viewport relative overflow-hidden py-2"
              style={{ maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)' }}>
              <div className="instagram-marquee-track flex w-max gap-3 pr-3 sm:gap-4 sm:pr-4">
                <div className="flex shrink-0 gap-3 sm:gap-4">
                  {posts.map((post, index) => <PostCard key={post.id} post={post} index={index} />)}
                </div>
                <div className="instagram-marquee-copy flex shrink-0 gap-3 sm:gap-4" aria-hidden="true">
                  {posts.map((post, index) => <PostCard key={`copy-${post.id}`} post={post} index={index} duplicate />)}
                </div>
              </div>
            </div>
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
