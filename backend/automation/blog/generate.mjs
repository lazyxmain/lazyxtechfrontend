#!/usr/bin/env node
/**
 * Weekly blog writer for www.lazyx.in
 *
 * 1. Picks the next unused topic from content/blog-topics.json
 *    (or asks the AI for a fresh topic for global clients when the list is used up).
 * 2. Writes the article with Gemini (GEMINI_API_KEY) or Groq (GROQ_API_KEY) - both free tiers.
 * 3. Gets a cover image: Pexels (PEXELS_API_KEY, free) -> branded SVG cover.
 * 4. Saves content/blog/<slug>.md and public/blog/<slug>.<ext>.
 *
 * The GitHub Action then commits the files; Netlify rebuilds the site automatically.
 * Uses only Node 20 built-ins. Run locally: GEMINI_API_KEY=... node backend/automation/blog/generate.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = decodeURIComponent(new URL('../../../frontend/', import.meta.url).pathname); // website folder
const BLOG_DIR = path.join(ROOT, 'content', 'blog');
const IMG_DIR = path.join(ROOT, 'public', 'blog');
const TOPICS_FILE = path.join(ROOT, 'content', 'blog-topics.json');
const SITE = 'https://www.lazyx.in';

const INTERNAL_LINKS = [
  ['/services/custom-website-development', 'custom website development'],
  ['/services/wordpress-development', 'WordPress development'],
  ['/services/shopify-development', 'Shopify store development'],
  ['/services/app-development', 'mobile app development'],
  ['/services/seo-optimization', 'SEO services'],
  ['/software-company-bhopal', 'IT and software company in Bhopal'],
  ['/bhopal/website-development', 'website development company in Bhopal'],
  ['/bhopal/mobile-app-development', 'app development company in Bhopal'],
  ['/bhopal/ecommerce-website', 'e-commerce website development in Bhopal'],
  ['/bhopal/seo-services', 'SEO company in Bhopal'],
  ['/bhopal/custom-software-development', 'custom software development in Bhopal'],
  ['/blog/how-to-choose-software-company-in-bhopal', 'how to choose a software company in Bhopal'],
  ['/pricing', 'pricing'],
  ['/contact', 'contact / free quote'],
];

const log = (...a) => console.log('[blog]', ...a);

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70).replace(/-$/, '');
}

function existingPosts() {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md')).map((f) => {
    const raw = fs.readFileSync(path.join(BLOG_DIR, f), 'utf8');
    const get = (k) => (raw.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm')) || [])[1] || '';
    return { file: f, title: get('title'), topicKey: get('topicKey').toLowerCase() };
  });
}

// Goal: #1 for Bhopal searches while still writing for global clients.
// 2 of every 5 posts are Bhopal-focused ("local": true in blog-topics.json), the rest global.
function pickTopic(posts) {
  const used = new Set(posts.map((p) => p.topicKey));
  const topics = JSON.parse(fs.readFileSync(TOPICS_FILE, 'utf8')).filter((t) => !used.has(t.keyword.toLowerCase()));
  const wantLocal = process.env.BLOG_LOCAL ? process.env.BLOG_LOCAL === '1' : [1, 4].includes(posts.length % 5);
  return topics.find((t) => Boolean(t.local) === wantLocal) || topics[0] || null;
}

// Words that make text read like AI. If too many show up, we ask for a rewrite.
const AI_WORDS = ['delve', 'in today\'s fast-paced', 'in today\'s digital', 'digital landscape', 'ever-evolving', 'game-changer', 'unlock the', 'unleash', 'elevate your', 'seamless', 'robust', 'leverage', 'harness the power', 'navigate the', 'in conclusion', 'it is important to note', 'tapestry', 'realm', 'embark', 'look no further', 'cutting-edge', 'furthermore', 'moreover'];
function aiScore(md) {
  const t = String(md || '').toLowerCase();
  return AI_WORDS.reduce((n, w) => n + (t.split(w).length - 1), 0);
}

function prompt(topic, posts) {
  const links = INTERNAL_LINKS.map(([href, label]) => `- ${label}: ${href}`).join('\n');
  const done = posts.map((p) => `- ${p.title}`).join('\n') || '- (none yet)';
  const local = Boolean(topic?.local);
  const subject = topic
    ? `Article idea: "${topic.idea}". Main keyword: "${topic.keyword}".`
    : 'Choose a NEW, useful topic for founders and business owners worldwide (US, UK, Europe, UAE, Australia, India) about websites, web apps, mobile apps, e-commerce, SaaS, custom software or SEO. It must not repeat any existing article.';
  return `You write blog articles for LazyXTech, a software and web development agency that works with clients worldwide
(websites with Next.js/React, WordPress, Shopify stores, React Native mobile apps, custom software, SEO). The team is based in India. Website: ${SITE}.
${local ? '' : 'Audience: founders, startups and business owners globally (US, UK, Europe, UAE, Australia, India). Write for a global reader.\n'}${local
  ? `THIS IS A LOCAL ARTICLE for business owners in Bhopal, Madhya Pradesh. Write for a Bhopal reader: mention real Bhopal areas where they fit naturally (MP Nagar, Arera Colony, New Market, Kolar Road, Hoshangabad Road, Bairagarh, Ayodhya Bypass, Indrapuri), local business types (coaching institutes, clinics, restaurants, builders, retail shops) and local habits (WhatsApp enquiries, Google Maps searches, Hindi and English customers). Use "Bhopal" naturally 5 to 8 times, never stuffed. Prices in INR as rough typical ranges.
You MUST include a link to /software-company-bhopal with anchor text like "IT company in Bhopal" or "software company in Bhopal", and one link to the /bhopal/ page that matches the topic.`
  : 'Do NOT focus on any single city, and do not link to any /bhopal/ page. Mention Bhopal at most once, as where the team is based.'}

VOICE (most important): write like a real person from our team who builds these projects every week, not like an AI.
- First person plural: "we", "our team", "in our projects". Talk to the reader as "you".
- Share practical experience as what we usually see or do ("When we build a clinic site, the first thing we add is..."). Use clearly hypothetical examples ("Say you run a coaching institute in MP Nagar..."). Never claim named clients, numbers or results we cannot prove.
- Mix short and long sentences. Some one-line paragraphs. Give honest opinions ("Honestly, most small businesses do not need a custom app on day one.") and mention a common mistake we see.
- Plain words, no hype, no filler intros. Start with the reader's real problem in the first sentence.
- Never use these words or phrases: ${AI_WORDS.join(', ')}.

${subject}

Existing articles (do not repeat):
${done}

Rules:
- 1100 to 1500 words, plain, simple international English. Helpful, specific, practical.
- Use the main keyword naturally in the title, first paragraph, one H2 and the description. Never keyword-stuff.
- Never invent statistics, client names, reviews, awards, prices as facts or rankings. Price ranges must be written as rough, typical ranges (give USD, and INR only if relevant).
- Markdown body only: start with an intro paragraph (no H1), then 5-8 "## " sections, bullet lists where useful,
  a "## Frequently asked questions" section with 4 questions as "### " headings, and a short conclusion with a call to action.
- Add 3 to 5 internal links in Markdown format [text](/path) using only these paths:
${links}

Return ONLY valid JSON with these keys:
{"title": string (max 65 chars), "description": string (140-160 chars), "keyword": string, "keywords": string[] (5-8),
 "imageQuery": string (3-5 words to search a stock photo, e.g. "web developer laptop office"),
 "imagePrompt": string (one sentence describing a professional, realistic photo for the cover, no text in image),
 "markdown": string}`;
}

function parseJson(text) {
  const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  const raw = cleaned.slice(start, end + 1);
  try { return JSON.parse(raw); } catch {}
  // Models sometimes put real newlines/tabs inside JSON strings: escape them and try again.
  let out = '', inStr = false, esc = false;
  for (const ch of raw) {
    if (inStr && !esc && ch < ' ') { out += ch === '\n' ? '\\n' : ch === '\t' ? '\\t' : ch === '\r' ? '' : ' '; continue; }
    if (ch === '"' && !esc) inStr = !inStr;
    esc = !esc && ch === '\\';
    out += ch;
  }
  return JSON.parse(out);
}

async function withGemini(p) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: p }] }],
      generationConfig: { temperature: 0.7, responseMimeType: 'application/json', maxOutputTokens: 8192 },
    }),
    signal: AbortSignal.timeout(180000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Gemini: ' + (j.error?.message || r.status));
  return parseJson(j.candidates?.[0]?.content?.parts?.map((x) => x.text || '').join(''));
}

async function withGroq(p) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.GROQ_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      messages: [{ role: 'user', content: p }],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(180000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Groq: ' + (j.error?.message || r.status));
  return parseJson(j.choices?.[0]?.message?.content);
}


// Uses the Gemini key stored on Render: the workflow proves itself with a GitHub OIDC token.
async function withBackend(p) {
  const base = (process.env.BACKEND_URL || 'https://lazyxtech-backend.onrender.com').replace(/\/$/, '');
  const reqUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  if (!reqUrl) throw new Error('Backend: not running in GitHub Actions (no OIDC)');
  const t = await fetch(`${reqUrl}&audience=lazyxtech-api`, { headers: { Authorization: `bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` } });
  const { value: token } = await t.json();
  // Render free plan sleeps: wake it up first (can take up to ~1 minute).
  for (let i = 0; i < 12; i++) {
    try { const h = await fetch(`${base}/health`, { signal: AbortSignal.timeout(20000) }); if (h.ok) break; } catch {}
    log('waiting for backend to wake up...');
    await new Promise((r) => setTimeout(r, 10000));
  }
  const r = await fetch(`${base}/api/automation/blog-article`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ prompt: p }),
    signal: AbortSignal.timeout(240000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Backend: ' + (j.error || r.status));
  return parseJson(j.text);
}

// Gemini sometimes says "high demand, try again later": wait and retry instead of failing the day's post.
async function writeArticle(p) {
  const waits = [0, 60, 180, 300];
  let last;
  for (let i = 0; i < waits.length; i++) {
    if (waits[i]) { log(`AI busy, retrying in ${waits[i]}s...`); await new Promise((r) => setTimeout(r, waits[i] * 1000)); }
    try { return await writeArticleOnce(p); } catch (e) {
      last = e;
      if (!/high demand|overloaded|unavailable|try again|503|429|timeout|aborted|fetch failed|JSON|control character/i.test(e.message)) throw e;
    }
  }
  throw last;
}

async function writeArticleOnce(p) {
  const errors = [];
  if (process.env.GEMINI_API_KEY) try { return await withGemini(p); } catch (e) { errors.push(e.message); }
  try { return await withBackend(p); } catch (e) { errors.push(e.message); }
  if (process.env.GROQ_API_KEY) try { return await withGroq(p); } catch (e) { errors.push(e.message); }
  throw new Error('No AI provider worked. ' + errors.join(' | '));
}

async function download(url, headers = {}) {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error(`image ${r.status}`);
  const type = r.headers.get('content-type') || '';
  if (!type.startsWith('image/')) throw new Error('not an image: ' + type);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 10000) throw new Error('image too small');
  return { buf, ext: type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg' };
}

function svgCover(title) {
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const words = title.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 28) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  lines.push(cur.trim());
  const text = lines.slice(0, 4).map((l, i) => `<text x="80" y="${250 + i * 78}" font-family="Arial, sans-serif" font-size="64" font-weight="700" fill="#e9f8f5">${esc(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#142b26"/><stop offset="1" stop-color="#1e5b4f"/></linearGradient></defs><rect width="1200" height="675" fill="url(#g)"/><circle cx="1050" cy="120" r="220" fill="#04CFA5" opacity=".12"/><text x="80" y="140" font-family="Arial, sans-serif" font-size="28" font-weight="700" letter-spacing="4" fill="#04CFA5">LAZYXTECH · WEB &amp; SOFTWARE</text>${text}<text x="80" y="610" font-family="Arial, sans-serif" font-size="26" fill="#c2d9d4">www.lazyx.in</text></svg>`;
}

async function coverImage(slug, article) {
  fs.mkdirSync(IMG_DIR, { recursive: true });
  const save = ({ buf, ext }, source) => {
    const file = `${slug}.${ext}`;
    fs.writeFileSync(path.join(IMG_DIR, file), buf);
    log('cover image from', source);
    return { src: `/blog/${file}`, source };
  };
  if (process.env.PEXELS_API_KEY) {
    try {
      const r = await fetch(`https://api.pexels.com/v1/search?per_page=10&orientation=landscape&query=${encodeURIComponent(article.imageQuery || article.keyword)}`, {
        headers: { Authorization: process.env.PEXELS_API_KEY }, signal: AbortSignal.timeout(30000),
      });
      const j = await r.json();
      const photos = j.photos || [];
      const photo = photos[Math.floor(Math.random() * Math.min(photos.length, 5))];
      if (photo) return save(await download(photo.src.large2x || photo.src.large), `Pexels (${photo.photographer})`);
    } catch (e) { log('pexels failed:', e.message); }
  }
  // Free AI image services add watermarks, so without a Pexels key we use a clean branded cover.
  fs.writeFileSync(path.join(IMG_DIR, `${slug}.svg`), svgCover(article.title));
  return { src: `/blog/${slug}.svg`, source: 'branded SVG' };
}

const q = (s) => `"${String(s).replace(/"/g, "'").replace(/\n/g, ' ').trim()}"`;

async function main() {
  const posts = existingPosts();
  // Daily schedule has a backup try; skip if today's (IST) post already exists. FORCE=1 overrides.
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const postedToday = fs.existsSync(BLOG_DIR) && fs.readdirSync(BLOG_DIR).some((f) => f.endsWith('.md') && fs.readFileSync(path.join(BLOG_DIR, f), 'utf8').includes(`date: "${today}"`));
  if (postedToday && !process.env.FORCE) { log('already published a post today, skipping'); return; }
  const topic = pickTopic(posts);
  log('topic:', topic ? topic.idea : '(AI will choose)');

  let article;
  for (let attempt = 1; attempt <= 2; attempt++) {
    article = await writeArticle(prompt(topic, posts));
    const words = String(article.markdown || '').split(/\s+/).length;
    log(`attempt ${attempt}: ${words} words`);
    const score = aiScore(article.markdown);
    log(`attempt ${attempt}: AI-phrase score ${score}`);
    if (article.title && article.markdown && words >= 700 && (score <= 3 || attempt === 2)) break;
    if (attempt === 2) throw new Error('AI returned an article that is too short.');
  }

  const date = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  let slug = slugify(article.title);
  if (fs.existsSync(path.join(BLOG_DIR, `${slug}.md`))) slug = `${slug}-${date}`;
  const image = await coverImage(slug, article);
  const body = String(article.markdown).replace(/^\s*#\s+.+\n/, '').trim();
  const keywords = (Array.isArray(article.keywords) ? article.keywords : []).slice(0, 8).join(', ');

  const md = `---
title: ${q(article.title)}
description: ${q(article.description || '')}
date: ${q(date)}
image: ${q(image.src)}
imageAlt: ${q(article.imagePrompt || article.title)}
imageSource: ${q(image.source)}
keywords: ${q(keywords)}
topicKey: ${q((topic?.keyword || article.keyword || article.title).toLowerCase())}
---

${body}
`;
  fs.mkdirSync(BLOG_DIR, { recursive: true });
  fs.writeFileSync(path.join(BLOG_DIR, `${slug}.md`), md);
  log('written', `frontend/content/blog/${slug}.md`);

  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${slug}\ntitle=${article.title.replace(/\n/g, ' ')}\n`);
  }
}

main().catch((e) => { console.error('[blog] FAILED:', e.message); process.exit(1); });
