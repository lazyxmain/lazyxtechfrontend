import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { Pricing } from '@/components/sections/pricing';

export const metadata: Metadata = {
  title: { absolute: 'Website Development Cost in India | LazyXTech Pricing' },
  description: 'Explore LazyXTech website development pricing in India for business websites, e-commerce stores and custom web applications. Request a scoped quote.',
  alternates: { canonical: '/pricing' },
  openGraph: { title: 'Website Development Cost in India | LazyXTech Pricing', description: 'Transparent starting prices for websites, e-commerce and custom web development.', url: '/pricing', type: 'website', images: ['/og-image.png'] },
  twitter: { card: 'summary_large_image', title: 'Website Development Cost in India | LazyXTech Pricing', description: 'Transparent starting prices for websites, e-commerce and custom web development.', images: ['/og-image.png'] },
};
export default function PricingPage() { return <><Navbar /><main id="main-content" className="pt-24"><Pricing standalone /></main><Footer /></>; }
