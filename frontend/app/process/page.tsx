import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { Process } from '@/components/sections/process';

export const metadata: Metadata = {
  title: { absolute: 'Our Process | How LazyXTech Builds Your Project' },
  description: 'See how LazyXTech takes projects from first conversation and proposal through design, development, testing, launch and six months of support.',
  alternates: { canonical: '/process' },
  openGraph: { title: 'Our Process | How LazyXTech Builds Your Project', description: 'A clear, collaborative process from first conversation to launch and ongoing support.', url: '/process', type: 'website', images: ['/og-image.png'] },
  twitter: { card: 'summary_large_image', title: 'Our Process | LazyXTech', description: 'A clear, collaborative process from first conversation to launch and ongoing support.', images: ['/og-image.png'] },
};

const promises = [
  'A clear scope, timeline and quote before development begins.',
  'Preview links and regular feedback while we build.',
  'Testing across real devices before launch.',
  'Six months of post-launch support included.',
];

export default function ProcessPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="overflow-hidden">
        <section className="relative bg-[#1b1b19] pb-14 pt-36 text-white sm:pb-20 sm:pt-44">
          <div aria-hidden="true" className="absolute -right-20 top-24 h-72 w-72 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-white/55"><span className="text-lime">//</span> The way we work</p>
            <h1 className="mt-6 max-w-5xl font-display text-5xl font-medium leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[6.5rem]">Clear steps.<br /><span className="text-lime">No surprises.</span></h1>
            <div className="mt-8 flex flex-col justify-between gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-end">
              <p className="max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">Good work comes from good communication. Here is what happens after you get in touch with LazyXTech.</p>
              <span className="font-mono text-[11px] uppercase tracking-wide text-white/45">01 — 05 / Project journey</span>
            </div>
          </div>
        </section>

        <Process />

        <section className="bg-[#f0ece5] py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1400px] gap-10 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-foreground-muted">// What you can expect</p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight sm:text-5xl">A straightforward partnership.</h2>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {promises.map((promise) => <li key={promise} className="flex gap-3 border-t border-foreground/15 py-4 text-sm leading-relaxed text-foreground/75 sm:text-base"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime text-[#06231d]"><Check size={14} /></span>{promise}</li>)}
            </ul>
          </div>
        </section>

        <section className="px-5 py-16 md:px-8 md:py-24">
          <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-6 rounded-2xl bg-[#1b1b19] p-7 text-white sm:p-10 lg:flex-row lg:items-center lg:p-12">
            <div><p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">// Ready when you are</p><h2 className="mt-3 font-display text-3xl font-medium sm:text-4xl">Let&apos;s make a plan.</h2><p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">Share your idea and we will come back with practical next steps.</p></div>
            <Link href="/contact" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-lime px-6 py-4 font-mono text-xs font-semibold uppercase tracking-wide text-[#06231d] hover:bg-white">Talk to our team <ArrowUpRight size={16} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
