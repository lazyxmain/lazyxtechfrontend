import * as cheerio from 'cheerio';
import {env} from './config.js';
import {SEOAudit,Website,ActivityLog,AutomationSchedule,Notification} from './models.js';
import {searchConsoleConfigured,resolveProperty,diagnoseSearchConsole,submitSitemap} from './search-console.js';
import {cmsConfigured,listPosts,getPost,savePost} from './blog-cms.js';
import {google} from 'googleapis';

/**
 * SEO engine behind the "SEO Audit" page.
 * - Crawls every URL in the sitemap and checks what Google looks at on each page.
 * - Each issue comes with a plain recommendation and says whether we fix it automatically.
 * - Auto-fixes what is safe to change without a developer (blog post meta descriptions and image alt text, via GitHub).
 * - Pulls indexing status and keyword positions from Search Console when access is given.
 * - Builds an honest roadmap to #1 for the target keywords. No guarantees.
 */

const SITE=(env.SITE_URL||'https://www.lazyx.in').replace(/\/$/,'');
const UA='LazyXTechSEOAudit/2.0 (+https://www.lazyx.in)';

export const TARGETS:{keyword:string,scope:'Bhopal'|'India'|'Global',page:string,months:string}[]=[
 {keyword:'software company in bhopal',scope:'Bhopal',page:'/software-company-bhopal',months:'2-4'},
 {keyword:'top it company in bhopal',scope:'Bhopal',page:'/software-company-bhopal',months:'3-5'},
 {keyword:'web development company bhopal',scope:'Bhopal',page:'/bhopal/website-development',months:'2-4'},
 {keyword:'app development company bhopal',scope:'Bhopal',page:'/bhopal/mobile-app-development',months:'3-5'},
 {keyword:'website developer bhopal',scope:'Bhopal',page:'/bhopal/website-development',months:'2-4'},
 {keyword:'seo company bhopal',scope:'Bhopal',page:'/bhopal/seo-services',months:'3-6'},
 {keyword:'ecommerce website bhopal',scope:'Bhopal',page:'/bhopal/ecommerce-website',months:'2-4'},
 {keyword:'custom software bhopal',scope:'Bhopal',page:'/bhopal/custom-software-development',months:'2-4'},
 {keyword:'web development services india',scope:'India',page:'/web-development-services-india',months:'6-12'},
 {keyword:'shopify development company india',scope:'India',page:'/services/shopify-development',months:'6-12'},
 {keyword:'offshore development company india',scope:'Global',page:'/offshore-development-company-india',months:'9-18'},
];

type Issue={type:string,severity:'high'|'medium'|'low',url:string,detail:string,recommendation:string,auto:boolean};
type Page={url:string,status:number,ms:number,title:string,description:string,h1:number,canonical:string,noindex:boolean,ogImage:boolean,schema:number,words:number,internalLinks:number,imagesMissingAlt:number};

async function sitemapUrls(){
 try{
  const r=await fetch(SITE+'/sitemap.xml',{headers:{'user-agent':UA},signal:AbortSignal.timeout(20000)});
  const xml=await r.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].trim()).filter(u=>u.startsWith(SITE)).slice(0,80);
 }catch{return [SITE+'/'];}
}

async function checkPage(url:string):Promise<Page>{
 const t=Date.now();
 try{
  const r=await fetch(url,{headers:{'user-agent':UA,accept:'text/html'},signal:AbortSignal.timeout(20000),redirect:'follow'});
  const html=await r.text();const ms=Date.now()-t;
  const $=cheerio.load(html);
  const text=$('main').text()||$('body').text();
  return {url,status:r.status,ms,title:$('title').first().text().trim(),description:$('meta[name="description"]').attr('content')||'',h1:$('h1').length,
   canonical:$('link[rel="canonical"]').attr('href')||'',noindex:/noindex/i.test($('meta[name="robots"]').attr('content')||''),ogImage:Boolean($('meta[property="og:image"]').attr('content')),
   schema:$('script[type="application/ld+json"]').length,words:text.split(/\s+/).filter(Boolean).length,
   internalLinks:$('a[href^="/"],a[href^="'+SITE+'"]').length,imagesMissingAlt:$('img').filter((_,el)=>$(el).attr('alt')===undefined).length};
 }catch{return {url,status:0,ms:Date.now()-t,title:'',description:'',h1:0,canonical:'',noindex:false,ogImage:false,schema:0,words:0,internalLinks:0,imagesMissingAlt:0};}
}

function issuesFor(p:Page):Issue[]{
 const out:Issue[]=[];const isBlog=p.url.includes('/blog/');
 const add=(type:string,severity:Issue['severity'],detail:string,recommendation:string,auto=false)=>out.push({type,severity,url:p.url,detail,recommendation,auto});
 if(p.status===0||p.status>=400){add('page_error','high',`Page returned ${p.status||'no response'}`,'Fix or remove this URL from the sitemap so Google does not waste crawl budget on it.');return out;}
 if(p.noindex)add('noindex','high','Page tells Google not to index it','Remove the noindex tag if this page should rank.');
 if(!p.title)add('missing_title','high','No <title>','Add a unique title with the main keyword near the start (50-60 characters).');
 else if(p.title.length>65)add('long_title','low',`Title is ${p.title.length} characters`,'Shorten to about 60 characters so Google does not cut it off.');
 else if(p.title.length<25)add('short_title','low',`Title is only ${p.title.length} characters`,'Use a more descriptive title with the keyword and the brand.');
 if(!p.description)add('missing_description','medium','No meta description','Write a 120-155 character description that sells the click.',isBlog);
 else if(p.description.length>165)add('long_description','low',`Description is ${p.description.length} characters`,'Trim to about 155 characters.',isBlog);
 else if(p.description.length<70)add('short_description','low',`Description is ${p.description.length} characters`,'Expand to 120-155 characters with a clear benefit.');
 if(p.h1!==1)add('h1_count','medium',`${p.h1} H1 headings`,'Use exactly one H1 that states what the page is about.');
 if(!p.canonical)add('missing_canonical','medium','No canonical URL','Add a canonical link so Google knows the preferred URL.');
 if(!p.ogImage)add('missing_og_image','low','No social share image','Add an og:image so shares on WhatsApp/LinkedIn show a preview.');
 if(!p.schema)add('missing_schema','low','No structured data','Add JSON-LD (Service, FAQ, Article or Breadcrumb) to win rich results.');
 if(p.imagesMissingAlt)add('missing_alt','low',`${p.imagesMissingAlt} image(s) without alt text`,'Describe each image in its alt text.',isBlog);
 if(p.words<300&&!/\/(contact|pricing)$/.test(p.url))add('thin_content','medium',`Only about ${p.words} words`,'Pages that rank usually answer the question fully. Add useful detail, FAQs and examples.');
 if(p.ms>2500)add('slow_response','medium',`Server took ${(p.ms/1000).toFixed(1)}s`,'Cache the page or reduce server work; aim for under 1 second.');
 return out;
}

/** Safe automatic fixes on blog posts through GitHub: meta description length and image alt text. */
async function autoFix(pages:Page[]){
 const fixes:{url:string,what:string}[]=[];
 if(!cmsConfigured())return fixes;
 const posts=await listPosts().catch(()=>[] as any[]);
 for(const post of posts){
  const page=pages.find(p=>p.url.endsWith('/blog/'+post.slug));if(!page)continue;
  const changes:any={};const what:string[]=[];
  const d=String(post.description||'');
  if(d.length>165){const cut=d.slice(0,155);changes.description=cut.slice(0,cut.lastIndexOf(' ')).replace(/[,;:]$/,'')+'.';what.push(`meta description shortened from ${d.length} to ${changes.description.length} characters`);}
  else if(!d){const full=await getPost(post.file);const para=full.body.split(/\n\s*\n/).map((x:string)=>x.replace(/[#*_>`\[\]]/g,'').trim()).find((x:string)=>x.length>80)||'';if(para){const cut=para.slice(0,152);changes.description=cut.slice(0,cut.lastIndexOf(' '))+'.';what.push('meta description added from the first paragraph');}}
  if(page.imagesMissingAlt){
   const full=await getPost(post.file);
   const body=full.body.replace(/!\[\]\(([^)]+)\)/g,(_:string,src:string)=>`![${String(post.title).replace(/[\[\]]/g,'')}](${src})`);
   if(body!==full.body){changes.body=body;what.push('alt text added to images');}
  }
  if(!what.length)continue;
  try{await savePost(post.file,changes);fixes.push({url:page.url,what:what.join(', ')});
   await ActivityLog.create({action:'seo_autofix',entity:'blog',metadata:{url:page.url,what:what.join(', '),at:new Date()}});}catch{}
 }
 return fixes;
}

function gscClient(){
 const credentials=JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
 return google.searchconsole({version:'v1',auth:new google.auth.GoogleAuth({credentials,scopes:['https://www.googleapis.com/auth/webmasters']})});
}

/** Indexing status (URL Inspection API) and keyword positions (Search Analytics), when Google access is given. */
async function googleData(urls:string[]){
 if(!searchConsoleConfigured())return {connected:false,problem:'not_configured',message:'Search Console is not connected yet.',indexing:[],keywords:[]};
 let prop:any;try{prop=await resolveProperty();}catch(e){const d=diagnoseSearchConsole(e);return {connected:false,problem:d.code,message:d.message,fixUrl:d.fixUrl,indexing:[],keywords:[]};}
 const client=gscClient();
 const important=[SITE+'/',...TARGETS.map(t=>SITE+t.page)].filter((u,i,a)=>a.indexOf(u)===i);
 const blog=urls.filter(u=>u.includes('/blog/')).slice(0,8);
 const indexing:any[]=[];
 for(const u of [...important,...blog].slice(0,20)){
  try{const r=await client.urlInspection.index.inspect({requestBody:{inspectionUrl:u,siteUrl:prop.url}});
   const s:any=r.data.inspectionResult?.indexStatusResult||{};
   indexing.push({url:u,verdict:s.verdict||'',coverage:s.coverageState||'',lastCrawl:s.lastCrawlTime||null,indexed:s.verdict==='PASS'});
  }catch(e:any){indexing.push({url:u,verdict:'',coverage:'Could not check: '+String(e?.message||e).slice(0,80),indexed:false});}
 }
 let sitemap='';try{await submitSitemap();sitemap='submitted';}catch(e){sitemap='not submitted ('+diagnoseSearchConsole(e).code+')';}
 const end=new Date();end.setDate(end.getDate()-2);const start=new Date(end);start.setDate(start.getDate()-27);
 const f=(d:Date)=>d.toISOString().slice(0,10);
 let rows:any[]=[];
 try{rows=(await client.searchanalytics.query({siteUrl:prop.url,requestBody:{startDate:f(start),endDate:f(end),dimensions:['query'],rowLimit:1000}})).data.rows||[];}catch{}
 const keywords=TARGETS.map(t=>{
  const words=t.keyword.split(' ').filter(w=>!['in','company','top'].includes(w));
  const match=rows.filter((r:any)=>{const q=String(r.keys?.[0]||'').toLowerCase();return words.every(w=>q.includes(w));}).sort((a:any,b:any)=>b.impressions-a.impressions)[0];
  return {keyword:t.keyword,position:match?Math.round(match.position*10)/10:null,impressions:match?.impressions||0,clicks:match?.clicks||0,matchedQuery:match?.keys?.[0]||''};
 });
 return {connected:true,property:prop.url,sitemap,indexing,keywords};
}

/** Realistic time to #1 from the current position. Estimates only. */
function eta(position:number|null,base:string){
 if(position==null)return `${base} months (not ranking yet)`;
 if(position<=1.5)return 'At #1, now hold it';
 if(position<=3)return '2-6 weeks';
 if(position<=10)return '1-3 months';
 if(position<=20)return '2-4 months';
 return `${base} months`;
}

export async function runSeoAudit(trigger:'dashboard'|'daily'='daily'){
 const startedAt=new Date();
 await AutomationSchedule.updateOne({key:'technical-seo-daily'},{$set:{label:'Daily SEO audit, auto-fix and indexing check',cron:'11 4 * * *',lastStartedAt:startedAt,lastStatus:'running'}},{upsert:true});
 try{
  const urls=await sitemapUrls();
  const pages:Page[]=[];
  for(let i=0;i<urls.length;i+=6)pages.push(...await Promise.all(urls.slice(i,i+6).map(checkPage)));
  const fixes=await autoFix(pages);
  // Pages fixed just now: re-check so the score reflects the fix once the site redeploys (next run).
  const issues=pages.flatMap(issuesFor);
  const score=Math.max(0,Math.round(100-issues.filter(x=>x.severity==='high').length*8-issues.filter(x=>x.severity==='medium').length*3-issues.filter(x=>x.severity==='low').length*0.5));
  const g:any=await googleData(urls).catch((e:any)=>({connected:false,message:String(e?.message||e),indexing:[],keywords:[]}));
  const posts=cmsConfigured()?await listPosts().catch(()=>[] as any[]):[];
  const keywords=TARGETS.map(t=>{const k=(g.keywords||[]).find((x:any)=>x.keyword===t.keyword)||{};return {...t,position:k.position??null,impressions:k.impressions||0,clicks:k.clicks||0,matchedQuery:k.matchedQuery||'',eta:eta(k.position??null,t.months)};});
  const summary={trigger,site:SITE,totalPages:pages.length,avgResponseMs:Math.round(pages.reduce((a,p)=>a+p.ms,0)/Math.max(1,pages.length)),pages,
   google:g,keywords,fixes,blogPosts:posts.filter((p:any)=>p.published).length,
   autoTasks:[
    {task:'Daily blog post (global topics)',status:'on',detail:'New SEO article every morning'},
    {task:'Bing / Yandex IndexNow ping',status:'on',detail:'All sitemap URLs submitted daily'},
    {task:'Sitemap submit to Google',status:g.connected?(String(g.sitemap).startsWith('submitted')?'on':'needs owner access'):'waiting for Search Console access',detail:String(g.sitemap||'')},
    {task:'Blog meta + image alt auto-fix',status:cmsConfigured()?'on':'needs GITHUB_TOKEN',detail:`${fixes.length} fix(es) this run`},
    {task:'Indexing check (URL Inspection)',status:g.connected?'on':'waiting for Search Console access',detail:g.connected?`${(g.indexing||[]).filter((x:any)=>x.indexed).length}/${(g.indexing||[]).length} key pages indexed`:''},
   ]};
  const website=await Website.findOne({active:true}).lean();
  const audit=await SEOAudit.create({websiteId:(website as any)?._id,startedAt,completedAt:new Date(),score,summary,issues});
  await AutomationSchedule.updateOne({key:'technical-seo-daily'},{$set:{lastRunAt:new Date(),lastStatus:'success',lastError:null}},{upsert:true});
  await Notification.create({type:'seo_audit',title:'SEO audit completed',message:`Score ${score}/100, ${issues.length} issue(s) on ${pages.length} page(s), ${fixes.length} auto-fix(es).`}).catch(()=>{});
  return audit.toObject();
 }catch(e:any){
  await AutomationSchedule.updateOne({key:'technical-seo-daily'},{$set:{lastRunAt:new Date(),lastStatus:'error',lastError:String(e?.message||e).slice(0,300)}},{upsert:true});
  throw e;
 }
}

/** Fix history for the dashboard: automatic fixes plus the ones we made in code. */
export async function fixHistory(){
 const auto=(await ActivityLog.find({action:'seo_autofix'}).sort({createdAt:-1}).limit(40).lean()).map((x:any)=>({date:x.createdAt,by:'Auto-fix bot',url:x.metadata?.url,what:x.metadata?.what}));
 return [...auto,...CODE_FIXES].sort((a:any,b:any)=>String(b.date).localeCompare(String(a.date)));
}

/** Fixes made by hand in the site code (kept here so the dashboard shows the full story). */
const CODE_FIXES=[
 {date:'2026-12-24',by:'Code update',url:SITE+'/software-company-bhopal',what:'Five new Bhopal pages (websites, apps, online stores, SEO, custom software) with prices, FAQs and schema, linked from the footer, services and blog'},
 {date:'2026-12-03',by:'Code update',url:SITE+'/about',what:'More useful text on About, Services, Case Studies and Blog pages (they were too thin for Google)'},
 {date:'2026-12-03',by:'Code update',url:SITE+'/software-company-bhopal',what:'Title shortened to "Top Software Company in Bhopal" so Google shows it in full'},
 {date:'2026-12-03',by:'Code update',url:SITE+'/offshore-development-company-india',what:'New page for US, UK, UAE and Australia clients with Service and FAQ schema'},
 {date:'2026-12-03',by:'Code update',url:SITE+'/llms.txt',what:'llms.txt added so AI search tools can understand and cite the site'},
 {date:'2026-12-03',by:'Code update',url:SITE+'/sitemap.xml',what:'Daily IndexNow ping and automatic Google sitemap submission'},
 {date:'2026-12-03',by:'Code update',url:SITE+'/software-company-bhopal',what:'Target keywords "top IT company in Bhopal" and "best software company in Bhopal" added'},
 {date:'2026-12-02',by:'Code update',url:SITE+'/about',what:'Proper H1 and share image on About, Pricing and Contact'},
 {date:'2026-12-02',by:'Code update',url:SITE+'/case-studies',what:'Separate detail page for each case study with CreativeWork and Breadcrumb schema'},
 {date:'2026-12-02',by:'Code update',url:SITE+'/',what:'Security headers (HSTS, nosniff, frame and referrer policy)'},
 {date:'2026-12-02',by:'Code update',url:SITE+'/blog',what:'Long blog titles fixed so Google does not cut them off'},
 {date:'2026-12-02',by:'Code update',url:SITE+'/',what:'New logo, favicon and Open Graph image'},
 {date:'2026-12-02',by:'Code update',url:SITE+'/',what:'Schema changed to a service-area business (no fake office address)'},
];

/** What still has to happen to reach #1, split by who does it. */
export function roadmap(latest:any){
 const g=latest?.summary?.google||{};const posts=latest?.summary?.blogPosts||0;
 return [
  {phase:'1. Get found (week 1-2)',items:[
   {item:'Search Console connected and sitemap submitted',done:Boolean(g.connected&&String(g.sitemap).startsWith('submitted')),who:'You (one-time access)'},
   {item:'Google Business Profile as a service-area business (Bhopal)',done:null,who:'You'},
   {item:'Key pages indexed by Google',done:g.connected?(g.indexing||[]).filter((x:any)=>x.indexed).length>=3:false,who:'Automatic'},
  ]},
  {phase:'2. Local trust (month 1-3)',items:[
   {item:'10+ Google reviews from real clients',done:null,who:'You'},
   {item:'Same name, phone and website on JustDial, IndiaMART, Clutch, GoodFirms',done:null,who:'You'},
   {item:`30+ helpful blog posts (now ${posts})`,done:posts>=30,who:'Automatic (daily)'},
  ]},
  {phase:'3. Authority (month 3-6)',items:[
   {item:'Links from other sites (directories, guest posts, client sites "built by LazyXTech")',done:null,who:'You + us'},
   {item:'Case studies and pages updated with real results as they come',done:null,who:'Us'},
  ]},
  {phase:'4. India and global (month 6-12+)',items:[
   {item:'Service pages ranking in India-wide searches',done:null,who:'Automatic + content'},
   {item:'Offshore page ranking for US/UK/UAE searches',done:null,who:'Automatic + content'},
  ]},
 ];
}
