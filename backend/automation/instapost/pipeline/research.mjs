/**
 * Step 1: research the last 7 days before making content.
 * Only real, reachable sources. Anything that fails is written down as "not available", never guessed.
 *   - Our Instagram: recent posts + insights (through our backend; the token stays on Render)
 *   - Competitors: public business accounts listed in research/competitors.json (Instagram business discovery)
 *   - Industry conversation: Hacker News, DEV.to and Reddit top posts of the week
 * Writes research/<date>.json and research/<date>.md, returns the summary object.
 */
import fs from 'node:fs';
import path from 'node:path';
import { backend } from './backend.mjs';
import { RECIPES } from './recipes.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const UA = 'Mozilla/5.0 (compatible; lazyxtech-research/1.0; +https://www.lazyx.in)';
const log = (...a) => console.log('[research]', ...a);
const weekAgo = Math.floor(Date.now() / 1000) - 7 * 86400;

async function getJson(url, opts = {}) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20000), ...opts });
  if (!r.ok) throw new Error(`${r.status} ${url.split('?')[0]}`);
  return r.json();
}

async function hackerNews() {
  const qs = ['website', 'web design', 'landing page', 'conversion', 'SEO', 'small business', 'page speed', 'mobile app'];
  const items = [];
  for (const q of qs) {
    const j = await getJson(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&numericFilters=created_at_i>${weekAgo},points>15&hitsPerPage=15`);
    for (const h of j.hits || []) items.push({ source: 'Hacker News', title: h.title, url: `https://news.ycombinator.com/item?id=${h.objectID}`, score: h.points, comments: h.num_comments, query: q });
  }
  return dedupe(items);
}
async function devto() {
  const items = [];
  for (const tag of ['webdev', 'seo', 'ux', 'startup']) {
    const j = await getJson(`https://dev.to/api/articles?tag=${tag}&top=7&per_page=20`);
    for (const a of j) items.push({ source: 'DEV.to', title: a.title, url: a.url, score: a.public_reactions_count, comments: a.comments_count, query: tag });
  }
  return dedupe(items);
}
async function reddit() {
  const items = [];
  for (const sub of ['smallbusiness', 'webdev', 'Entrepreneur', 'web_design']) {
    const j = await getJson(`https://www.reddit.com/r/${sub}/top.json?t=week&limit=25`);
    for (const c of j.data?.children || []) items.push({ source: `Reddit r/${sub}`, title: c.data.title, url: `https://www.reddit.com${c.data.permalink}`, score: c.data.score, comments: c.data.num_comments, query: sub });
  }
  return dedupe(items);
}
function dedupe(a) { const s = new Set(); return a.filter((x) => (s.has(x.url) ? false : s.add(x.url))); }

const HOOK_PATTERNS = [
  { name: 'Question hook ("Why...?", "Is your...?")', re: /^(why|is|are|does|do|can|how)\b.*\?/i },
  { name: 'Mistakes / "stop doing"', re: /\b(mistake|stop|avoid|never|wrong)\b/i },
  { name: 'Numbered list', re: /^\d+\s|\b\d+\s(ways|tips|things|reasons|mistakes)\b/i },
  { name: 'Before / after, transformation', re: /\b(before|after|from .* to|rebuilt|redesign)\b/i },
  { name: 'How I / how we (story)', re: /^(how|i |we )/i },
];

export async function research({ date = new Date().toISOString().slice(0, 10), history = [] } = {}) {
  const out = { date, window: '7 days', sources: {}, ourInstagram: null, competitors: [], industry: [], hooks: [], recipeScores: [], notAvailable: [] };
  const comp = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'research', 'competitors.json'), 'utf8')).accounts || []; } catch { return []; } })();

  try {
    const ins = await backend('/api/automation/insta-insights', { days: 7, competitors: comp });
    out.ourInstagram = { account: ins.account, posts: ins.media, errors: ins.errors };
    out.competitors = ins.competitors || [];
    out.trendingAudio = ins.trendingAudio || [];
    out.tokenScopes = ins.tokenScopes || null;
    out.sources.instagram = 'ok';
    const bad = (ins.media || []).find((m) => m.insights?.error);
    if (bad) out.notAvailable.push('Some post insights: ' + bad.insights.error);
    for (const e of ins.errors || []) out.notAvailable.push('Instagram ' + e);
  } catch (e) { out.sources.instagram = 'failed'; out.notAvailable.push('Our Instagram data: ' + e.message); }
  out.trendingAudio = out.trendingAudio || [];
  if (!comp.length) out.notAvailable.push('Competitor Instagram accounts: none listed yet in backend/automation/instapost/research/competitors.json');

  for (const [name, fn] of [['hackernews', hackerNews], ['devto', devto], ['reddit', reddit]]) {
    try { const r = await fn(); out.industry.push(...r); out.sources[name] = `ok (${r.length})`; }
    catch (e) { out.sources[name] = 'failed'; out.notAvailable.push(`${name}: ${e.message}`); }
  }
  out.industry.sort((a, b) => (b.score || 0) - (a.score || 0));

  const texts = [...out.industry.map((x) => ({ t: x.title, s: x.score || 0 })), ...out.competitors.flatMap((c) => (c.media || []).map((m) => ({ t: String(m.caption || '').split('\n')[0], s: (m.like_count || 0) + 2 * (m.comments_count || 0) })))];
  out.hooks = HOOK_PATTERNS.map((p) => { const hits = texts.filter((x) => p.re.test(x.t)); return { pattern: p.name, count: hits.length, engagement: hits.reduce((s, x) => s + x.s, 0), examples: hits.slice(0, 3).map((x) => x.t) }; }).sort((a, b) => b.engagement - a.engagement);

  const recent = history.slice(-4).map((h) => h.recipe);
  out.recipeScores = RECIPES.map((r) => {
    // whole words only, so "research" does not count as "search"
    const res = r.keywords.map((k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'));
    const matches = out.industry.filter((x) => res.some((re) => re.test(x.title)));
    const signal = matches.reduce((s, x) => s + Math.log10(10 + (x.score || 0)), 0);
    const penalty = recent.includes(r.id) ? 100 : 0;
    return { id: r.id, matches: matches.length, signal: Number(signal.toFixed(2)), penalty, total: Number((signal - penalty).toFixed(2)), examples: matches.slice(0, 3).map((x) => ({ title: x.title, url: x.url, source: x.source })) };
  }).sort((a, b) => b.total - a.total);

  const dir = path.join(ROOT, 'research');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${date}.json`), JSON.stringify(out, null, 2));
  fs.writeFileSync(path.join(dir, `${date}.md`), toMarkdown(out));
  log('sources', JSON.stringify(out.sources), 'industry items', out.industry.length);
  return out;
}

function toMarkdown(r) {
  const L = [`# Research, last 7 days (${r.date})`, '', '## Sources', ...Object.entries(r.sources).map(([k, v]) => `- ${k}: ${v}`), ''];
  L.push('## Our Instagram (real API data)');
  if (r.ourInstagram?.account) L.push(`- @${r.ourInstagram.account.username}: ${r.ourInstagram.account.followers_count ?? '?'} followers, ${r.ourInstagram.account.media_count ?? '?'} posts`);
  for (const p of r.ourInstagram?.posts || []) L.push(`- ${p.timestamp?.slice(0, 10)} ${p.media_product_type || p.media_type}: likes ${p.like_count ?? '-'}, comments ${p.comments_count ?? '-'}${p.insights && !p.insights.error ? ', ' + Object.entries(p.insights).map(([k, v]) => `${k} ${v}`).join(', ') : ''} ${p.permalink || ''}`);
  if (!r.ourInstagram?.posts?.length) L.push('- No posts in the window, or not available.');
  if (r.tokenScopes) L.push('', '## Instagram token permissions', `- granted: ${(r.tokenScopes.granted || []).join(', ') || 'unknown'}`, ...['error', 'debugError'].filter((k) => r.tokenScopes[k]).map((k) => `- ${k}: ${r.tokenScopes[k]}`));
  L.push('', '## Competitors');
  if (!r.competitors.length) L.push('- None configured.');
  // followers differ a lot, so posts are ranked by engagement per 1,000 followers
  const eng = (m) => (m.like_count || 0) + 3 * (m.comments_count || 0);
  const top = [];
  for (const c of r.competitors) {
    if (c.error) { L.push(`- @${c.username}: not available (${c.error})`); continue; }
    const ms = c.media || [], reels = ms.filter((m) => m.media_product_type === 'REELS');
    const avg = (a) => (a.length ? Math.round(a.reduce((s, m) => s + eng(m), 0) / a.length) : 0);
    L.push(`- @${c.username}: ${c.followers ?? '?'} followers, ${ms.length} posts in 30 days (${reels.length} reels); average engagement: reels ${avg(reels)}, others ${avg(ms.filter((m) => m.media_product_type !== 'REELS'))}`);
    for (const m of ms) top.push({ ...m, u: c.username, rate: (1000 * eng(m)) / Math.max(200, c.followers || 0) });
  }
  if (top.length) {
    L.push('', '### Their best posts (engagement per 1,000 followers)');
    for (const m of top.sort((a, b) => b.rate - a.rate).slice(0, 12)) L.push(`- @${m.u} ${m.media_product_type === 'REELS' ? 'reel' : 'post'}: "${String(m.caption || '').split('\n')[0].slice(0, 110)}" (${m.like_count ?? '?'} likes, ${m.comments_count ?? 0} comments${m.view_count ? `, ${m.view_count} views` : ''}) ${m.permalink || ''}`);
  }
  if (r.trendingAudio?.length) { L.push('', '## Trending audio on Instagram'); for (const a of r.trendingAudio) L.push(`- ${a.title}${a.artist ? ' - ' + a.artist : ''}`); }
  L.push('', '## Hook formats that got engagement');
  for (const h of r.hooks) L.push(`- ${h.pattern}: ${h.count} items${h.examples.length ? ', e.g. "' + h.examples[0] + '"' : ''}`);
  L.push('', '## Top industry discussions');
  for (const x of r.industry.slice(0, 12)) L.push(`- [${x.title}](${x.url}) (${x.source}, ${x.score} points)`);
  L.push('', '## Reel concept ranking');
  for (const s of r.recipeScores) L.push(`- ${s.id}: ${s.matches} matching discussions, score ${s.total}${s.penalty ? ' (used recently)' : ''}`);
  if (r.notAvailable.length) L.push('', '## Not available this run', ...r.notAvailable.map((x) => `- ${x}`));
  return L.join('\n') + '\n';
}
