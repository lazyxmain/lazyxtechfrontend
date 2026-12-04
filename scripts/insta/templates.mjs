/**
 * HTML templates for LazyXTech Instagram graphics, rendered to JPEG/PNG with Playwright.
 * Brand: #04CFA5 teal on deep green-black, Space Grotesk headlines, Inter body.
 */
import { THEMES, patternCss } from './themes.mjs';
export const BRAND = { accent: '#04CFA5', bg: '#07140F', bg2: '#0E2A23', ink: '#EAF7F3', muted: '#9CC2B8' };
/** Current look for post graphics (see themes.mjs). */
let T = THEMES[0];
export function setTheme(t) { T = t; Object.assign(BRAND, { accent: t.accent, bg: t.bg, bg2: t.bg2, ink: t.ink, muted: t.muted }); }
export const HANDLE = process.env.IG_HANDLE || '@lazyxtech1';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** **word** in AI text becomes a teal highlight. */
const hl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, `<span class="hl">$1</span>`);

let logoN = 0;
const LOGO = (light = !(T.light || T.name === 'teal')) => { const id = 'lg' + (logoN++); const ink = light ? '#F8FAFC' : '#0F172A'; return `<svg viewBox="200 300 840 600" width="100%" height="100%"><defs><linearGradient id="${id}" x1="210" y1="880" x2="998" y2="320" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${ink}"/><stop offset=".42" stop-color="${ink}"/><stop offset=".6" stop-color="#04CFA5"/><stop offset="1" stop-color="#04E8BA"/></linearGradient></defs><path fill="${ink}" d="M248 320h217l140 147-105 110z"/><path fill="url(#${id})" d="M210 880h230l558-560H780z"/><path fill="#04DDB0" d="M635 717l122-117 273 280H790z"/></svg>`; };

const base = (w, h, body, extraCss = '') => `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{font-family:Inter,'Inter Display',system-ui,sans-serif;color:${BRAND.ink};background:${BRAND.bg};-webkit-font-smoothing:antialiased}
.d{font-family:'Space Grotesk','Inter Display',Inter,sans-serif;letter-spacing:-.03em}
.hl{color:${BRAND.accent}}
.grid{position:absolute;inset:0;${patternCss(T)};mask-image:radial-gradient(ellipse at 70% 20%,#000 20%,transparent 75%)}
.glow{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(${T.glow},${T.light ? '.22' : '.35'}),transparent 65%);filter:blur(20px)}
.glow.g2{background:radial-gradient(circle,rgba(${T.glow2},.22),transparent 65%)}
.mid.c{align-items:center;text-align:center}
.mid.c .pill{align-self:center!important}
.logo{display:flex;align-items:center;gap:16px;font-weight:700;font-size:34px}
.logo i{display:block;width:62px;height:50px}
.foot{position:absolute;left:80px;right:80px;bottom:64px;display:flex;justify-content:space-between;align-items:center;font-size:26px;color:${BRAND.muted}}
.mid{position:absolute;left:80px;right:80px;top:170px;bottom:150px;display:flex;flex-direction:column;justify-content:center}
.mid>*{flex:none}
.pill{display:inline-block;border:2px solid ${BRAND.accent};color:${BRAND.accent};border-radius:999px;padding:12px 26px;font-size:24px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
${extraCss}
</style></head><body>${body}</body></html>`;

const frame = (inner, { page, total, w = 1080, h = 1350 } = {}) => base(w, h, `
<div class="glow" style="right:-300px;top:-300px"></div><div class="glow g2" style="left:-400px;bottom:-450px"></div><div class="grid"></div>
<div style="position:absolute;left:80px;top:72px" class="logo"><i>${LOGO()}</i><span class="d">LazyX<span class="hl">Tech</span></span></div>
${page ? `<div style="position:absolute;right:80px;top:84px;font-size:26px;color:${BRAND.muted}">${page}/${total}</div>` : ''}
${inner}
<div class="foot"><span>${esc(HANDLE)}</span><span>www.lazyx.in</span></div>`);

/** Carousel cover: kicker + big headline (use **word** to highlight). */
export const cover = ({ kicker, title, sub, page, total }) => frame(`
<div class="mid${T.align === 'center' ? ' c' : ''}">
 <span class="pill" style="align-self:flex-start">${esc(kicker)}</span>
 <h1 class="d" style="font-size:96px;line-height:1.02;margin-top:44px;font-weight:700">${hl(title)}</h1>
 ${sub ? `<p style="font-size:34px;line-height:1.45;color:${BRAND.muted};margin-top:40px;max-width:860px">${hl(sub)}</p>` : ''}
 <p style="margin-top:70px;font-size:28px;color:${BRAND.accent};font-weight:600">Swipe &rarr;</p>
</div>`, { page, total });

/** One numbered point per slide. */
export const point = ({ n, title, body, page, total }) => frame(`
<div class="mid${T.align === 'center' ? ' c' : ''}">
 <div class="d" style="font-size:180px;font-weight:700;line-height:1;color:transparent;-webkit-text-stroke:3px ${BRAND.accent}">${String(n).padStart(2, '0')}</div>
 <h2 class="d" style="font-size:72px;line-height:1.08;margin-top:36px;font-weight:700">${hl(title)}</h2>
 <p style="font-size:36px;line-height:1.5;color:${T.body};margin-top:36px">${hl(body)}</p>
</div>`, { page, total });

/** Last slide: call to action. */
export const cta = ({ title, body, page, total }) => frame(`
<div class="mid${T.align === 'center' ? ' c' : ''}">
 <h2 class="d" style="font-size:88px;line-height:1.04;font-weight:700">${hl(title || 'Need a **website, app or custom software**?')}</h2>
 <p style="font-size:36px;line-height:1.5;color:${BRAND.muted};margin-top:40px">${hl(body || 'We design, build and grow digital products for businesses worldwide.')}</p>
 <div style="margin-top:70px;display:flex;gap:20px;flex-wrap:wrap">
  <span style="background:${BRAND.accent};color:${T.onAccent};border-radius:20px;padding:26px 40px;font-size:34px;font-weight:700">DM "PROJECT"</span>
  <span style="border:2px solid rgba(234,247,243,.3);border-radius:20px;padding:26px 40px;font-size:34px;font-weight:600">lazyx.in/contact</span>
 </div>
 <p style="margin-top:56px;font-size:28px;color:${BRAND.muted}">Save this post &middot; Share with a founder friend</p>
</div>`, { page, total });

/** Profile photo: logo mark centred on brand background (Instagram crops to a circle). */
export const profile = () => base(1080, 1080, `
<div style="position:absolute;inset:0;background:radial-gradient(circle at 30% 25%,${BRAND.bg2},${BRAND.bg} 70%)"></div>
<div style="position:absolute;left:50%;top:50%;width:620px;height:496px;transform:translate(-50%,-50%)">${LOGO()}</div>`);

/** Story highlight cover: icon in a circle. */
export const highlight = ({ label, icon }) => base(1080, 1920, `
<div style="position:absolute;inset:0;background:${BRAND.bg}"></div>
<div style="position:absolute;left:50%;top:50%;width:640px;height:640px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 35% 30%,#123a31,${BRAND.bg2});border:6px solid ${BRAND.accent};display:flex;align-items:center;justify-content:center">
 <svg viewBox="0 0 24 24" width="300" height="300" fill="none" stroke="${BRAND.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>
</div>
<div class="d" style="position:absolute;left:0;right:0;top:calc(50% + 380px);text-align:center;font-size:64px;font-weight:700;color:${BRAND.ink}">${esc(label)}</div>`);

/** Reel scene overlay: transparent background, big captions over video. */
export const reelScene = ({ title, body, step, total }) => base(1080, 1920, `
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,20,15,.75) 0%,rgba(7,20,15,.15) 30%,rgba(7,20,15,.2) 55%,rgba(7,20,15,.88) 100%)"></div>
<div style="position:absolute;left:70px;top:110px" class="logo"><i>${LOGO()}</i><span class="d">LazyX<span class="hl">Tech</span></span></div>
${step ? `<div style="position:absolute;right:70px;top:124px;font-size:30px;color:${BRAND.ink};opacity:.8">${step}/${total}</div>` : ''}
<div style="position:absolute;left:70px;right:70px;bottom:330px">
 <h2 class="d" style="font-size:92px;line-height:1.04;font-weight:700;text-shadow:0 4px 30px rgba(0,0,0,.5)">${hl(title)}</h2>
 ${body ? `<p style="font-size:44px;line-height:1.4;margin-top:34px;color:#e6f5f0;text-shadow:0 2px 18px rgba(0,0,0,.6)">${hl(body)}</p>` : ''}
</div>
<div style="position:absolute;left:70px;bottom:150px;font-size:32px;color:${BRAND.accent};font-weight:600">${esc(HANDLE)} &middot; lazyx.in</div>`, 'body{background:transparent}');

export const ICONS = {
  services: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 9l2 2-2 2M12 13h4"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  process: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="12" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.5 6h4a3 3 0 0 1 3 3v.5M15.5 14.5V15a3 3 0 0 1-3 3h-4"/>',
  reviews: '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8z"/>',
  contact: '<path d="M4 5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4 3V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
};

/** Fallback reel background when no stock video is available (animated with a slow zoom). */
export const reelBg = (i = 0) => base(1080, 1920, `
<div class="glow" style="${['right:-320px;top:-200px', 'left:-360px;top:500px', 'right:-300px;bottom:-200px', 'left:-200px;top:-260px', 'right:-260px;top:700px'][i % 5]}"></div>
<div class="glow" style="width:700px;height:700px;opacity:.5;${['left:-260px;bottom:-200px', 'right:-260px;top:-160px', 'left:-200px;top:200px', 'right:-200px;bottom:0', 'left:-260px;bottom:-260px'][i % 5]}"></div>
<div class="grid" style="background-size:90px 90px"></div>`);
