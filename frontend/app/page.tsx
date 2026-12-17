import { Navbar } from '@/components/navbar';
import { PageChrome } from '@/components/page-chrome';
import { Hero } from '@/components/sections/hero';
import { Decisions } from '@/components/sections/decisions';
import { Explorer } from '@/components/sections/explorer';
import { Dissolve } from '@/components/fx/dissolve';
import { TextVortex } from '@/components/text-vortex';
import { Services } from '@/components/sections/services';
import { Pricing } from '@/components/sections/pricing';
import { FAQ } from '@/components/sections/faq';
import { CTASection } from '@/components/sections/cta';
import { Contact } from '@/components/sections/contact';
import { Footer } from '@/components/sections/footer';
import { Testimonials } from '@/components/sections/testimonials';
import { FAQS } from '@/lib/site';

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <Navbar />
      <PageChrome />
      <main id="main-content" className="relative">
        <Hero />
        <Dissolve top="#F0ECE5" bottom="#1b1b19" />
        <Decisions />
        <Explorer />
        <div id="m-clients" data-map="Clients" data-tone="dark"><Testimonials /></div>
        <Dissolve top="#1b1b19" bottom="#F0ECE5" />
        <div id="m-services" data-map="Services"><Services /></div>
        <div id="m-pricing" data-map="Pricing"><Pricing /></div>
        <Dissolve top="#F0ECE5" bottom="#1b1b19" />
        <div id="m-faq" data-map="FAQ" data-tone="dark"><FAQ /></div>
        <div className="relative h-[55vh] overflow-hidden bg-[#1b1b19]" aria-hidden="true">
          <TextVortex className="absolute inset-x-0 top-0 h-[110vh]" label={false} />
        </div>
        <Dissolve top="#1b1b19" bottom="#F0ECE5" />
        <div id="m-contact" data-map="Contact"><CTASection /><Contact /></div>
      </main>
      <Footer />
    </>
  );
}
