import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { FAQS } from '@/lib/site';
import { Plus } from 'lucide-react';

export const metadata: Metadata = {
  title: { absolute: 'Frequently Asked Questions | LazyXTech' },
  description: 'Find answers about LazyXTech website development, mobile apps, technologies, project timelines, pricing enquiries and post-launch support.',
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'Frequently Asked Questions | LazyXTech',
    description: 'Answers to common questions about LazyXTech websites, apps, software development and support.',
    url: '/faq',
    type: 'website',
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Frequently Asked Questions | LazyXTech',
    description: 'Answers to common questions about LazyXTech websites, apps, software development and support.',
    images: ['/og-image.png'],
  },
};

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function FAQPage() {
  return (
    <>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <main id="main-content" className="relative min-h-screen overflow-hidden bg-[#1b1b19] pb-20 pt-32 text-white sm:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full bg-lime/10 blur-3xl" />
        <div className="relative mx-auto max-w-[1100px] px-5 md:px-8">
          <div className="mb-12 max-w-2xl sm:mb-16">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55"><span className="h-1.5 w-1.5 rounded-full bg-lime" /> Help / Answers</span>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/55">
              <span className="text-lime">//</span> Frequently asked questions
            </p>
            <h1 className="mt-5 font-display text-4xl font-medium leading-[1.04] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              Good questions.<br />Straight answers.
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
              Everything you need to know before starting a website, app or software project with LazyXTech.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
            {FAQS.map((item, index) => (
              <details key={item.q} className="group border-b border-white/10 px-4 transition-colors last:border-b-0 hover:bg-white/[0.035] sm:px-6">
                <summary className="flex cursor-pointer list-none items-start gap-3 py-5 sm:gap-6 sm:py-7 [&::-webkit-details-marker]:hidden">
                  <span className="mt-1 shrink-0 font-mono text-[11px] text-white/35 sm:text-xs">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1 font-display text-lg font-medium leading-snug tracking-tight text-white/90 transition-colors group-hover:text-white sm:text-2xl">
                    {item.q}
                  </span>
                  <Plus aria-hidden="true" size={19} className="mt-1 shrink-0 text-lime transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="max-w-3xl pb-6 pl-8 text-sm leading-7 text-white/65 sm:pb-8 sm:pl-12 sm:text-base">
                  {item.a}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-xl border border-white/10 bg-white/[0.04] p-6 sm:mt-20 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="font-display text-xl font-medium sm:text-2xl">Still have a question?</p>
              <p className="mt-2 text-sm text-white/55">Tell us what you are planning. We usually reply within one working day.</p>
            </div>
            <a href="/contact" className="inline-flex shrink-0 items-center rounded-md bg-lime px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wide text-[#06231d] transition-colors hover:bg-white">
              Talk to our team <span aria-hidden="true" className="ml-2">↗</span>
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
