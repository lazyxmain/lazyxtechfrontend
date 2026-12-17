import { Navbar } from '@/components/navbar';
import { Hero } from '@/components/sections/hero';
import { Services } from '@/components/sections/services';
import { Pricing } from '@/components/sections/pricing';
import { WhyUs } from '@/components/sections/why-us';
import { Story } from '@/components/sections/story';
import { Chat } from '@/components/sections/chat';
import { Statement } from '@/components/sections/statement';
import { ParticleStage } from '@/components/particle-stage';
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
      <ParticleStage />
      <main id="main-content" className="relative">
        <Hero />
        <Story />
        <Chat />
        <div className="relative z-20 bg-bg">
        <Statement />
        <Projects />
        <Services />
        <Testimonials />
        <WhyUs />
        <Pricing />
        <Support />
        <TechStack />
        <About />
        <FAQ />
        <CTASection />
        <Contact />
        </div>
      </main>
      <Footer />
    </>
  );
}
