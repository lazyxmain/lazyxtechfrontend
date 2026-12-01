import cron from 'node-cron';
import {connectDb} from './db.js';
import {AutomationSchedule,Website,SEOAudit,Notification,Blog,Competitor,Keyword} from './models.js';
import {crawl} from './seo.js';
import {getSearchConsoleSummary,searchConsoleConfigured} from './search-console.js';
import {env} from './config.js';
import {generateArticle} from './ai.js';

await connectDb();

const schedules=[
 {key:'technical-seo-daily',label:'Daily technical SEO crawl',cron:'0 2 * * *'},
 {key:'gsc-daily',label:'Google Search Console sync',cron:'30 2 * * *'},
 {key:'keyword-discovery-weekly',label:'1000+ local/service keyword discovery',cron:'0 2 * * 0'},
 {key:'competitor-weekly',label:'Weekly competitor review',cron:'0 3 * * 1'},
 {key:'blog-every-3-days',label:'AI SEO content publishing',cron:'0 4 */3 * *'}
];

const serviceSeeds=[
 'software development','software development company','software company','web development','web development company',
 'website development','website development company','app development','app development company','mobile app development',
 'custom software development','custom web application development','web application development','SaaS development',
 'React development','React development company','Next.js development','Next.js development company','Node.js development',
 'Node.js development company','WordPress development','WordPress development company','Shopify development',
 'Shopify development company','ecommerce development','ecommerce website development','REST API development',
 'API development company','UI UX development','frontend development','backend development','full stack development',
 'digital transformation','SEO company','SEO services','technical SEO services','local SEO company','SEO agency'
];

const locations=['Bhopal','Madhya Pradesh','Indore','Jabalpur','Gwalior','Ujjain','India'];
const commercialModifiers=['company','agency','services','developer','developers','experts','team','consultant','consultants','provider','solutions','firm'];
const intentModifiers=['best','top','professional','affordable','reliable','trusted','leading','experienced','local','near me','for startups','for small business','for ecommerce','for businesses'];
const actionModifiers=['pricing','cost','price','quotation','hire','hire a developer','development partner','services','solutions'];

const badBrandTerms=['lazyx','lazy x','lazy apparel','lazy brand','lazy cloth','lazy clothing','lazytech'];

async function heartbeat(){await AutomationSchedule.updateOne({key:'worker-heartbeat'},{$set:{lastRunAt:new Date(),lastStatus:'success',label:'Worker heartbeat'}},{upsert:true});}

async function execute(key:string,task:()=>Promise<void>){
 await AutomationSchedule.updateOne({key},{$set:{lastStartedAt:new Date(),lastStatus:'running',lastError:null}},{upsert:true});
 try{await task();await AutomationSchedule.updateOne({key},{$set:{lastRunAt:new Date(),lastStatus:'success',lastError:null}},{upsert:true});}
 catch(error:any){console.error('[worker]',key,error);await AutomationSchedule.updateOne({key},{$set:{lastRunAt:new Date(),lastStatus:'error',lastError:String(error?.message||error)}},{upsert:true});await Notification.create({type:'automation_error',title:'Automation failed',message:key+': '+String(error?.message||error)});}
}

async function technicalAudit(){
 const website=await Website.findOne({active:true});if(!website)throw new Error('No active website configured in the dashboard.');
 const result=await crawl(website.url);const issues:any[]=[];
 for(const page of result.pages||[]){if(!page.title)issues.push({type:'missing_title',severity:'high',url:page.url});if(!page.description)issues.push({type:'missing_meta_description',severity:'medium',url:page.url});if(page.h1!==1)issues.push({type:'h1_count',severity:'medium',url:page.url,details:{count:page.h1}});if(page.imagesMissingAlt)issues.push({type:'missing_alt',severity:'low',url:page.url,details:{count:page.imagesMissingAlt}});if(page.status>=400||page.status===0)issues.push({type:'http_status',severity:'high',url:page.url,details:{status:page.status}});}
 const score=Math.max(0,100-issues.filter(x=>x.severity==='high').length*10-issues.filter(x=>x.severity==='medium').length*5-issues.filter(x=>x.severity==='low').length*2);
 await SEOAudit.create({websiteId:website._id,startedAt:new Date(),completedAt:new Date(),score,summary:result,issues});
 await Notification.create({type:'seo_audit',title:'Daily SEO audit completed',message:`Technical SEO score: ${score}/100. ${issues.length} issue(s) detected.`,metadata:{score,issues:issues.length}});
}

async function syncSearchConsole(){
 if(!searchConsoleConfigured())return;
 const summary:any=await getSearchConsoleSummary(28);
 const rows=[...(summary.queries||[]),...(summary.opportunities||[])];
 for(const row of rows){
  const keyword=String(row.query||'').trim().toLowerCase();if(!keyword||badBrandTerms.some(x=>keyword.includes(x)))continue;
  await Keyword.updateOne({keyword},{$set:{source:'google-search-console',intent:row.position!=null&&row.position<=10?'commercial/informational':'discovery',active:true},$setOnInsert:{keyword}},{upsert:true});
 }
 await Notification.create({type:'gsc_sync',title:'Search Console sync completed',message:`Synced ${rows.length} verified service-intent search queries into keyword tracking.`});
}

function buildKeywordUniverse(){
 const set=new Set<string>();
 const add=(value:string)=>{const k=value.replace(/\s+/g,' ').trim().toLowerCase();if(k&&k.length<=120&&!badBrandTerms.some(x=>k.includes(x)))set.add(k);};
 for(const service of serviceSeeds){
  add(service);
  for(const location of locations){
   add(`${service} ${location}`);
   add(`${service} in ${location}`);
   for(const modifier of commercialModifiers)add(`${modifier} for ${service} in ${location}`);
   for(const intent of intentModifiers)add(`${intent} ${service} in ${location}`);
   for(const action of actionModifiers)add(`${service} ${action} ${location}`);
  }
  for(const intent of intentModifiers)add(`${intent} ${service}`);
  for(const action of actionModifiers)add(`${service} ${action}`);
 }
 return [...set];
}

async function discoverAutocompleteKeywords(){
 const discovered=new Set(buildKeywordUniverse());
 const serviceSeedsForSuggestions=['software development company Bhopal','web development company Bhopal','app development company Bhopal','React development company Bhopal','Next.js development company Bhopal','WordPress development company Bhopal','Shopify development company Bhopal','SEO company Bhopal'];
 for(const seed of serviceSeedsForSuggestions){
  try{
   const r=await fetch('https://suggestqueries.google.com/complete/search?client=firefox&q='+encodeURIComponent(seed),{signal:AbortSignal.timeout(6000)});
   if(!r.ok)continue;
   const body:any=await r.json();
   for(const suggestion of body?.[1]||[])if(typeof suggestion==='string')discovered.add(suggestion.trim().toLowerCase());
  }catch{}
 }
 const keywords=[...discovered];
 for(const keyword of keywords){
  await Keyword.updateOne({keyword},{$set:{source:'lazyxtech-seo-universe',intent:keyword.includes('price')||keyword.includes('cost')||keyword.includes('hire')||keyword.includes('pricing')?'commercial':'service/local',active:true},$setOnInsert:{keyword}},{upsert:true});
 }
 await Keyword.updateMany({keyword:{$regex:'lazy\\s*x|lazyx|lazy apparel|lazy brand|lazy cloth|lazy clothing|lazytech',$options:'i'}},{$set:{active:false,source:'deprecated-brand-keyword'}});
 return keywords;
}

async function refreshKeywordUniverse(){
 const keywords=await discoverAutocompleteKeywords();
 const commercial=keywords.filter(x=>x.includes('company')||x.includes('agency')||x.includes('services')||x.includes('hire')||x.includes('price')||x.includes('cost'));
 await Notification.create({type:'keyword_discovery',title:'SEO keyword universe refreshed',message:`Tracked ${keywords.length}+ relevant LazyXTech service/local keywords; ${commercial.length} commercial-intent opportunities.`,metadata:{keywords:keywords.length,commercial:commercial.length}});
}

async function contentReminder(){
 let summary:any=null;
 if(searchConsoleConfigured()){try{summary=await getSearchConsoleSummary(28);}catch{}}
 const discovered=await discoverAutocompleteKeywords();
 const gscOpportunity=(summary?.opportunities||[]).find((x:any)=>typeof x?.query==='string'&&!badBrandTerms.some(b=>x.query.toLowerCase().includes(b)))?.query;
 const commercial=discovered.filter(x=>x.includes('company')||x.includes('agency')||x.includes('services')||x.includes('hire')||x.includes('pricing')||x.includes('cost'));
 const primary=gscOpportunity||commercial[0]||'software development company Bhopal';
 const cluster=discovered.filter(x=>x.includes(primary.split(' ')[0])).slice(0,20);
 const topic=primary.includes('Bhopal')||primary.includes('bhopal')
  ?`How to choose the right ${primary} for your business`
  :`How to choose a ${primary} for an Indian business: cost, process and checklist`;
 const generated=await generateArticle(topic,[primary,...cluster]);
 const content=generated.content;
 const title=content.split(String.fromCharCode(10)).find((line:string)=>line.startsWith('# '))?.replace(/^# +/,'')||topic;
 const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)+'-'+Date.now().toString().slice(-6);
 const targetKeywords=[primary,...cluster].filter((x,i,a)=>a.indexOf(x)===i).slice(0,20);
 const draft=await Blog.create({slug,title,excerpt:'AI-generated SEO article targeting a relevant LazyXTech service/search cluster. Content is generated for review and topical authority.',content,status:'published',publishedAt:new Date(),seo:{source:generated.provider.toLowerCase(),model:generated.model,topic,targetKeywords,gscOpportunity:gscOpportunity||null}});
 await Notification.create({type:'content_published',title:'Scheduled SEO blog published',message:title,metadata:{blogId:draft._id,slug,provider:generated.provider,targetKeywords}});
}

async function runCompetitorReview(){
 const items=await Competitor.find();if(!items.length){await Notification.create({type:'competitor_setup',title:'Competitor watchlist is empty',message:'Add up to five competitor domains in the dashboard to start weekly monitoring.'});return;}
 let checked=0,failed=0;
 for(const item of items){try{const result=await crawl(String(item.url||''));item.title=result.title;item.description=result.description;item.status=result.status>=200&&result.status<400?'reachable':'issue';item.lastCheckedAt=new Date();item.lastError=undefined;await item.save();checked++;}catch(error:any){item.status='error';item.lastCheckedAt=new Date();item.lastError=String(error?.message||error);await item.save();failed++;}}
 await Notification.create({type:'competitor_review',title:'Weekly competitor website check completed',message:`Checked ${checked} competitor site(s); ${failed} had errors. This is public technical metadata monitoring, not competitor Google ranking data.`});
}

await Promise.all(schedules.map(s=>AutomationSchedule.updateOne({key:s.key},{$set:{label:s.label,cron:s.cron,enabled:true}},{upsert:true})));
await heartbeat();
cron.schedule('* * * * *',()=>heartbeat().catch(console.error));
cron.schedule('0 2 * * *',()=>execute('technical-seo-daily',technicalAudit));
cron.schedule('30 2 * * *',()=>execute('gsc-daily',syncSearchConsole));
cron.schedule('0 2 * * 0',()=>execute('keyword-discovery-weekly',refreshKeywordUniverse));
cron.schedule('0 3 * * 1',()=>execute('competitor-weekly',runCompetitorReview));
cron.schedule('0 4 */3 * *',()=>execute('blog-every-3-days',contentReminder));
console.log('LazyXTech worker started; service-focused SEO keyword and content automation are active.');
void execute('technical-seo-daily',technicalAudit).catch(error=>console.error('[worker] startup audit failed',error));
void execute('keyword-discovery-weekly',refreshKeywordUniverse).catch(error=>console.error('[worker] keyword refresh failed',error));
