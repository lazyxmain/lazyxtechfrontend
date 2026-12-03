import Link from 'next/link';

/** Short, genuinely useful text blocks for index pages that were too thin for search engines. */
const wrap = 'mx-auto max-w-[1100px] px-5 md:px-8';
const h2 = 'font-display text-2xl font-semibold tracking-tight sm:text-3xl';
const p = 'mt-4 max-w-3xl leading-relaxed text-foreground-muted';

export function HowWeWork({ className = '' }: { className?: string }) {
  return (
    <section aria-labelledby="how-we-work" className={className}>
      <h2 id="how-we-work" className={h2}>How every project runs</h2>
      <p className={p}>Every project starts with a short discovery call where we understand how your business works today, who the users are and what a good result looks like. We then write down the scope, the timeline and a fixed price, so there are no surprises later.</p>
      <p className={p}>Design comes next. You see the main screens before we write code, and we adjust them until they feel right for your customers or your team. During the build you get a working link to test, plus a short written update every week. Before launch we check speed, mobile layout, SEO basics and security, and after launch we stay on for six months of support to fix issues and make small improvements.</p>
      <p className={p}>Want to see this in practice? Read our <Link href="/case-studies" className="font-semibold text-foreground underline-offset-4 hover:underline">case studies</Link> or <Link href="/contact" className="font-semibold text-foreground underline-offset-4 hover:underline">tell us about your project</Link>.</p>
    </section>
  );
}

export function AboutMore() {
  return (
    <section className={wrap + ' pb-24'}>
      <h2 className={h2}>Who we work with</h2>
      <p className={p}>We work with founders, small and growing businesses, and teams inside larger companies. Some come to us for a fast business website or a Shopify store. Others need a mobile app, or software that replaces spreadsheets and WhatsApp groups with one clear system, like a hotel front desk tool or a restaurant point of sale.</p>
      <p className={p}>Our clients are in India and abroad, including the United States, the United Kingdom, the UAE and Australia. Because we work remotely from India, we plan calls around your time zone and keep everything in writing, so you always know what is done and what is next.</p>
      <h2 className={h2 + ' mt-12'}>What we care about</h2>
      <p className={p}>Simple software that people actually use. Honest estimates. Fast pages that load well on a phone. Code and accounts that belong to you. And support after launch, because a website or app is never really finished on the day it goes live.</p>
      <HowWeWork className="mt-12" />
    </section>
  );
}

export function ServicesMore() {
  return (
    <section aria-labelledby="choose-service" className="mt-16 max-w-3xl">
      <h2 id="choose-service" className={h2}>Not sure which service you need?</h2>
      <p className={p}>If you mainly need people to find you and get in touch, a fast business website is usually the right start. If you sell products online, a Shopify store is quicker and cheaper to run than a custom build. If your team is losing time to manual work, custom software or a mobile app may pay for itself. Tell us what is slowing you down and we will suggest the simplest option that works, even if that is a smaller project than you expected.</p>
    </section>
  );
}

export function BlogMore() {
  return (
    <section aria-labelledby="about-blog" className={wrap + ' mt-20'}>
      <h2 id="about-blog" className={h2}>What you will find on this blog</h2>
      <p className={p}>Practical guides for business owners and founders who are planning a website, an online store, a mobile app or custom software. We write about real costs, how to choose a development partner, mistakes we see often, and what actually helps a site show up on Google. A new article is published regularly, written from the projects we work on every week.</p>
      <p className={p}>Topics include website speed and Core Web Vitals, local and international SEO, choosing between WordPress, Shopify and a custom build, planning a mobile app on a budget, and working with an offshore development team. If there is something you want us to cover, <Link href="/contact" className="font-semibold text-foreground underline-offset-4 hover:underline">send us your question</Link> and we may answer it in a future post.</p>
    </section>
  );
}
