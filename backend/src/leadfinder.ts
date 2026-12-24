import {Prospect,ActivityLog} from './models.js';

/**
 * Free lead finder for cold email.
 * 1. OpenStreetMap (Overpass API) lists businesses in one Indian city per day (rotating),
 *    moving on to the next city when one has no new reachable businesses left.
 * 2. If a business has a website, we check it (HTTPS, mobile, speed, SEO basics) and
 *    look for a public contact email on the homepage or contact page.
 * 3. Results go into Prospects with real, specific problems the email can mention.
 * Google Maps is not scraped (against its terms); OSM data is open (ODbL).
 */

const OVERPASS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
// City bounding boxes (south, west, north, east). Bhopal alone has too few businesses with
// a public website/email to fill 20 emails a day, so the finder rotates through these.
export const CITIES:{city:string,state:string,bbox:string}[]=[
 {city:'Bhopal',state:'Madhya Pradesh',bbox:'23.13,77.28,23.35,77.55'},
 {city:'Indore',state:'Madhya Pradesh',bbox:'22.62,75.75,22.82,75.97'},
 {city:'Pune',state:'Maharashtra',bbox:'18.43,73.75,18.63,73.98'},
 {city:'Jaipur',state:'Rajasthan',bbox:'26.80,75.70,27.00,75.90'},
 {city:'Ahmedabad',state:'Gujarat',bbox:'22.95,72.48,23.12,72.66'},
 {city:'Nagpur',state:'Maharashtra',bbox:'21.05,78.98,21.22,79.18'},
 {city:'Lucknow',state:'Uttar Pradesh',bbox:'26.76,80.86,26.95,81.06'},
 {city:'Hyderabad',state:'Telangana',bbox:'17.30,78.35,17.52,78.58'},
 {city:'Bengaluru',state:'Karnataka',bbox:'12.85,77.48,13.08,77.72'},
 {city:'Jabalpur',state:'Madhya Pradesh',bbox:'23.10,79.88,23.25,80.02'},
 {city:'Gwalior',state:'Madhya Pradesh',bbox:'26.15,78.10,26.28,78.25'},
 {city:'Mumbai',state:'Maharashtra',bbox:'18.90,72.80,19.15,72.98'},
 {city:'Delhi',state:'Delhi',bbox:'28.52,77.08,28.72,77.30'},
];
const UA='Mozilla/5.0 (compatible; LazyXTechSiteCheck/1.0; +https://www.lazyx.in)';

/** One group per weekday, so every day brings a different kind of business. */
export const CATEGORIES:{key:string,industry:string,filter:string}[]=[
 {key:'salons',industry:'salon',filter:'["shop"~"^(hairdresser|beauty|massage|tattoo|nail_salon)$"]'},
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
function reachableQuery(bbox:string,tags:string[]){
 const parts=CATEGORIES.flatMap(c=>tags.map(t=>`nwr${c.filter}["name"]["${t}"](${bbox});`));
 return `[out:json][timeout:55];(${parts.join('')});out center tags 500;`;
}
function industryOf(tags:any){
 for(const c of CATEGORIES){const m=c.filter.match(/\["(\w+)"~"([^"]+)"\]/);if(m&&tags[m[1]]&&new RegExp(m[2]).test(tags[m[1]]))return c.industry;}
 return 'other';
}

const EMAIL_TAGS=['website','contact:website','email','contact:email'];
const PHONE_TAGS=['phone','contact:phone','contact:mobile','contact:whatsapp','contact:instagram'];
async function overpass(bbox:string,filter:string|null,tags:string[]){
 const query=filter?`[out:json][timeout:55];nwr${filter}["name"](${bbox});out center tags 400;`:reachableQuery(bbox,tags);
 const errors:string[]=[];
 const started=Date.now();
 // The free map servers are often busy, so go round the list twice before giving up.
 for(const [i,url] of [...OVERPASS,...OVERPASS].entries()){
  if(Date.now()-started>150_000)break;
  if(i===OVERPASS.length)await new Promise(r=>setTimeout(r,10000));
  try{
   const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','User-Agent':UA},body:'data='+encodeURIComponent(query),signal:AbortSignal.timeout(65000)});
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

/** The same site can answer on http/https and with or without www; try them all before calling it down. */
async function openSite(website:string){
 const u=new URL(website);const bare=u.hostname.replace(/^www\./,'');
 const urls=[...new Set([`https://${u.hostname}`,`http://${u.hostname}`,`https://www.${bare}`,`http://${bare}`])];
 for(const url of urls){try{return await get(url,url===urls[0]?15000:9000);}catch{}}
 return null;
}

const FREEMAIL=/^(gmail|googlemail|yahoo|ymail|rediffmail|hotmail|outlook|live|icloud|protonmail|proton|aol|zoho|zohomail)\./i;
export const isFreemail=(domain:string)=>FREEMAIL.test(domain);
/** On the business's own domain, or a normal free mailbox. Anything else on a page is usually the web designer's address. */
const ownAddress=(email:string,host:string)=>{const d=email.split('@')[1]||'';const base=host.replace(/^www\./,'').toLowerCase();return d===base||d.endsWith('.'+base)||base.endsWith('.'+d)||isFreemail(d);};

/** Indian mobile number in wa.me form (91XXXXXXXXXX), or '' for landlines and anything unclear. */
export function mobileOf(raw:string,city=''){
 for(const part of String(raw||'').split(/[;,/|]/)){
  let d=part.replace(/\D/g,'').replace(/^00/,'');
  if(d.length===12&&d.startsWith('91'))d=d.slice(2);else if(d.length===11&&d.startsWith('0'))d=d.slice(1);
  if(!/^[6-9]\d{9}$/.test(d))continue;
  // Landlines written without the leading 0 look like mobiles (Bhopal 0755, Indore 0731, Bengaluru 080...).
  if(/^(755|731|761|751|712)/.test(d)||(/bengaluru|bangalore/i.test(city)&&/^80[2-6]/.test(d))||(/ahmedabad/i.test(city)&&/^79[2-6]/.test(d)))continue;
  return '91'+d;
 }
 return '';
}
/** Instagram username from a link or @handle. */
export function instaOf(raw:string){
 const s=String(raw||'').trim();const m=s.match(/instagram\.com\/([A-Za-z0-9_.]{2,30})/i)?.[1]||(/^@?[A-Za-z0-9_.]{2,30}$/.test(s)?s.replace(/^@/,''):'');
 return /^(p|reel|reels|explore|accounts|stories|tv|share|about|developer|www)$/i.test(m)?'':m.replace(/\.$/,'');
}

function findEmails(html:string,host:string){
 const found=new Set<string>();
 for(const m of html.matchAll(/mailto:([^"'?>\s]+)/gi)){let e=m[1];try{e=decodeURIComponent(e);}catch{}e=e.trim().toLowerCase();if(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(e))found.add(e);};
 for(const m of html.matchAll(emailRe))found.add(m[0].toLowerCase());
 const list=[...found].filter(e=>!junkEmail.test(e)&&e.length<80&&ownAddress(e,host));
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
 const none={email:'',emails:[] as string[],text:'',name:'',whatsapp:'',instagram:'',problems:[] as string[],services:[] as string[],reachable:false,blocked:false};
 const page=await openSite(website);
 if(!page)return {...none,problems:['your website did not open when we tried it'],services:['website rebuild and reliable hosting'],score:85};
 // Firewalls (Cloudflare etc.) refuse robots with these codes. The site is fine for people, so claim nothing.
 if([401,403,406,429,503].includes(page.status))return {...none,blocked:true,score:0};
 const html=page.html;const host=new URL(page.finalUrl||website).hostname;
 const text=pageText(html);const name=detectName(text);
 if(page.status>=400)problems.push(`your website returns an error (HTTP ${page.status})`);
 if(!page.finalUrl.startsWith('https://'))problems.push('your website does not use HTTPS, so browsers mark it "Not secure"');
 if(!/<meta[^>]+name=["']viewport/i.test(html))problems.push('the site is not set up for mobile screens');
 if(page.ms>6000)problems.push(`the homepage took about ${Math.round(page.ms/1000)} seconds to load`);
 const title=(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]||'').trim();
 if(!title||title.length<10)problems.push('the homepage has no proper page title for Google');
 if(!/<meta[^>]+name=["']description/i.test(html))problems.push('there is no meta description, so Google shows random text in search results');
 if(!/<h1[\s>]/i.test(html))problems.push('the homepage has no main heading (H1) for SEO');
 if(/wix\.com|weebly|blogspot|godaddysites|site123/i.test(html+host))problems.push('the site runs on a website builder, which limits speed and SEO');
 const year=Math.max(0,...[...html.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(20\d\d)/gi)].map(m=>Number(m[1])));
 if(year&&year<new Date().getFullYear()-2)problems.push(`the footer still says ${year}, which makes the site look outdated`);
 if(!/wa\.me|api\.whatsapp|whatsapp/i.test(html))problems.push('there is no WhatsApp button for quick enquiries');

 const emails=new Set(findEmails(html,host));let allHtml=html;
 for(const href of [...new Set([...html.matchAll(/href=["']([^"'#]*(?:contact|reach-us|about)[^"'#]*)["']/gi)].map(m=>m[1]))].filter(h=>!/^(mailto|tel|javascript):/i.test(h)).slice(0,emails.size?1:3)){
  try{const u=new URL(href,page.finalUrl);if(u.hostname.replace(/^www\./,'')!==host.replace(/^www\./,''))continue;const c=await get(u.toString(),10000);if(c.status<400){findEmails(c.html,host).forEach(x=>emails.add(x));allHtml+=c.html;}}catch{}
 }
 email=[...emails][0]||'';
 const whatsapp=mobileOf(allHtml.match(/(?:wa\.me\/|whatsapp\.com\/send\/?\?phone=)\+?(?:%2B)?(\d{10,13})/i)?.[1]||'');
 const instagram=instaOf(allHtml.match(/instagram\.com\/[A-Za-z0-9_.]+/i)?.[0]||'');
 if(problems.some(p=>/HTTPS|mobile|error|builder|outdated/.test(p)))services.push('a modern, mobile-friendly website');
 if(problems.some(p=>/title|description|heading/.test(p)))services.push('basic SEO so you show up on Google locally');
 if(problems.some(p=>/seconds/.test(p)))services.push('speed optimisation');
 if(problems.some(p=>/WhatsApp/.test(p)))services.push('WhatsApp and enquiry form integration');
 // Need score: serious problems (site down, not secure, not mobile, slow, builder) weigh most.
 // Outreach only emails businesses at NEED_THRESHOLD or above, so good websites are left alone.
 const serious=problems.filter(p=>/HTTPS|mobile|error|seconds|builder/.test(p)).length;
 const score=Math.min(95,30+serious*15+(problems.length-serious)*5+(email?10:0));
 return {reachable:true,blocked:false,problems,services:services.length?services:['website maintenance and growth'],email,emails:[...emails],score,text,name,whatsapp,instagram};
}

async function pool<T>(items:T[],size:number,fn:(x:T)=>Promise<void>){
 const queue=[...items];await Promise.all(Array.from({length:size},async()=>{while(queue.length){await fn(queue.shift() as T);}}));
}

/** Today's city first, then the next ones, until one has new reachable businesses. */
export async function findLeads(opts:{category?:string,max?:number,city?:string}={}){
 const day=Math.floor((Date.now()+5.5*3600_000)/86400_000);
 const start=opts.city?Math.max(0,CITIES.findIndex(c=>c.city.toLowerCase()===String(opts.city).toLowerCase())):day%CITIES.length;
 const tried:any[]=[];let lastErr:any=null;
 for(let i=0;i<4;i++){
  const c=CITIES[(start+i)%CITIES.length];
  try{const st=await findLeadsIn(c,opts);tried.push(st);if(st.withEmail>0||opts.city)break;}
  catch(e:any){lastErr=e;tried.push({city:c.city,error:String(e?.message||e).slice(0,200)});}
 }
 if(!tried.some(t=>!t.error))throw lastErr||new Error('Lead finder failed');
 const sum=(k:string)=>tried.reduce((a,t)=>a+(t[k]||0),0);
 const cats=[...new Set(tried.filter(t=>!t.error).map(t=>t.category))].join(', ');
 return {category:`${tried.filter(t=>!t.error).map(t=>t.city).join(', ')} (${cats})`,found:sum('found'),new:sum('new'),checked:sum('checked'),withEmail:sum('withEmail'),noWebsite:sum('noWebsite'),needHelp:sum('needHelp'),goodSite:sum('goodSite'),withDm:sum('withDm'),details:tried};
}

/** Big chains have their own web teams. */
const CHAIN=/\b(domino|pizza hut|kfc|mcdonald|burger king|subway|starbucks|cafe coffee day|barista|baskin|oyo|treebo|fabhotel|taj|marriott|hyatt|radisson|novotel|ibis|lemon tree|apollo|fortis|max hospital|medplus|reliance|croma|tanishq|titan|lenskart|bata|raymond|levi|adidas|nike|puma|zudio|westside|pantaloons|kalyan jewellers|malabar gold|lakme|jawed habib|naturals|cult\.?fit|gold'?s gym|anytime fitness|delhi public school|kidzee|eurokids|allen|aakash|byju|maruti|hyundai|honda|toyota|tata motors|lic|muthoot)\b/i;
export const isChain=(name:string)=>CHAIN.test(name);

/** mode "phone" looks for businesses we can reach on WhatsApp or Instagram (sales agent). */
export async function findLeadsIn(place:{city:string,state:string,bbox:string},opts:{category?:string,max?:number,mode?:'email'|'phone'}){
 // Daily run: all categories that have a website or email. Dashboard can pick one category to scan fully.
 const cat=CATEGORIES.find(c=>c.key===opts.category)||null;
 const max=Math.min(opts.max??40,80);
 const elements=await overpass(place.bbox,cat?cat.filter:null,opts.mode==='phone'?PHONE_TAGS:EMAIL_TAGS);
 // Skip businesses we already have.
 const names=elements.map(e=>String(e.tags?.name||'').trim()).filter(Boolean);
 const existing=new Set((await Prospect.find({businessName:{$in:names}}).select('businessName').lean()).map((p:any)=>p.businessName));
 const seen=new Set<string>();
 const fresh=elements.filter(e=>{const n=String(e.tags?.name||'').trim();if(!n||seen.has(n)||e.tags.brand||e.tags['brand:wikidata']||isChain(n))return false;seen.add(n);return true;})
  .filter(e=>!existing.has(String(e.tags.name).trim()))
  // Businesses with a website or email first: those are the ones we can reach and advise.
  .sort((a,b)=>Number(Boolean(b.tags.website||b.tags['contact:website']||b.tags.email||b.tags['contact:email']))-Number(Boolean(a.tags.website||a.tags['contact:website']||a.tags.email||a.tags['contact:email'])))
  .slice(0,max);
 const stats={city:place.city,category:cat?cat.key:'all (with website or email)',found:elements.length,new:fresh.length,withEmail:0,checked:0,noWebsite:0,needHelp:0,goodSite:0,withDm:0};
 await pool(fresh,5,async(e)=>{
  const t=e.tags||{};
  const businessName=String(t.name).trim().slice(0,160);
  const rawSite=t.website||t['contact:website']||t.url||'';const website=normaliseUrl(rawSite);
  let whatsapp='',instagram=instaOf(t['contact:instagram']||t.instagram||(/instagram\.com/i.test(rawSite)?rawSite:''));
  let email=String(t.email||t['contact:email']||'').trim().toLowerCase().split(/[;,\s]/)[0];
  const phone=String([t['contact:whatsapp'],t['contact:mobile'],t.phone,t['contact:phone']].filter(Boolean).join('; ')).slice(0,80);whatsapp=mobileOf(phone,place.city);
  let emailCheck='unchecked';
  let problems:string[]=[],services:string[]=[],score=40,audit:any={},contactName='';
  if(website){
   const r=await checkSite(website);stats.checked++;
   problems=r.problems;services=r.services;score=r.score;audit={summary:r.problems.join('; '),reachable:r.reachable,blocked:r.blocked,checkedAt:new Date(),textSnippet:r.text};contactName=r.name;
   // Map data is often years old. Only an address shown on the live website counts as verified.
   if(r.emails.includes(email))emailCheck='verified';else if(r.email){email=r.email;emailCheck='verified';}else if(email)emailCheck='unverified';
   whatsapp=whatsapp||r.whatsapp;instagram=instagram||r.instagram;
  }else{
   stats.noWebsite++;
   problems=['we could not find a website listed for your business, so customers searching online may not find you'];if(email)emailCheck='unverified';
   services=['a simple, fast business website with Google Maps and WhatsApp'];score=70;
  }
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))email='';
  if(email&&emailCheck==='verified')stats.withEmail++;
  if(whatsapp||instagram)stats.withDm++;
  if(score>=NEED_THRESHOLD)stats.needHelp++;else stats.goodSite++;
  const lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;
  await Prospect.updateOne({businessName,city:place.city},{$setOnInsert:{status:'new'},$set:{
   industry:cat?cat.industry:industryOf(t),contactName,state:place.state,website,publicEmail:email,publicPhone:phone,whatsapp,instagram,emailCheck,emailCheckedAt:new Date(),
   contactSource:email?(emailCheck==='verified'?'business website':'OpenStreetMap'):'',
   sourceUrl:`https://www.openstreetmap.org/${e.type}/${e.id}`,sourceType:'osm',
   auditStatus:website?'completed':'not_started',audit:{...audit,location:lat?{lat,lon}:undefined,address:[t['addr:housenumber'],t['addr:street'],t['addr:suburb']].filter(Boolean).join(', ')},
   opportunities:problems.slice(0,8),recommendedServices:services,leadScore:score,notes:score>=NEED_THRESHOLD?'':'Website already looks good, not emailed.'
  }},{upsert:true}).catch(()=>{});
 });
 await ActivityLog.create({action:'leads_found',entity:'prospect',metadata:stats}).catch(()=>{});
 return stats;
}
