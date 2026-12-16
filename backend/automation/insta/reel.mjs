/**
 * Pro reel engine: ~15s vertical reel with a natural voiceover, word-by-word captions,
 * kinetic headlines, punch-in cuts, whoosh sound effects and a light beat.
 * Frames are drawn by an HTML timeline (render(t)) in Playwright and piped into ffmpeg.
 * Stock footage from Pexels is used behind the graphics when PEXELS_API_KEY is set.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { BRAND, HANDLE } from './templates.mjs';
import { backend } from './api.mjs';
import { THEMES, patternCss } from './themes.mjs';

const FPS = 30;
const W = 1080, H = 1920;
const log = (...a) => console.log('[reel]', ...a);
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());

async function loadPlaywright() {
  try { return await import('playwright'); } catch { return createRequire(import.meta.url)('playwright'); }
}

/** Accepts the new format ({say, text, video}) and the old one ({title, body, video}). */
export function normalise(c) {
  return (c.scenes || []).slice(0, 6).map((s) => ({
    say: String(s.say || [s.title, s.body].filter(Boolean).join('. ')).replace(/\*\*/g, '').trim(),
    text: String(s.text || s.title || '').trim(),
    video: s.video || 'technology office',
    icon: s.icon,
  }));
}

/** Voiceover per scene + word timings. Falls back to estimated timings (silent) if TTS is unavailable. */
function voice(scenes, tmp, voiceName) {
  const cfg = path.join(tmp, 'tts.json');
  fs.writeFileSync(cfg, JSON.stringify({ voice: process.env.REEL_VOICE || voiceName || 'en-IN-PrabhatNeural', rate: '+14%', lines: scenes.map((s) => s.say) }));
  try {
    if (process.env.REEL_NO_TTS) throw new Error('disabled');
    execFileSync('python3', [new URL('./tts.py', import.meta.url).pathname, cfg, tmp], { stdio: 'inherit' });
    const words = JSON.parse(fs.readFileSync(path.join(tmp, 'words.json'), 'utf8'));
    return scenes.map((s, i) => ({ file: path.join(tmp, `line-${i}.mp3`), dur: probe(path.join(tmp, `line-${i}.mp3`)), words: words[i] }));
  } catch (e) {
    if (process.env.REEL_REQUIRE_VOICE) throw e;
    log('voice unavailable, using silent timing:', e.message);
    return scenes.map((s) => {
      const ws = s.say.split(/\s+/); let t = 0.1;
      const words = ws.map((w) => { const d = 0.12 + w.length * 0.045; const o = { w: w.replace(/[^\w'’%$-]/g, ''), s: t, e: t + d }; t += d + 0.04; return o; });
      return { file: null, dur: t + 0.1, words };
    });
  }
}

/** Pixabay through our backend (key on Render). Prefers tall clips, else crops wide ones. */
let pixabayOff = false;
async function pixabay(query, file, used) {
  if (pixabayOff || process.env.INSTA_CONTENT_FILE) return false;
  try {
    const r = await backend('/api/automation/stock-video', { query });
    if (!r.configured) { pixabayOff = true; return false; }
    const vids = (r.videos || []).filter((v) => v.duration >= 4 && !used.has(v.url)).sort((a, b) => (b.height / b.width) - (a.height / a.width));
    for (const v of vids.slice(0, 4)) {
      const d = await fetch(v.url, { signal: AbortSignal.timeout(120000) });
      if (!d.ok) continue;
      fs.writeFileSync(file, Buffer.from(await d.arrayBuffer()));
      used.add(v.url);
      return true;
    }
  } catch (e) { log('pixabay failed:', e.message); }
  return false;
}

async function pexels(query, file) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return false;
  try {
    const r = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=10`, { headers: { Authorization: key }, signal: AbortSignal.timeout(20000) });
    const j = await r.json();
    for (const v of j.videos || []) {
      const f = (v.video_files || []).filter((x) => x.height > x.width && x.width >= 720 && x.width <= 1440 && /mp4/.test(x.file_type)).sort((a, b) => Math.abs(a.width - 1080) - Math.abs(b.width - 1080))[0];
      if (!f || v.duration < 4) continue;
      const d = await fetch(f.link, { signal: AbortSignal.timeout(120000) });
      if (!d.ok) continue;
      fs.writeFileSync(file, Buffer.from(await d.arrayBuffer()));
      return true;
    }
  } catch (e) { log('pexels failed:', e.message); }
  return false;
}

const ICON = {
  alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17.5v.01"/>',
  speed: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 5-5"/><path d="M6 20h12"/>',
  mobile: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 18h4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v.01M18 15v.01"/>',
  chat: '<path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 9.5h8M8 12.5h5"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15l-3-3c1-4 4-8 12-9-1 8-5 11-9 12z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
  cursor: '<path d="M5 3l14 7-6 2-2 6L5 3z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4 1.5 4.5 4.5"/>',
  chart: '<path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M21 16V5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  cart: '<path d="M3 4h2l2.5 11h11L21 8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
};
const pickIcon = (s, i) => {
  if (s.icon && ICON[s.icon]) return s.icon;
  const t = (s.say + ' ' + s.text).toLowerCase();
  const rules = [[/slow|speed|fast|load|second/, 'speed'], [/phone|mobile/, 'mobile'], [/seo|google|search|found/, 'search'], [/price|cost|money|budget|sale|revenue/, 'money'], [/chat|whatsapp|talk|message|dm/, 'chat'], [/code|developer|build/, 'code'], [/launch|grow|scale/, 'rocket'], [/click|button|next step|call to action/, 'cursor'], [/customer|client|user|people|visitor/, 'users'], [/time|hour|week/, 'clock'], [/store|shop|cart/, 'cart'], [/secur|trust|safe/, 'shield'], [/data|track|analytic/, 'chart'], [/mistake|losing|wrong|problem|kill/, 'alert']];
  for (const [re, k] of rules) if (re.test(t)) return k;
  return ['alert', 'speed', 'mobile', 'cursor', 'check'][i % 5];
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** The HTML timeline. window.render(t) draws the frame at time t (seconds). */
export function timelineHtml(plan, transparent, T = THEMES[0]) {
  const G = (a) => `rgba(${T.glow},${a})`, dark = T.light || T.name === 'teal';
  const LOGO = `<svg viewBox="200 300 840 600" width="100%" height="100%"><defs><linearGradient id="lg" x1="210" y1="880" x2="998" y2="320" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${dark ? '#0B1F1A' : '#F8FAFC'}"/><stop offset=".42" stop-color="${dark ? '#0B1F1A' : '#F8FAFC'}"/><stop offset=".6" stop-color="#04CFA5"/><stop offset="1" stop-color="#04E8BA"/></linearGradient></defs><path fill="${dark ? '#0B1F1A' : '#F8FAFC'}" d="M248 320h217l140 147-105 110z"/><path fill="url(#lg)" d="M210 880h230l558-560H780z"/><path fill="#04DDB0" d="M635 717l122-117 273 280H790z"/></svg>`;
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&family=Space+Grotesk:wght@600;700&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${transparent ? 'transparent' : BRAND.bg}}
body{font-family:Inter,system-ui,sans-serif;color:${transparent ? '#fff' : T.ink};-webkit-font-smoothing:antialiased}
#bg{position:absolute;inset:-200px;display:${transparent ? 'none' : 'block'}}
.blob{position:absolute;border-radius:50%;filter:blur(40px)}
#grid{position:absolute;inset:-200px;${patternCss(T, 120)};mask-image:radial-gradient(ellipse at 50% 40%,#000 25%,transparent 75%)}
#shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 50%,rgba(0,0,0,.65) 100%);display:${transparent ? 'block' : 'none'}}
#stage{position:absolute;inset:0;transform-origin:50% 45%}
#bars{position:absolute;left:60px;right:60px;top:70px;display:flex;gap:10px}
#bars i{flex:1;height:8px;border-radius:8px;background:${dark ? 'rgba(0,0,0,.15)' : 'rgba(255,255,255,.25)'};overflow:hidden}
#bars b{display:block;height:100%;width:0;background:${BRAND.accent}}
#brand{position:absolute;left:60px;top:110px;display:flex;align-items:center;gap:14px;font:700 34px 'Space Grotesk';letter-spacing:-.02em}
#brand i{width:56px;height:44px;display:block}
#head{position:absolute;left:70px;right:70px;top:430px;font:700 118px/1.02 'Space Grotesk';letter-spacing:-.045em;text-shadow:${dark ? 'none' : '0 10px 50px rgba(0,0,0,.45)'}}
#head span{display:inline-block;margin-right:.22em;will-change:transform}
#head span.k{color:${T.onAccent};background:${BRAND.accent};padding:0 .14em;border-radius:.12em;margin-right:.3em}
#num{position:absolute;left:70px;top:300px;font:700 40px 'Space Grotesk';color:${BRAND.accent};letter-spacing:.04em}
#cap{position:absolute;left:30px;right:30px;top:1380px;white-space:nowrap;text-align:center;font:900 76px/1.15 Inter;text-transform:uppercase;letter-spacing:-.01em}
#cap span{display:inline-block;margin:0 .12em;padding:.02em .16em;border-radius:.18em;-webkit-text-stroke:3px rgba(0,0,0,.85);paint-order:stroke fill;text-shadow:0 6px 20px rgba(0,0,0,.55)}
${{
  pill: `#cap span.on{background:${BRAND.accent};color:${T.onAccent};-webkit-text-stroke:0;text-shadow:none}`,
  underline: `#cap span{-webkit-text-stroke:0;text-shadow:none;color:${T.ink};border-radius:0}#cap span.on{color:${BRAND.accent};box-shadow:inset 0 -.16em 0 ${BRAND.accent}}`,
  box: `#cap{top:1380px}#cap span{-webkit-text-stroke:0;background:rgba(0,0,0,.55);border-radius:.12em;margin:0 .04em}#cap span.on{background:${BRAND.accent};color:${T.onAccent}}`,
  dark: `#cap span{-webkit-text-stroke:0;text-shadow:none;color:${T.ink}}#cap span.on{background:${T.ink};color:#04CFA5}`,
  yellow: `#cap span.on{color:#FFD54A;-webkit-text-stroke:3px rgba(0,0,0,.85)}`,
 }[transparent ? 'pill' : T.cap] || ''}
#cta{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;opacity:0}
#cta .lg{width:220px;height:170px}
#cta .btn{font:800 64px Inter;background:${BRAND.accent};color:${T.onAccent};padding:34px 64px;border-radius:999px;box-shadow:0 20px 80px ${G(.45)}}
#cta .site{font:700 54px 'Space Grotesk';letter-spacing:-.02em}
#cta .h{font:700 92px/1.05 'Space Grotesk';text-align:center;letter-spacing:-.04em;padding:0 70px}
#ico{position:absolute;left:50%;top:930px;width:330px;height:330px;margin-left:-165px}
#ico .ring{position:absolute;inset:-40px;border-radius:50%;border:3px solid ${dark ? 'rgba(4,40,30,.3)' : G(.35)}}
#ico .disc{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,${dark ? 'rgba(255,255,255,.55)' : G(.28)},${dark ? 'rgba(255,255,255,.15)' : G(.06)} 70%);box-shadow:0 0 120px ${G(.25)} inset}
#ico svg{position:absolute;inset:70px;width:190px;height:190px;fill:none;stroke:${BRAND.accent};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#flash{position:absolute;inset:0;background:#fff;opacity:0}
#pt{position:absolute;inset:0}
#handle{position:absolute;left:0;right:0;bottom:80px;text-align:center;font:600 32px Inter;opacity:.75}
${T.head === 'center' ? '#head{top:860px}#num{top:780px}#ico{top:330px}' : ''}
${T.align === 'center' ? '#head{text-align:center}#num{left:0;right:0;text-align:center}' : ''}
</style></head><body>
<div id="bg"><div class="blob" id="b1" style="width:1100px;height:1100px;background:radial-gradient(circle,${G(dark ? .35 : .55)},transparent 62%)"></div>
<div class="blob" id="b2" style="width:900px;height:900px;background:radial-gradient(circle,rgba(${T.glow2},.35),transparent 62%)"></div><div id="grid"></div></div>
<div id="shade"></div>
<div id="stage"><div id="num"></div><div id="head"></div><div id="ico"><div class="ring"></div><div class="disc"></div><svg viewBox="0 0 24 24"></svg></div><div id="cap"></div>
<div id="cta"><div class="lg">${LOGO}</div><div class="h" id="ctah"></div><div class="btn">DM “PROJECT”</div><div class="site">lazyx.in</div></div></div>
<div id="bars">${plan.scenes.map(() => '<i><b></b></i>').join('')}</div>
<div id="brand"><i>${LOGO}</i><span>LazyX<span style="color:${BRAND.accent}">Tech</span></span></div>
<div id="handle">${esc(HANDLE)}</div>
<canvas id="pt" width="1080" height="1920"></canvas><div id="flash"></div>
<script>
const P=${JSON.stringify(plan)};
const $=(id)=>document.getElementById(id);
const ease=(x)=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
const back=(x)=>{x=Math.min(1,Math.max(0,x));const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
let cur=-1;const heads=[];
function build(i){const s=P.scenes[i];const h=$('head');h.innerHTML='';
 $('ico').style.display=s.cta?'none':'block';if(!s.cta){$('ico').querySelector('svg').innerHTML=s.iconSvg;$('ico').querySelectorAll('svg *').forEach(e=>e.setAttribute('pathLength','1'));}
 if(s.cta){$('cta').style.opacity=1;$('head').style.display='none';$('num').style.display='none';$('ctah').innerHTML=s.textHtml;return;}
 $('cta').style.opacity=0;h.style.display='block';$('num').style.display='block';
 $('num').textContent=i===0?'':String(i).padStart(2,'0')+' /';
 s.textWords.forEach((w)=>{const e=document.createElement('span');e.textContent=w.w;if(w.k)e.className='k';h.appendChild(e);});}
window.render=(t)=>{
 let i=P.scenes.findIndex((s)=>t>=s.start&&t<s.end);if(i<0)i=P.scenes.length-1;
 if(i!==cur){cur=i;build(i);}
 const s=P.scenes[i],lt=t-s.start;
 // floating particles (deterministic per t)
 {const cv=$('pt'),x=cv.getContext('2d');x.clearRect(0,0,1080,1920);for(let k=0;k<46;k++){const r=((k*7919)%1000)/1000,q=((k*104729)%1000)/1000;const px=(r*1080+Math.sin(t*.6+k)*40)%1080,py=(1920-((q*1920+t*(30+k%5*18))%1920));const a=.15+.35*Math.abs(Math.sin(t*1.3+k));x.fillStyle='rgba('+P.glow+','+a.toFixed(2)+')';x.beginPath();x.arc(px,py,2+(k%4)*1.6,0,7);x.fill();}}
 // background drift
 $('b1').style.transform='translate('+(300+Math.sin(t*.5)*260)+'px,'+(200+Math.cos(t*.4)*300+i*120)+'px)';
 $('b2').style.transform='translate('+(500+Math.cos(t*.6)*300)+'px,'+(1100+Math.sin(t*.5)*260)+'px)';
 $('grid').style.transform='translateY('+((t*40)%120)+'px) rotate('+(Math.sin(t*.3)*2)+'deg)';
 // punch-in cut
 const p=ease(lt/0.28),z=1.18-0.18*p+Math.min(lt,4)*0.012;
 let sx=0,sy=0;if(i===0&&lt<0.5){sx=Math.sin(lt*90)*14*(1-lt/0.5);sy=Math.cos(lt*70)*10*(1-lt/0.5);}
 if(P.trans==='slide'){sx+=(1-p)*160*(i%2?-1:1);}
 $('stage').style.transform='translate('+sx+'px,'+sy+'px) scale('+(P.trans==='slide'?1+Math.min(lt,4)*0.01:z)+')';
 $('stage').style.filter='blur('+((1-p)*14).toFixed(1)+'px)';
 $('flash').style.opacity=i>0&&P.trans!=='slide'?Math.max(0,0.35-lt*3):0;
 // headline words pop in
 if(!s.cta){[...$('head').children].forEach((e,k)=>{const q=back((lt-0.08-k*0.07)/0.32);e.style.opacity=Math.min(1,Math.max(0,(lt-0.08-k*0.07)/0.12));e.style.transform='translateY('+((1-q)*90)+'px) scale('+(1.35-0.35*q)+')';});}
 else{const q=back(lt/0.4);$('cta').style.transform='scale('+(0.85+0.15*q)+')';document.querySelector('#cta .btn').style.transform='scale('+(1+Math.sin(lt*6)*0.03)+')';}
 if(!s.cta){const q=back((lt-0.25)/0.4);const ic=$('ico');ic.style.opacity=Math.min(1,Math.max(0,(lt-0.25)/0.15));ic.style.transform='scale('+(0.5+0.5*q)+') rotate('+(Math.sin(t*1.5)*4)+'deg) translateY('+(Math.sin(t*2.2)*10)+'px)';
  const d=Math.min(1,Math.max(0,(lt-0.3)/0.6));ic.querySelectorAll('svg *').forEach(e=>{e.style.strokeDasharray='1';e.style.strokeDashoffset=String(1-ease(d));});
  ic.querySelector('.ring').style.transform='scale('+(1+((lt*0.8)%1)*0.25)+')';ic.querySelector('.ring').style.opacity=String(1-((lt*0.8)%1));}
 // captions: 3-word window, active word highlighted
 const ws=s.words;let a=ws.findIndex((w)=>lt>=w.s&&lt<w.e+0.08);if(a<0)a=ws.findIndex((w)=>w.s>lt)-1;
 if(a<0)a=lt<(ws[0]?ws[0].s:0)?-1:ws.length-1;
 const cap=$('cap');
 if(a<0||s.cta&&false){cap.innerHTML='';}else{const st=Math.floor(a/3)*3;const chunk=ws.slice(st,st+3);
  cap.innerHTML=chunk.map((w,k)=>'<span'+(st+k===a?' class="on"':'')+'>'+w.w.replace(/[<>&]/g,'')+'</span>').join(' ');
  const on=cap.querySelector('.on');if(on){const q=back((lt-ws[a].s)/0.16);on.style.transform='scale('+(0.8+0.2*q)+') rotate(-2deg)';}}
 cap.style.top=s.cta?'1560px':'1380px';cap.style.fontSize='76px';if(cap.scrollWidth>cap.clientWidth)cap.style.fontSize=Math.floor(76*cap.clientWidth/cap.scrollWidth)+'px';
 // progress bars
 [...document.querySelectorAll('#bars b')].forEach((b,k)=>{const sc=P.scenes[k];b.style.width=(t>=sc.end?100:t<sc.start?0:100*(t-sc.start)/(sc.end-sc.start))+'%';});
};
</script></body></html>`;
}

/** Light original beat (kick + hat + pad) so the reel is not silent between lines. */
function beat(dur, out) {
  const b = 0.6; // 100 bpm
  const expr = `0.55*sin(2*PI*(45+110*exp(-mod(t,${b})*28))*mod(t,${b}))*exp(-mod(t,${b})*7)`
    + `+0.10*(random(0)*2-1)*exp(-mod(t+${b / 2},${b})*70)`
    + `+0.05*(sin(2*PI*110*t)+sin(2*PI*164.8*t)+sin(2*PI*220*t))*(0.6+0.4*sin(2*PI*t/${b * 8}))`;
  ff(['-f', 'lavfi', '-i', `aevalsrc='${expr}':s=44100:d=${dur.toFixed(2)}`, '-af', 'lowpass=f=3500,afade=t=in:d=0.3,afade=t=out:st=' + Math.max(0, dur - 0.8).toFixed(2) + ':d=0.8', '-ac', '2', out]);
}
function whoosh(out) {
  ff(['-f', 'lavfi', '-i', 'anoisesrc=d=0.45:c=pink:a=0.9', '-af', 'highpass=f=600,lowpass=f=6000,afade=t=in:d=0.18,afade=t=out:st=0.18:d=0.27,volume=0.9', '-ac', '2', '-ar', '44100', out]);
}

export async function makeProReel(content, dir, theme = THEMES[0]) {
  const tmp = fs.mkdtempSync('/tmp/reel2-');
  const scenes = normalise(content);
  const voices = ['en-IN-NeerjaNeural', 'en-IN-PrabhatNeural'];
  const vo = voice(scenes, tmp, voices[THEMES.indexOf(theme) % 2]);
  // timeline: small breath between lines
  let t = 0;
  const plan = { scenes: scenes.map((s, i) => {
    const start = t, lead = i === 0 ? 0.05 : 0.12, dur = vo[i].dur + lead + 0.08;
    t += dur;
    const isCta = i === scenes.length - 1;
    const textWords = s.text.split(/\s+/).filter(Boolean).map((w) => ({ w: w.replace(/\*\*/g, ''), k: /\*\*/.test(w) }));
    return { start, end: t, cta: isCta, lead, textWords, iconSvg: ICON[pickIcon(s, i)],
      textHtml: esc(s.text).replace(/\*\*(.+?)\*\*/g, `<span style="color:${BRAND.accent}">$1</span>`),
      words: vo[i].words.map((w) => ({ w: w.w, s: w.s + lead, e: w.e + lead })) };
  }) };
  plan.trans = theme.trans; plan.glow = theme.light || theme.name === 'teal' ? '255,255,255' : theme.glow;
  const total = t + 0.4;
  plan.scenes[plan.scenes.length - 1].end = total;

  // stock footage background (optional)
  const clips = [], usedClips = new Set();
  for (let i = 0; i < scenes.length - 1; i++) { const f = path.join(tmp, `c${i}.mp4`); if (await pexels(scenes[i].video, f) || await pixabay(scenes[i].video, f, usedClips) || await pixabay('business technology', f, usedClips)) clips.push({ i, f }); }
  const footage = clips.length === scenes.length - 1;
  log('scenes', scenes.length, 'length', total.toFixed(1) + 's', footage ? 'with stock footage' : 'motion graphics');

  // frames
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(timelineHtml(plan, footage, theme), { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  const frames = Math.ceil(total * FPS);
  const gfx = path.join(tmp, 'gfx.mov');
  const enc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    ...(footage ? ['-c:v', 'qtrle'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p']), gfx], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => enc.on('close', (c) => (c ? rej(new Error('ffmpeg frames ' + c)) : res())));
  for (let f = 0; f < frames; f++) {
    await page.evaluate((x) => window.render(x), f / FPS);
    const buf = await page.screenshot(footage ? { type: 'png', omitBackground: true } : { type: 'jpeg', quality: 92 });
    if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
  }
  enc.stdin.end(); await done; await browser.close();

  // video: footage cut per scene under the graphics, or graphics alone
  let video = gfx;
  if (footage) {
    const parts = clips.map(({ i, f }) => {
      const s = plan.scenes[i], d = (s.end - s.start).toFixed(3), o = path.join(tmp, `b${i}.mp4`);
      ff(['-ss', '0.3', '-i', f, '-t', d, '-vf', `tpad=stop_mode=clone:stop_duration=10,scale=1188:2112:force_original_aspect_ratio=increase,crop=1188:2112,zoompan=z='1+on*0.0009':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},eq=brightness=-0.08:saturation=1.1,setsar=1`, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-r', String(FPS), o]);
      return o;
    });
    const last = plan.scenes[plan.scenes.length - 1];
    const endBg = path.join(tmp, 'end.mp4');
    ff(['-f', 'lavfi', '-i', `color=c=${BRAND.bg.replace('#', '0x')}:s=${W}x${H}:r=${FPS}:d=${(last.end - last.start).toFixed(3)}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', endBg]);
    fs.writeFileSync(path.join(tmp, 'bl.txt'), [...parts, endBg].map((p) => `file '${p}'`).join('\n'));
    const bgv = path.join(tmp, 'bg.mp4');
    ff(['-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'bl.txt'), '-c', 'copy', bgv]);
    video = path.join(tmp, 'comp.mp4');
    ff(['-i', bgv, '-i', gfx, '-filter_complex', '[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]', '-map', '[v]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', video]);
  }

  // audio: voice lines at scene starts + whoosh on cuts + beat underneath
  const music = path.join(tmp, 'beat.wav'); beat(total, music);
  const wh = path.join(tmp, 'whoosh.wav'); whoosh(wh);
  const ins = ['-i', music]; const filters = []; const mix = ['[m]'];
  filters.push(`[0:a]volume=${vo.some((v) => v.file) ? 0.16 : 0.45}[m]`);
  let n = 1;
  plan.scenes.forEach((s, i) => {
    if (vo[i].file) { ins.push('-i', vo[i].file); const ms = Math.round((s.start + s.lead) * 1000); filters.push(`[${n}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${ms}|${ms},volume=1.6[v${i}]`); mix.push(`[v${i}]`); n++; }
    if (i > 0) { ins.push('-i', wh); const ms = Math.max(0, Math.round((s.start - 0.2) * 1000)); filters.push(`[${n}:a]adelay=${ms}|${ms},volume=0.35[w${i}]`); mix.push(`[w${i}]`); n++; }
  });
  filters.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=first,alimiter=limit=0.95[a]`);
  const audio = path.join(tmp, 'mix.m4a');
  ff([...ins, '-filter_complex', filters.join(';'), '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', '-t', total.toFixed(2), audio]);

  const reel = 'reel.mp4';
  ff(['-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', '-vf', 'noise=alls=4:allf=t,vignette=PI/6', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), '-c:a', 'copy', '-shortest', '-movflags', '+faststart', path.join(dir, reel)]);
  // cover = hook frame once the headline is in
  ff(['-ss', String(Math.min(1.0, plan.scenes[0].end - 0.1)), '-i', path.join(dir, reel), '-frames:v', '1', '-q:v', '3', path.join(dir, 'cover.jpg')]);
  return { files: [reel], cover: 'cover.jpg', seconds: Number(total.toFixed(1)) };
}
