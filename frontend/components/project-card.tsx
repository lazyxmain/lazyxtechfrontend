import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { type Project, projectHost } from '@/lib/projects';

export function ProjectCard({ p, eager = false }: { p: Project; eager?: boolean }) {
  const host = projectHost(p.url);
  // Capture the real homepage of each live project. Next Image serves responsive,
  // cached AVIF/WebP variants to browsers that support them.
  const preview = `https://image.thum.io/get/width/1200/crop/750/noanimate/${p.url}`;

  return (
    <a
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit the live ${p.name} website`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_1px_0_rgba(0,0,0,0.02)] transition-all duration-500 hover:-translate-y-1.5 hover:border-lime/60 hover:shadow-[0_40px_80px_-40px_rgba(4,207,165,0.35)]"
    >
      <div className="border-b border-border bg-gradient-to-br from-lime/10 via-bg to-sky-100/60 p-3 pb-0 sm:p-4 sm:pb-0">
        <div className="overflow-hidden rounded-t-xl border border-b-0 border-border bg-surface shadow-[0_20px_40px_-25px_rgba(0,0,0,0.35)]">
          <div className="flex items-center gap-1.5 border-b border-border px-4 py-2.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
            <span className="ml-3 truncate rounded-md bg-surface px-3 py-0.5 text-[11px] text-foreground-muted">{host}</span>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden bg-foreground/[0.04]">
            <Image
              src={preview}
              alt={`${p.name} homepage screenshot showing its ${p.type.toLowerCase()} interface and key website content`}
              title={`${p.name} — live website by LazyXTech`}
              width={1200}
              height={750}
              sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 640px"
              quality={65}
              priority={eager}
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager ? 'high' : 'auto'}
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.025]"
            />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground-muted">{p.type}</span>
        <h3 className="mt-3 font-display text-xl font-semibold tracking-tight sm:text-2xl">{p.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-foreground-muted">{p.problem}</p>
        <ul className="mt-5 space-y-2 text-sm">
          {p.features.map((f) => <li key={f} className="flex gap-2"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />{f}</li>)}
        </ul>
        <ul className="mt-5 flex flex-wrap gap-2">
          {p.tech.map((t) => <li key={t} className="rounded-full border border-border px-2.5 py-1 text-[11px] text-foreground-muted">{t}</li>)}
        </ul>
        <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold">
          Visit live site <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}
