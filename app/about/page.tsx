import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { About } from '@/components/sections/about';

export const metadata: Metadata = {
  title: { absolute: 'About LazyXTech | Web Development Agency in India' },
  description: 'Meet LazyXTech, a Bhopal-based web development agency serving businesses across India with custom websites, e-commerce stores and mobile apps.',
  alternates: { canonical: '/about' },
  openGraph: { title: 'About LazyXTech | Web Development Agency in India', description: 'Learn about LazyXTech and our approach to building websites, stores and mobile apps.', url: '/about', type: 'website' },
  twitter: { card: 'summary_large_image', title: 'About LazyXTech | Web Development Agency in India', description: 'Learn about LazyXTech and our approach to building websites, stores and mobile apps.', images: ['/og-image.png'] },
};
export default function AboutPage() { return <><Navbar /><main id="main-content" className="pt-24"><About /></main><Footer /></>; }
