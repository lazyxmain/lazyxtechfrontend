'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Instagram, Pause, Play } from 'lucide-react';

type InstagramPost = {
  id: string;
  caption?: string;
  mediaType?: string;
  mediaUrl?: string;
  permalink?: string;
  timestamp?: string | null;
  children?: { id: string; mediaType?: string; mediaUrl: string }[];
};

type Feed = {
  configured: boolean;
  username: string;
  posts: InstagramPost[];
};

const PROFILE = 'https://www.instagram.com/lazyxtech1/';

function postImage(post: InstagramPost) {
  return post.mediaUrl || post.children?.[0]?.mediaUrl || '';
}

function shortCaption(caption = '') {
  const clean = caption.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
  return clean.length > 105 ? `${clean.slice(0, 102)}…` : clean || 'See what we are building at LazyXTech.';
}

export function InstagramShowcase() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/instagram', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Feed | null) => {
        if (data && Array.isArray(data.posts)) {
          setFeed({ ...data, posts: data.posts.filter((post) => postImage(post)) });
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const posts = useMemo(() => feed?.posts || [], [feed]);
  if (!posts.length) return null;

  // Duplicate the feed once so the track loops seamlessly without a blank gap.
  const loopPosts = [...posts, ...posts];

  return (
    <section
      aria-labelledby="instagram-title"
      className="relative overflow-hidden bg-[#1b1b19] py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/55 sm:text-xs">
              <span className="text-lime">{'//'}</span> Life at LazyXTech
            </p>
            <h2
              id="instagram-title"
              className="mt-4 max-w-3xl font-display text-[2.25rem] font-medium leading-[1.02] tracking-[-0.045em] sm:text-5xl lg:text-[3.6rem]"
            >
              A little more <span className="text-lime">behind</span> the build.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55 sm:text-base">
              Ideas, launches and everyday moments from our team. Follow along on Instagram.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? 'Play Instagram carousel' : 'Pause Instagram carousel'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-lime hover:text-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime"
            >
              {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} />}
            </button>
            <a
              href={PROFILE}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-[5px] bg-lime px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#06231d] transition-colors hover:bg-white"
            >
              <Instagram size={15} />
              @{feed?.username || 'lazyxtech1'}
              <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="instagram-marquee mt-9 sm:mt-12" data-paused={paused}>
        <div className="instagram-track">
          {loopPosts.map((post, index) => (
            <a
              key={`${post.id}-${index}`}
              href={post.permalink || PROFILE}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open Instagram post: ${shortCaption(post.caption)}`}
              className="instagram-card group"
              tabIndex={index >= posts.length ? -1 : 0}
            >
              <div className="instagram-card-media">
                <img
                  src={postImage(post)}
                  alt={shortCaption(post.caption)}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <div className="instagram-card-overlay">
                  <span className="line-clamp-3 text-sm leading-relaxed text-white">
                    {shortCaption(post.caption)}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-lime">
                    View post <ArrowUpRight size={12} />
                  </span>
                </div>
                <span className="instagram-card-icon" aria-hidden="true">
                  <Instagram size={15} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-7 flex max-w-[1400px] items-center justify-between px-5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35 md:px-8">
        <span>{posts.length} posts · live from Instagram</span>
        <span className="hidden sm:inline">Scroll to explore <span className="text-lime">→</span></span>
      </div>

      <style jsx>{`
        .instagram-marquee {
          overflow: hidden;
          width: 100%;
          -webkit-mask-image: linear-gradient(to right, transparent, #000 4%, #000 96%, transparent);
          mask-image: linear-gradient(to right, transparent, #000 4%, #000 96%, transparent);
        }
        .instagram-track {
          display: flex;
          width: max-content;
          gap: 14px;
          animation: instagram-left 58s linear infinite;
          will-change: transform;
        }
        .instagram-marquee[data-paused='true']:hover .instagram-track,
        .instagram-marquee[data-paused='true'] .instagram-track,
        .instagram-marquee:focus-within .instagram-track {
          animation-play-state: paused;
        }
        .instagram-marquee:hover .instagram-track {
          animation-play-state: paused;
        }
        .instagram-card {
          display: block;
          flex: 0 0 clamp(210px, 23vw, 286px);
          width: clamp(210px, 23vw, 286px);
          text-decoration: none;
        }
        .instagram-card-media {
          position: relative;
          height: clamp(175px, 18vw, 225px);
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 7px;
          background: #282825;
        }
        .instagram-card-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .65s cubic-bezier(.2,.8,.2,1);
        }
        .instagram-card:hover img,
        .instagram-card:focus-visible img {
          transform: scale(1.055);
        }
        .instagram-card-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 16px;
          background: linear-gradient(180deg, transparent 12%, rgba(0,0,0,.78) 100%);
          opacity: 0;
          transition: opacity .25s ease;
        }
        .instagram-card:hover .instagram-card-overlay,
        .instagram-card:focus-visible .instagram-card-overlay {
          opacity: 1;
        }
        .instagram-card-icon {
          position: absolute;
          top: 10px;
          right: 10px;
          display: grid;
          width: 30px;
          height: 30px;
          place-items: center;
          border: 1px solid rgba(255,255,255,.28);
          border-radius: 50%;
          background: rgba(15,15,15,.38);
          color: white;
          backdrop-filter: blur(8px);
        }
        @keyframes instagram-left {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @media (max-width: 640px) {
          .instagram-track { gap: 10px; animation-duration: 46s; }
          .instagram-card { flex-basis: 220px; width: 220px; }
          .instagram-card-media { height: 176px; }
          .instagram-card-overlay { padding: 12px; opacity: 1; }
          .instagram-card-overlay > span:first-child { font-size: 12px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .instagram-track { animation: none; }
          .instagram-marquee { overflow-x: auto; mask-image: none; }
        }
      `}</style>
    </section>
  );
}
