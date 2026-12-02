import {Prospect,ActivityLog} from './models.js';

/**
 * Free lead finder for cold email.
 * 1. OpenStreetMap (Overpass API) lists Bhopal businesses of one category per day.
 * 2. If a business has a website, we check it (HTTPS, mobile, speed, SEO basics) and
 *    look for a public contact email on the homepage or contact page.
 * 3. Results go into Prospects with real, specific problems the email can mention.
 * Google Maps is not scraped (against its terms); OSM data is open (ODbL).
 */

const OVERPASS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
// Bhopal city bounding box (south, west, north, east).
const BBOX='23.13,77.28,23.35,77.55';
const UA='Mozilla/5.0 (compatible; LazyXTechSiteCheck/1.0; +https://www.lazyx.in)';

/** One group per weekday, so every day brings a different kind of business. */
export const CATEGORIES:{key:string,industry:string,filter:string}[]=[
 {key:'restaurants',industry:'restaurant',filter:'["amenity"~"^(restaurant|cafe|fast_food)$"]'},
 {key:'hotels',industry:'hotel',filter:'["tourism"~"^(hotel|guest_house|motel|hostel)$"]'},
 {key:'healthcare',industry:'healthcare',filter:'["amenity"~"^(clinic|doctors|dentist|hospital|pharmacy)$"]'},
 {key:'education',industry:'education',filter:'["amenity"~"^(school|college|kindergarten|language_school|driving_school)$"]'},
 {key:'shops',industry:'retail',filter:'["shop"~"^(clothes|jewelry|furniture|electronics|mobile_phone|boutique|shoes|bakery|sweets|optician|cosmetics|car)$"]'},
 {key:'services',industry:'services',filter:'["office"~"^(company|estate_agent|travel_agent|lawyer|accountant|insurance|architect|it)$"]'},
 {key:'fitness',industry:'fitness',filter:'["leisure"~"^(fitness_centre|sports_centre)$"]'},
];

const emailRe=/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const junkEmail=/\.(png|jpe?g|gif|svg|webp)$|example\.|sentry|wixpress|domain\.com|yourmail|email\.com|@2x/i;

/** Every category, but only places that list a website or email: the ones we can actually reach. */
function reachableQuery(){
 const parts=CATEGORIES.flatMap(c=>['website','contact:website','email','contact:email'].map(t=>`nwr${c.filter}["name"]["${t}"](${BBOX});`));
 return `[out:json][timeout:40];(${parts.join('')});out center tags 500;`;
}
function industryOf(tags:any){
 for(const c of CATEGORIES){const m=c.filter.match(/\["(\w+)"~"([^"]+)"\]/);if(m&&tags[m[1]]&&new RegExp(m[2]).test(tags[m[1]]))return c.industry;}
 return 'other';
}

async function overpass(filter:string|null){
 const query=filter?`[out:json][timeout:40];nwr${filter}["name"](${BBOX});out center tags 400;`:reachableQuery();
 const errors:string[]=[];
 for(const url of OVERPASS){
  try{
   const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','User-Agent':UA},body:'data='+encodeURIComponent(query),signal:AbortSignal.timeout(45000)});
   if(!r.ok){errors.push(new URL(url).hostname+' '+r.status);continue;}
   const j:any=await r.json();return (j.elements||[]) as any[];
  }catch(e:any){errors.push(new URL(url).hostname+' '+(e?.message||e));}
 }
 throw new Error('OpenStreetMap lookup failed: '+errors.join(' | '));
}

function normaliseUrl(raw?:string){
 if(!raw)return '';
 try{const u=new URL(/^https?:\/\//i.test(raw)?raw:'http://'+raw);if(!/^https?:$/.test(u.protocol))return '';
  if(/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)|\.local$|^\[/i.test(u.hostname))return '';
  if(/facebook\.com|instagram\.com|wa\.me|whatsapp|google\.|justdial|zomato|swiggy|linkedin|twitter|x\.com|youtube/i.test(u.hostname))return '';
  return u.origin;}catch{return '';}
}

async function get(url:string,ms=12000){
 const t=Date.now();
 const r=await fetch(url,{redirect:'follow',headers:{'User-Agent':UA,'Accept':'text/html'},signal:AbortSignal.timeout(ms)});
 const html=(await r.text()).slice(0,600_000);
 return {status:r.status,finalUrl:r.url,ms:Date.now()-t,html};
}

function findEmails(html:string,host:string){
 const found=new Set<string>();
 for(const m of html.matchAll(/mailto:([^"'?>\s]+)/gi))found.add(decodeURIComponent(m[1]).toLowerCase());
 for(const m of html.matchAll(emailRe))found.add(m[0].toLowerCase());
 const list=[...found].filter(e=>!junkEmail.test(e)&&e.length<80);
 const base=host.replace(/^www\./,'');
 // Prefer an address on the business's own domain, then common inboxes.
 return list.sort((a,b)=>Number(b.endsWith('@'+base))-Number(a.endsWith('@'+base))||Number(/^(info|contact|hello|enquiry|sales|admin)@/.test(b))-Number(/^(info|contact|hello|enquiry|sales|admin)@/.test(a)));
}

/** Quick public website check. Returns specific, verifiable problems in plain English. */
/** Visible text of a page, for the AI email writer and name detection. */
export function pageText(html:string){
 return html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&amp;|&#\d+;/g,' ').replace(/\s+/g,' ').trim().slice(0,2500);
}
/** Owner or doctor name when a site states it plainly ("Dr. Anil Sharma", "Founder: Priya Jain"). */
export function detectName(text:string){
 const patterns=[
  /\b(?:Dr\.?|Doctor)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/,
  /\b(?:Founder|Owner|Proprietor|Director|Principal|Managing Director|CEO|Chef)\s*[:\-–,]\s*(?:Mr\.?|Mrs\.?|Ms\.?|Dr\.?)?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/,
  /\b(?:Mr\.?|Mrs\.?|Ms\.?)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\s*[,(\-–]\s*(?:Founder|Owner|Proprietor|Director|Principal)/,
 ];
 for(const re of patterns){const m=text.match(re);if(m)return (/^Dr/i.test(m[0])?'Dr. ':'')+m[1];}
 return '';
}

/** Businesses below this score already have a decent site and are not emailed. */
export const NEED_THRESHOLD=50;

export async function checkSite(website:string){
 const problems:string[]=[];const services:string[]=[];let email='';
 let page:{status:number,finalUrl:string,ms:number,html:string};
 try{page=await get(website);}catch{
  return {reachable:false,problems:['your website did not open when I tried it (it may be down or very slow)'],services:['website rebuild and reliable hosting'],email:'',score:85,text:'',name:''};
 }
 const html=page.html;const host=new URL(page.finalUrl||website).hostname;
 const text=pageText(html);const name=detectName(text);
 if(page.status>=400)problems.push(`your website returns an error (HTTP ${page.status})`);
 if(!page.finalUrl.startsWith('https://'))problems.push('your website does not use HTTPS, so browsers mark it "Not secure"');
 if(!/<meta[^>]+name=["']viewport/i.test(html))problems.push('the site is not set up for mobile screens');
 if(page.ms>4000)problems.push(`the homepage took about ${Math.round(page.ms/1000)} seconds to load`);
 const title=(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]||'').trim();
 if(!title||title.length<10)problems.push('the homepage has no proper page title for Google');
 if(!/<meta[^>]+name=["']description/i.test(html))problems.push('there is no meta description, so Google shows random text in search results');
 if(!/<h1[\s>]/i.test(html))problems.push('the homepage has no main heading (H1) for SEO');
 if(/wix\.com|weebly|blogspot|godaddysites|site123/i.test(html+host))problems.push('the site runs on a website builder, which limits speed and SEO');
 const year=Math.max(0,...[...html.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(20\d\d)/gi)].map(m=>Number(m[1])));
 if(year&&year<new Date().getFullYear()-2)problems.push(`the footer still says ${year}, which makes the site look outdated`);
 if(!/wa\.me|api\.whatsapp|whatsapp/i.test(html))problems.push('there is no WhatsApp button for quick enquiries');

 email=findEmails(html,host)[0]||'';
 if(!email){
  const contact=html.match(/href=["']([^"']*contact[^"']*)["']/i)?.[1];
  if(contact){try{const c=await get(new URL(contact,page.finalUrl).toString(),10000);email=findEmails(c.html,host)[0]||'';}catch{}}
 }
 if(problems.some(p=>/HTTPS|mobile|error|builder|outdated/.test(p)))services.push('a modern, mobile-friendly website');
 if(problems.some(p=>/title|description|heading/.test(p)))services.push('basic SEO so you show up on Google in Bhopal');
 if(problems.some(p=>/seconds/.test(p)))services.push('speed optimisation');
 if(problems.some(p=>/WhatsApp/.test(p)))services.push('WhatsApp and enquiry form integration');
 // Need score: serious problems (site down, not secure, not mobile, slow, builder) weigh most.
 // Outreach only emails businesses at NEED_THRESHOLD or above, so good websites are left alone.
 const serious=problems.filter(p=>/HTTPS|mobile|error|seconds|builder/.test(p)).length;
 const score=Math.min(95,30+serious*15+(problems.length-serious)*5+(email?10:0));
 return {reachable:true,problems,services:services.length?services:['website maintenance and growth'],email,score,text,name};
}

async function pool<T>(items:T[],size:number,fn:(x:T)=>Promise<void>){
 const queue=[...items];await Promise.all(Array.from({length:size},async()=>{while(queue.length){await fn(queue.shift() as T);}}));
}

export async function findLeads(opts:{category?:string,max?:number}={}){
 // Daily run: all categories that have a website or email. Dashboard can pick one category to scan fully.
 const cat=CATEGORIES.find(c=>c.key===opts.category)||null;
 const max=Math.min(opts.max??40,80);
 const elements=await overpass(cat?cat.filter:null);
 // Skip businesses we already have.
 const names=elements.map(e=>String(e.tags?.name||'').trim()).filter(Boolean);
 const existing=new Set((await Prospect.find({businessName:{$in:names}}).select('businessName').lean()).map((p:any)=>p.businessName));
 const fresh=elements.filter(e=>e.tags?.name&&!existing.has(String(e.tags.name).trim()))
  // Businesses with a website or email first: those are the ones we can reach and advise.
  .sort((a,b)=>Number(Boolean(b.tags.website||b.tags['contact:website']||b.tags.email||b.tags['contact:email']))-Number(Boolean(a.tags.website||a.tags['contact:website']||a.tags.email||a.tags['contact:email'])))
  .slice(0,max);
 const stats={category:cat?cat.key:'all (with website or email)',found:elements.length,new:fresh.length,withEmail:0,checked:0,noWebsite:0,needHelp:0,goodSite:0};
 await pool(fresh,5,async(e)=>{
  const t=e.tags||{};
  const businessName=String(t.name).trim().slice(0,160);
  const website=normaliseUrl(t.website||t['contact:website']||t.url);
  let email=String(t.email||t['contact:email']||'').trim().toLowerCase().split(/[;,\s]/)[0];
  const phone=String(t.phone||t['contact:phone']||t['contact:mobile']||'').slice(0,80);
  let problems:string[]=[],services:string[]=[],score=40,audit:any={},contactName='';
  if(website){
   const r=await checkSite(website);stats.checked++;
   problems=r.problems;services=r.services;score=r.score;audit={summary:r.problems.join('; '),reachable:r.reachable,checkedAt:new Date(),textSnippet:r.text};contactName=r.name;
   if(!email)email=r.email;
  }else{
   stats.noWebsite++;
   problems=['I could not find a website for your business, so customers searching on Google may not find you'];
   services=['a simple, fast business website with Google Maps and WhatsApp'];score=70;
  }
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))email='';
  if(email)stats.withEmail++;
  if(score>=NEED_THRESHOLD)stats.needHelp++;else stats.goodSite++;
  const lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;
  await Prospect.updateOne({businessName,city:'Bhopal'},{$setOnInsert:{status:'new'},$set:{
   industry:cat?cat.industry:industryOf(t),contactName,state:'Madhya Pradesh',website,publicEmail:email,publicPhone:phone,
   contactSource:email?(t.email||t['contact:email']?'OpenStreetMap':'business website'):'',
   sourceUrl:`https://www.openstreetmap.org/${e.type}/${e.id}`,sourceType:'osm',
   auditStatus:website?'completed':'not_started',audit:{...audit,location:lat?{lat,lon}:undefined,address:[t['addr:housenumber'],t['addr:street'],t['addr:suburb']].filter(Boolean).join(', ')},
   opportunities:problems.slice(0,8),recommendedServices:services,leadScore:score,notes:score>=NEED_THRESHOLD?'':'Website already looks good, not emailed.'
  }},{upsert:true}).catch(()=>{});
 });
 await ActivityLog.create({action:'leads_found',entity:'prospect',metadata:stats}).catch(()=>{});
 return stats;
}
