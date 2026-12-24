import {google} from 'googleapis';
import {env} from './config.js';
import {SeoRankDay,Setting,ActivityLog} from './models.js';
import {searchConsoleConfigured,resolveProperty,getTrackedRankings} from './search-console.js';
import {cmsConfigured,listPosts,readTopics,addTopic} from './blog-cms.js';

/**
 * SEO agent: runs every morning after the audit (seo-daily.yml). Free: Search Console API + our own data.
 * 1. Saves today's Google position for every target keyword, so the dashboard shows the trend.
 * 2. Finds keyword gaps from real searches: what to improve, and what has no page yet.
 * 3. Queues a blog topic for a real search we do not cover (the daily blog writes it).
 * 4. Prepares two Google Business Profile posts a week to copy and paste.
 * 5. Checks that saved directory listings are live and show our website or phone.
 */
const SITE=(env.SITE_URL||'https://www.lazyx.in').replace(/\/$/,'');
const STATE='seo_agent';

type Row={query:string,page:string,clicks:number,impressions:number,position:number};
export type Gap={kind:'push'|'click'|'wrong_page',query:string,page:string,want?:string,position:number,impressions:number,clicks:number,action:string};

/** The page that should rank for a Bhopal search. */
export function pageForQuery(query:string){
 const q=query.toLowerCase();if(!q.includes('bhopal'))return '';
 if(/\b(seo|google|digital marketing)\b/.test(q))return '/bhopal/seo-services';
 if(/\b(apps?|android|ios|iphone|mobile)\b/.test(q))return '/bhopal/mobile-app-development';
 if(/\b(e-?commerce|shopify|woocommerce|online store)\b/.test(q))return '/bhopal/ecommerce-website';
 if(/\b(custom software|crm|erp|hrm|billing|payroll|management (software|system))\b/.test(q))return '/bhopal/custom-software-development';
 if(/\b(web|website|websites|wordpress)\b/.test(q))return '/bhopal/website-development';
 if(/\b(it|software|tech|technology)\b/.test(q))return '/software-company-bhopal';
 return '';
}

const path=(u:string)=>u.replace(/^https?:\/\/(www\.)?lazyx\.in/,'').split(/[?#]/)[0].replace(/\/$/,'')||'/';
const BRAND=/lazy\s?x|lazyx/i;

/** Turns Search Console rows (query + page) into a short to-do list. */
export function findGaps(rows:Row[]):Gap[]{
 const byQuery=new Map<string,Row[]>();
 for(const r of rows)if(!BRAND.test(r.query))byQuery.set(r.query,[...(byQuery.get(r.query)||[]),r]);
 const out:Gap[]=[];
 for(const [query,list] of byQuery){
  const top=[...list].sort((a,b)=>b.impressions-a.impressions)[0];
  const impressions=list.reduce((n,r)=>n+r.impressions,0),clicks=list.reduce((n,r)=>n+r.clicks,0);
  const page=path(top.page),want=pageForQuery(query);
  const base={query,page,position:Math.round(top.position*10)/10,impressions,clicks};
  // Blog posts may rank for a question; only flag them for "company/service" style searches.
  if(want&&page!==want&&page!=='/'&&/compan|agency|service|developer|designer|firm/.test(query))out.push({...base,kind:'wrong_page',want,action:`Google shows ${page}. Link from it to ${want} so the service page ranks.`});
  else if(top.position<=5&&impressions>=30&&clicks/impressions<0.02)out.push({...base,kind:'click',action:'Good position but few clicks. Make the title and description more inviting.'});
  else if(top.position>3&&top.position<=20&&impressions>=3)out.push({...base,kind:'push',action:top.position<=10?'On page one. Add detail, FAQs and internal links to reach the top 3.':'Just off page one. Add a section that answers this search, and links from related posts.'});
 }
 return out.sort((a,b)=>b.impressions-a.impressions).slice(0,25);
}

// Every word of a search must be in this list before it can become a blog topic. That keeps other
// companies' names, people and odd text out of our blog.
const WORDS=new Set('a an and android app apps best billing booking build business cafe cheap clinic coaching company companies cost crm custom design designer designing developer developers development doctor ecommerce erp for freelance freelancer gym hire hospital hotel how hrm in india institute ios it local make management maps mobile much near me nextjs of online payroll pos price pricing rank react real estate redesign restaurant salon school seo service services shop shopify small software startup startups store system technical the to top web website websites what wordpress vs which with bhopal indore'.split(' '));
const CORE=/\b(websites?|web|apps?|software|seo|shopify|wordpress|ecommerce|crm|erp|hrm|pos)\b/;
const norm=(s:string)=>s.toLowerCase().replace(/e-commerce/g,'ecommerce').replace(/[^a-z0-9]+/g,' ').trim();

/** A real search with no article or topic for it yet, or null. */
export function pickTopicFromSearches(rows:Row[],covered:string[]){
 const have=covered.map(norm);
 const totals=new Map<string,{impressions:number,best:number}>();
 for(const r of rows){const q=norm(r.query);const t=totals.get(q)||{impressions:0,best:999};t.impressions+=r.impressions;t.best=Math.min(t.best,r.position);totals.set(q,t);}
 const list=[...totals].filter(([q,t])=>{
  const w=q.split(' ');
  return t.impressions>=5&&t.best>10&&w.length>=3&&w.length<=9&&CORE.test(q)&&w.every(x=>WORDS.has(x))&&!pageForQuery(q)
   &&!have.some(h=>w.filter(x=>x.length>3).every(x=>h.includes(x)));
 }).sort((a,b)=>b[1].impressions-a[1].impressions);
 if(!list.length)return null;
 const keyword=list[0][0];
 return {keyword,idea:`Answer what people want when they search "${keyword}": what is involved, typical cost range, mistakes to avoid and how to choose`,local:/bhopal|indore/.test(keyword)};
}

/** Posts for Google Business Profile. Two are due each week; the list repeats after about 6 weeks. */
const GMB:{id:string,title:string,text:string,page:string,button:string}[]=[
 {id:'website',title:'Website from ₹14,999',text:'Need a website for your business in Bhopal? Our starter website includes up to 5 pages, mobile design, a contact form, a WhatsApp button and basic SEO. You get the scope and price in writing before work starts, and the domain stays in your name.',page:'/bhopal/website-development',button:'Learn more'},
 {id:'maps',title:'Not showing on Google Maps?',text:'The usual reasons: the wrong main category, details that do not match your website, or very few reviews. Send us your business name on WhatsApp and we will tell you which one it is.',page:'/bhopal/seo-services',button:'Learn more'},
 {id:'app',title:'App or website: which one do you need?',text:'If the same people will use it every week, an app makes sense. If most visitors come once to check your price or location, a good mobile website is enough and costs less. Ask us and we will tell you honestly.',page:'/bhopal/mobile-app-development',button:'Learn more'},
 {id:'store',title:'Sell online from Bhopal',text:'We set up Shopify and WooCommerce stores with UPI, cards, cash on delivery, courier rates and GST settings. We also train you to add products and manage orders yourself.',page:'/bhopal/ecommerce-website',button:'Learn more'},
 {id:'software',title:'Still running on registers and Excel?',text:'We build software for attendance, payroll, bookings, billing and enquiries. Start with the one process that wastes the most time and add more only if it helps.',page:'/bhopal/custom-software-development',button:'Learn more'},
 {id:'coaching',title:'Websites for coaching institutes',text:'Parents want to see courses, fees, batch timings and results before they call. We build coaching websites with an admission enquiry form that reaches your phone.',page:'/bhopal/website-development',button:'Learn more'},
 {id:'support',title:'6 months of support after launch',text:'A website needs small changes after it goes live. Our business website, store and app projects include 6 months of support for fixes, updates and small edits.',page:'/pricing',button:'Learn more'},
 {id:'clinic',title:'Websites for clinics and doctors',text:'Timings, treatments in simple words, directions and an appointment request on one fast page. That is what most patients look for on their phone.',page:'/bhopal/website-development',button:'Learn more'},
 {id:'work',title:'See our live work',text:'HR software, hotel management, an education platform and a website for a US medical expert group. Open them and try them yourself.',page:'/projects',button:'Learn more'},
 {id:'quote',title:'Free written quote',text:'Tell us what you want to build. We reply within one working day with questions or a written quote that lists pages, features, price and dates.',page:'/contact',button:'Get quote'},
 {id:'own',title:'Is your domain in your name?',text:'Many businesses find out too late that their developer owns their domain or hosting. Check yours today. With us, the domain, hosting, code and Google accounts are always yours.',page:'/software-company-bhopal',button:'Learn more'},
];
export function weekNumber(d=new Date()){return Math.floor((d.getTime()+5.5*3600_000+3*86400_000)/(7*86400_000));} // Monday to Sunday, IST
const utm=(p:string)=>`${SITE}${p}?utm_source=google&utm_medium=organic&utm_campaign=gbp_post`;
function gmbPosts(posts:any[],done:Record<string,string>){
 const w=weekNumber();
 const due=[0,1].map(i=>GMB[(w*2+i)%GMB.length]).map(p=>({key:`w${w}_${p.id}`,title:p.title,text:p.text,link:utm(p.page),button:p.button}));
 const latest=posts.filter(p=>p.published&&/bhopal/i.test(p.title))[0]||posts.filter(p=>p.published)[0];
 if(latest)due.push({key:`w${w}_blog`,title:'New on our blog',text:`${latest.title}. ${latest.description||''}`.trim().slice(0,1400),link:utm('/blog/'+latest.slug),button:'Learn more'});
 return due.map(p=>({...p,postedAt:done[p.key]||null}));
}

/** Where our business details should appear. `otp`: only Tarun can finish it, because a code goes to the phone. */
export const LISTINGS:{key:string,name:string,url:string,hosts:string[],otp:boolean,priority:1|2|3,why:string,note:string}[]=[
 {key:'google',name:'Google Business Profile',url:'https://business.google.com/',hosts:['google.com','goo.gl','g.page'],otp:true,priority:1,why:'Decides the Google Maps results for Bhopal',note:'Add phone, photos and hours Mon to Sat 10 to 7, then ask real clients for reviews.'},
 {key:'bing',name:'Bing Places',url:'https://www.bingplaces.com/',hosts:['bing.com','bingplaces.com'],otp:false,priority:1,why:'Bing and Copilot answers',note:'Sign in and choose Import from Google Business Profile.'},
 {key:'justdial',name:'JustDial',url:'https://www.justdial.com/Free-Listing',hosts:['justdial.com','jsdl.in'],otp:true,priority:1,why:'Often ranks for "company in Bhopal" searches',note:'Take the free listing only. Their sales team will call; paid plans are not needed now.'},
 {key:'indiamart',name:'IndiaMART',url:'https://seller.indiamart.com/',hosts:['indiamart.com'],otp:true,priority:1,why:'Its Bhopal pages show up for website development searches',note:'Free seller profile. Add 5 services with the same prices as our site.'},
 {key:'goodfirms',name:'GoodFirms',url:'https://www.goodfirms.co/',hosts:['goodfirms.co'],otp:false,priority:1,why:'Has its own "Bhopal" company lists',note:'Click Get Listed. Choose web, app and e-commerce development, location Bhopal.'},
 {key:'clutch',name:'Clutch',url:'https://help.clutch.co/en/knowledge/get-listed-on-clutch',hosts:['clutch.co'],otp:false,priority:2,why:'Global clients check it',note:'Free profile. Sign-in is with LinkedIn or work email.'},
 {key:'designrush',name:'DesignRush',url:'https://www.designrush.com/agency-signup',hosts:['designrush.com'],otp:false,priority:2,why:'Global agency directory',note:'Free basic listing. Skip the paid placement.'},
 {key:'techbehemoths',name:'TechBehemoths',url:'https://techbehemoths.com/',hosts:['techbehemoths.com'],otp:false,priority:2,why:'Global IT company directory',note:'Free company profile.'},
 {key:'linkedin',name:'LinkedIn company page',url:'https://www.linkedin.com/company/setup/new/',hosts:['linkedin.com'],otp:false,priority:2,why:'Helps Google connect the brand name to us',note:'Use the exact name LazyXTech and the website www.lazyx.in.'},
 {key:'facebook',name:'Facebook page',url:'https://www.facebook.com/pages/create/',hosts:['facebook.com','fb.com'],otp:false,priority:2,why:'Same details in one more trusted place, needed for ads too',note:'Agency page only, never the personal profile.'},
 {key:'sulekha',name:'Sulekha',url:'https://www.sulekha.com/',hosts:['sulekha.com'],otp:true,priority:3,why:'Local service directory',note:'Free listing only. Leads are paid.'},
 {key:'apple',name:'Apple Business Connect',url:'https://businessconnect.apple.com/',hosts:['apple.com','apple.co'],otp:true,priority:3,why:'Apple Maps and Siri',note:'May ask for documents. Do it last.'},
];
export const LISTING_STATUS=['todo','submitted','live','skip'];

function listingUrl(key:string,raw:string){
 const l=LISTINGS.find(x=>x.key===key);if(!l||!raw)return '';
 let u:URL;try{u=new URL(raw);}catch{throw new Error('Paste the full link of the listing, starting with https://');}
 const host=u.hostname.toLowerCase();
 if(u.protocol!=='https:'||u.port||u.username||!l.hosts.some(h=>host===h||host.endsWith('.'+h)))throw new Error(`This link is not from ${l.name}.`);
 return u.toString().slice(0,500);
}

async function state(){return ((await Setting.findOne({key:STATE}).lean()) as any)?.value||{};}

export async function setListing(key:string,body:any){
 if(!LISTINGS.some(l=>l.key===key))throw new Error('Unknown listing.');
 const status=String(body?.status||'todo');if(!LISTING_STATUS.includes(status))throw new Error('Unknown status.');
 const url=listingUrl(key,String(body?.url||'').trim());
 await Setting.updateOne({key:STATE},{$set:{[`value.listings.${key}`]:{status,url,updatedAt:new Date()}}},{upsert:true});
 return {ok:true};
}
export async function markGmbPost(key:string,posted:boolean){
 if(!/^w\d{1,6}_[a-z]{1,20}$/.test(key))throw new Error('Unknown post.');
 await Setting.updateOne({key:STATE},posted?{$set:{[`value.gmbDone.${key}`]:new Date().toISOString()}}:{$unset:{[`value.gmbDone.${key}`]:1}},{upsert:true});
 return {ok:true};
}

async function checkListings(saved:Record<string,any>){
 const out:Record<string,{result:string,at:string}>={};
 await Promise.all(Object.entries(saved).filter(([,v])=>v?.url&&v.status!=='skip').map(async([key,v])=>{
  let result='blocked';
  try{
   const r=await fetch(listingUrl(key,v.url),{headers:{'user-agent':'Mozilla/5.0 (compatible; LazyXTechSEO/2.0; +https://www.lazyx.in)'},signal:AbortSignal.timeout(20000)});
   if(r.status===404||r.status===410)result='missing';
   else if(r.ok){const t=await r.text();result=/lazyx\.in|95163\s?66990/i.test(t)?'ok':'no_details';}
  }catch{}
  out[key]={result,at:new Date().toISOString()};
 }));
 return out;
}

async function searchRows():Promise<Row[]>{
 const auth=new google.auth.GoogleAuth({credentials:JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON),scopes:['https://www.googleapis.com/auth/webmasters.readonly']});
 const end=new Date();end.setDate(end.getDate()-2);const start=new Date(end);start.setDate(start.getDate()-27);
 const f=(d:Date)=>d.toISOString().slice(0,10);
 const r=await google.searchconsole({version:'v1',auth}).searchanalytics.query({siteUrl:(await resolveProperty()).url,requestBody:{startDate:f(start),endDate:f(end),dimensions:['query','page'],rowLimit:5000}});
 return (r.data.rows||[]).map(x=>({query:x.keys?.[0]||'',page:x.keys?.[1]||'',clicks:x.clicks||0,impressions:x.impressions||0,position:x.position||0}));
}

/** One step failing must not stop the others; the dashboard shows what failed. */
export async function runSeoAgent(){
 const errors:string[]=[];const step=async<T>(name:string,fn:()=>Promise<T>)=>{try{return await fn();}catch(e:any){errors.push(`${name}: ${String(e?.message||e).slice(0,160)}`);return null;}};
 const day=new Date(Date.now()+5.5*3600_000).toISOString().slice(0,10);
 let gaps:Gap[]=[],ranking=0,topicAdded='';
 if(!searchConsoleConfigured())errors.push('Search Console is not connected.');
 else{
  await step('Positions',async()=>{
   const rows=(await getTrackedRankings(28)).map(r=>({keyword:r.keyword,group:r.group,position:r.position,impressions:r.impressions,clicks:r.clicks}));
   ranking=rows.filter(r=>r.position!=null).length;
   await SeoRankDay.updateOne({day},{$set:{rows}},{upsert:true});
  });
  const rows=await step('Searches',searchRows);
  if(rows){
   gaps=findGaps(rows);
   if(cmsConfigured())await step('Blog topic',async()=>{
    const [topics,posts]=await Promise.all([readTopics(),listPosts()]);
    const used=new Set(posts.map((p:any)=>String(p.topicKey||'').toLowerCase()));
    // At most two waiting at a time, so planned topics still get written.
    if(topics.filter((t:any)=>t.source==='search'&&!used.has(String(t.keyword).toLowerCase())).length>=2)return;
    const t=pickTopicFromSearches(rows,[...topics.map((x:any)=>`${x.keyword} ${x.idea}`),...posts.map((p:any)=>p.title)]);
    if(!t)return;
    await addTopic({...t,source:'search'});topicAdded=t.keyword;
    await ActivityLog.create({action:'seo_autofix',entity:'blog',metadata:{url:SITE+'/blog',what:`New blog topic from a real Google search: "${t.keyword}"`,at:new Date()}});
   });
  }
 }
 const s=await state();
 const checks=await step('Listings',()=>checkListings(s.listings||{}))||s.checks||{};
 const last={at:new Date().toISOString(),errors,gaps,ranking,topicAdded};
 await Setting.updateOne({key:STATE},{$set:{'value.last':last,'value.checks':checks}},{upsert:true});
 return last;
}

export async function seoAgentView(){
 const [s,history,posts]=await Promise.all([state(),SeoRankDay.find().sort({day:-1}).limit(90).lean(),cmsConfigured()?listPosts().catch(()=>[] as any[]):[]]);
 return {
  last:s.last||null,
  history:(history as any[]).reverse().map(h=>({day:h.day,rows:h.rows})),
  gmb:gmbPosts(posts as any[],s.gmbDone||{}),
  listings:LISTINGS.map(({hosts,...l})=>({...l,status:s.listings?.[l.key]?.status||'todo',link:s.listings?.[l.key]?.url||'',check:s.checks?.[l.key]||null})),
 };
}
