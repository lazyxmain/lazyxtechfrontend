'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('LazyXTech route error:', error);
  }, [error]);

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-bg px-5 py-20">
      <section className="w-full max-w-xl rounded-3xl border border-border bg-surface p-7 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
          <AlertTriangle size={27} />
        </div>
        <p className="mt-7 font-mono text-xs uppercase tracking-[0.18em] text-foreground-muted">Something went wrong</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">We hit an unexpected error.</h1>
        <p className="mt-4 text-sm leading-relaxed text-foreground-muted">Your request could not be completed this time. You can safely try again or return to the homepage.</p>
        {error.digest ? <p className="mt-4 font-mono text-[11px] text-foreground-muted">Reference: {error.digest}</p> : null}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={() => reset()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:opacity-85"><RefreshCw size={15} /> Try again</button>
          <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold transition hover:border-lime"><Home size={15} /> Go home</Link>
        </div>
      </section>
    </main>
  );
}
