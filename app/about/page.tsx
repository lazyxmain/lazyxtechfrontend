import { AboutMore } from '@/components/seo-copy';
import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { About } from '@/components/sections/about';

export const metadata: Metadata = {
  title: { absolute: 'About LazyXTech | Web Development Agency in India' },
  description: 'Meet LazyXTech, a web and software development team from India building websites, e-commerce stores, mobile apps and custom software for clients worldwide.',
  alternates: { canonical: '/about' },
  openGraph: { title: 'About LazyXTech | Web Development Agency in India', description: 'Learn about LazyXTech and our approach to building websites, stores and mobile apps.', url: '/about', type: 'website', images: ['/og-image.png'] },
  twitter: { card: 'summary_large_image', title: 'About LazyXTech | Web Development Agency in India', description: 'Learn about LazyXTech and our approach to building websites, stores and mobile apps.', images: ['/og-image.png'] },
};
export default function AboutPage() { return <><Navbar /><main id="main-content" className="pt-24"><About standalone /><AboutMore /></main><Footer /></>; }
