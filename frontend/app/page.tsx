import { Navbar } from '@/components/navbar';
import { PageChrome } from '@/components/page-chrome';
import { Hero } from '@/components/sections/hero';
import { Story } from '@/components/sections/story';
import { Problem } from '@/components/sections/problem';
import { Decisions } from '@/components/sections/decisions';
import { Explorer } from '@/components/sections/explorer';
import { ParticleStage } from '@/components/particle-stage';
import { Services } from '@/components/sections/services';
import { Pricing } from '@/components/sections/pricing';
import { FAQ } from '@/components/sections/faq';
import { CTASection } from '@/components/sections/cta';
import { Contact } from '@/components/sections/contact';
import { Footer } from '@/components/sections/footer';
import { Testimonials } from '@/components/sections/testimonials';
import { InstagramShowcase } from '@/components/sections/instagram-showcase';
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
      <ParticleStage />
      <main id="main-content" className="relative">
        <Hero />
        <Story />
        <Problem />
        <div className="relative z-20 bg-bg">
          <Decisions />
          <Explorer />
          <div id="m-clients" data-map="Clients"><Testimonials /></div>
          <div id="m-services" data-map="Services"><Services /></div>
          <div id="m-pricing" data-map="Pricing"><Pricing /></div>
          <div id="m-faq" data-map="FAQ"><FAQ /></div>
          <div id="m-contact" data-map="Contact"><CTASection /><Contact /></div>
        </div>
      </main>
      <InstagramShowcase />
      <Footer />
    </>
  );
}
