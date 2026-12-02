import fs from 'node:fs';
import path from 'node:path';

/**
 * Blog posts live in content/blog/*.md (front matter + Markdown).
 * The weekly GitHub Action writes new files here and Netlify rebuilds,
 * so the blog is static, fast and never depends on a sleeping API.
 */
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  image: string;
  imageAlt: string;
  keywords: string[];
  content: string;
  readingMinutes: number;
};

const DIR = path.join(process.cwd(), 'content', 'blog');

function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1).replace(/\\"/g, `"`);
    }
    data[key] = value;
  }
  return { data, body: match[2] };
}

function readPost(file: string): BlogPost | null {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8');
  const { data, body } = parseFrontMatter(raw);
  if (!data.title || !data.date) return null;
  // Unpublished from the dashboard: stays in the repo, hidden on the site.
  if (data.published === 'false') return null;
  const slug = data.slug || file.replace(/\.md$/, '');
  // Drop a leading H1 from the body: the page renders the title itself.
  const content = body.replace(/^\s*#\s+.+\r?\n/, '').trim();
  const words = content.split(/\s+/).length;
  return {
    slug,
    title: data.title,
    description: data.description || '',
    date: data.date,
    image: data.image || '/og-image.png',
    imageAlt: data.imageAlt || data.title,
    keywords: (data.keywords || '').split(',').map((k) => k.trim()).filter(Boolean),
    content,
    readingMinutes: Math.max(1, Math.round(words / 220)),
  };
}

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith('.md'))
    .map(readPost)
    .filter((p): p is BlogPost => p !== null && new Date(p.date) <= new Date())
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function getPost(slug: string): BlogPost | null {
  return getAllPosts().find((p) => p.slug === slug) ?? null;
}

export function formatDate(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}
