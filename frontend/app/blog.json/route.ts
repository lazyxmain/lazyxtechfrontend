import { getAllPosts } from '@/lib/blog';
import { SITE_URL } from '@/lib/site';

// Static JSON list of posts. The dashboard reads this to show published articles.
export const dynamic = 'force-static';

export function GET() {
  const posts = getAllPosts().map(({ content, ...p }) => ({ ...p, url: `${SITE_URL}/blog/${p.slug}` }));
  return Response.json({ total: posts.length, posts });
}
