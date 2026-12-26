import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/sections/footer';
import { Contact } from '@/components/sections/contact';

export const metadata: Metadata = {
  title: { absolute: 'Contact LazyXTech | Web Development Services in India' },
  description: 'Contact LazyXTech in Bhopal, India to discuss custom website development, WordPress, Shopify, mobile apps or SEO services. Request a project quote.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact LazyXTech | Web Development Services in India', description: 'Tell us about your website, e-commerce or mobile app project.', url: '/contact', type: 'website', images: ['/og-image.png'] },
  twitter: { card: 'summary_large_image', title: 'Contact LazyXTech | Web Development Services in India', description: 'Tell us about your website, e-commerce or mobile app project.', images: ['/og-image.png'] },
};
export default function ContactPage() { return <><Navbar /><main id="main-content" className="relative overflow-hidden bg-bg pt-24"><Contact standalone /></main><Footer /></>; }
