#!/usr/bin/env node
/** Waits until the new media is live on www.lazyx.in, then asks the backend to post it to Instagram. */
import fs from 'node:fs';
import path from 'node:path';
import { backend } from './api.mjs';
const SITE = decodeURIComponent(new URL('../../../frontend/', import.meta.url).pathname); // website folder (public/insta lives there)

const folder = process.env.FOLDER;
const m = JSON.parse(fs.readFileSync(path.join(SITE, 'public', 'insta', folder, 'manifest.json'), 'utf8'));
const log = (...a) => console.log('[insta]', ...a);

if (!m.igConfigured) {
  log('Instagram is not connected yet (IG_ACCESS_TOKEN / IG_USER_ID on Render). Files are saved in public/insta/' + folder + ' to post by hand.');
  process.exit(1); // never report a skipped post as posted
}

const urls = [...m.mediaUrls, ...(m.coverUrl ? [m.coverUrl] : [])];
for (let i = 0; i < 60; i++) {
  const ok = await Promise.all(urls.map((u) => fetch(u, { method: 'HEAD' }).then((r) => r.ok).catch(() => false)));
  if (ok.every(Boolean)) break;
  if (i === 59) throw new Error('Media did not go live on the website in time.');
  log(`waiting for the site to deploy the media (${ok.filter(Boolean).length}/${urls.length} live)`);
  await new Promise((r) => setTimeout(r, 15000));
}
const r = await backend('/api/automation/insta-publish', { kind: m.kind, caption: m.caption, mediaUrls: m.mediaUrls, coverUrl: m.coverUrl, topic: m.topic });
log('published', r.permalink || r.id);
