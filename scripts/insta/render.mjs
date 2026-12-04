import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

async function loadPlaywright() {
  try { return await import('playwright'); } catch { return createRequire(import.meta.url)('playwright'); }
}

/** Renders HTML strings to image files with Playwright (Chromium). */
export async function renderAll(jobs) {
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();
  try {
    for (const job of jobs) {
      const [w, h] = job.size;
      const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      await page.setContent(job.html, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
      await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
      fs.mkdirSync(path.dirname(job.out), { recursive: true });
      const png = job.out.endsWith('.png');
      await page.screenshot({ path: job.out, type: png ? 'png' : 'jpeg', quality: png ? undefined : 96, omitBackground: png && job.transparent });
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
