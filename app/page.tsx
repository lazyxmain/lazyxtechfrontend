import { Navbar } from '@/components/navbar';
import { Hero } from '@/components/sections/hero';
import { Services } from '@/components/sections/services';
import { Pricing } from '@/components/sections/pricing';
import { WhyUs } from '@/components/sections/why-us';
import { Process } from '@/components/sections/process';
import { Support } from '@/components/sections/support';
import { TechStack } from '@/components/sections/tech-stack';
import { About } from '@/components/sections/about';
import { FAQ } from '@/components/sections/faq';
import { CTASection } from '@/components/sections/cta';
import { Contact } from '@/components/sections/contact';
import { Footer } from '@/components/sections/footer';
import { Projects } from '@/components/sections/projects';
import { Testimonials } from '@/components/sections/testimonials';
import { FAQS } from '@/lib/site';
import { Suspense } from 'react';
import { InstagramShowcase } from '@/components/sections/instagram-showcase';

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
      <main id="main-content" className="relative">
        <Hero />
        <Services />
        <Pricing />
        <Projects />
        <Testimonials />
        <WhyUs />
        <Process />
        <Support />
        <TechStack />
        <About />
        <FAQ />
        <CTASection />
        <Contact />
        <Suspense fallback={null}>
          <InstagramShowcase />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
