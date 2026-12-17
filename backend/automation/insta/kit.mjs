#!/usr/bin/env node
/** One-time Instagram revamp kit: profile photo, highlight covers, 3 pinned intro posts. */
import path from 'node:path';
import { cover, point, cta, profile, highlight, ICONS } from './templates.mjs';
import { renderAll } from './render.mjs';

const OUT = process.argv[2] || 'insta-kit';
const P = [1080, 1350];
const jobs = [
  { out: path.join(OUT, 'profile-photo.png'), size: [1080, 1080], html: profile() },
  ...[['Services', 'services'], ['Work', 'work'], ['Process', 'process'], ['Reviews', 'reviews'], ['Contact', 'contact']]
    .map(([label, key], i) => ({ out: path.join(OUT, `highlight-${i + 1}-${key}.png`), size: [1080, 1920], html: highlight({ label, icon: ICONS[key] }) })),
];

// Pinned post 1: who we are
const p1 = [
  cover({ kicker: 'Hello, world', title: 'We build **websites, apps & software** that grow businesses', sub: 'A product team from India working with founders and companies worldwide.', page: 1, total: 4 }),
  point({ n: 1, title: 'Websites that **sell**', body: 'Fast Next.js, WordPress and Shopify sites, built for SEO and conversions.', page: 2, total: 4 }),
  point({ n: 2, title: 'Apps & **custom software**', body: 'Mobile apps, CRMs, booking and POS systems, dashboards and SaaS products.', page: 3, total: 4 }),
  cta({ page: 4, total: 4 }),
];
// Pinned post 2: work
const p2 = [
  cover({ kicker: 'Selected work', title: 'Real problems, **real software**', sub: 'Three products we designed and built end to end.', page: 1, total: 4 }),
  point({ n: 1, title: '**HRM + CRM** platform', body: 'Clients, projects, teams and HR in one place, so nothing falls through the cracks.', page: 2, total: 4 }),
  point({ n: 2, title: '**Hotel management** system', body: 'Rooms, bookings, check-ins and billing, digitised for faster front-desk work.', page: 3, total: 4 }),
  point({ n: 3, title: '**UpRestro** restaurant POS', body: 'Orders, tables, kitchen tickets and billing, built for busy service hours.', page: 4, total: 4 }),
];
// Pinned post 3: how we work
const p3 = [
  cover({ kicker: 'How we work', title: 'From idea to launch in **4 clear steps**', sub: 'No jargon, fixed scope, weekly updates.', page: 1, total: 5 }),
  point({ n: 1, title: '**Discover**', body: 'A free call to understand your goals, users and budget.', page: 2, total: 5 }),
  point({ n: 2, title: '**Design**', body: 'Clickable designs you approve before a single line of code.', page: 3, total: 5 }),
  point({ n: 3, title: '**Build & launch**', body: 'Weekly demos, testing on real devices, then a smooth launch.', page: 4, total: 5 }),
  point({ n: 4, title: '**Support & grow**', body: 'Free support after launch, plus SEO and improvements as you grow.', page: 5, total: 5 }),
];
[p1, p2, p3].forEach((slides, i) => slides.forEach((html, j) => jobs.push({ out: path.join(OUT, `pinned-${i + 1}`, `slide-${j + 1}.jpg`), size: P, html })));

await renderAll(jobs);
console.log(`Rendered ${jobs.length} images to ${OUT}`);
