import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { SERVICES } from '@/lib/services';
import { getAllPosts } from '@/lib/blog';
import { LOCAL_PAGES } from '@/lib/local-pages';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/software-company-bhopal`, changeFrequency: 'monthly', priority: 0.95 },
    ...LOCAL_PAGES.map((p) => ({ url: `${SITE_URL}/bhopal/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.95 })),
    { url: `${SITE_URL}/projects`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/process`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/services`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/web-development-services-india`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/offshore-development-company-india`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${SITE_URL}/pricing`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/faq`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/blog`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.6 },
    ...SERVICES.map((s) => ({ url: `${SITE_URL}/services/${s.slug}`, changeFrequency: 'monthly' as const, priority: 0.9 })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
