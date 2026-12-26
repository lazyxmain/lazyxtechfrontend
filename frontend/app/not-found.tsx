import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#10110f] px-5 py-20 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lime/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl" />
      <section className="relative w-full max-w-2xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-lime">
          <Compass size={30} strokeWidth={1.5} />
        </div>
        <p className="mt-8 font-mono text-xs uppercase tracking-[0.22em] text-lime">Error 404 · Page not found</p>
        <h1 className="mt-5 font-display text-6xl font-semibold tracking-[-0.06em] sm:text-8xl">Lost your way?</h1>
        <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
          This page may have moved, been renamed, or is no longer available. Let&apos;s get you back to something useful.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime px-6 py-3.5 text-sm font-semibold text-[#10221b] transition hover:bg-white">
            <ArrowLeft size={16} /> Back to homepage
          </Link>
          <Link href="/contact" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-lime/60 hover:text-lime">
            Contact LazyXTech <ArrowUpRight size={16} />
          </Link>
        </div>
        <p className="mt-12 font-mono text-[10px] uppercase tracking-[0.18em] text-white/30">LazyXTech · Build what&apos;s next</p>
      </section>
    </main>
  );
}
