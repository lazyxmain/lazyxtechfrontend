import {env} from './config.js';
import {ActivityLog,InstaPost,Lead,LinkedInLead,OutreachLog,Prospect,SalesLead,SEOAudit} from './models.js';
import {cmsConfigured,listPosts} from './blog-cms.js';
import {outreachSummary} from './outreach.js';
import {igConfigured,recentInsights} from './instagram.js';
import {getSearchConsoleSummary,searchConsoleConfigured} from './search-console.js';

/**
 * Team page: every automation shown as a team member, with what it did today, the last 7 days
 * and its last run. Real data only (database, GitHub Actions, Search Console, Instagram).
 * A number is null when its source could not be read, so the page never shows a false zero.
 *
 * To show extra work from an agent: ActivityLog.create({action:'agent_note',metadata:{agent:'bda',text:'...'}}).
 */
type AgentKey='sales'|'bda'|'marketing'|'seo'|'tech';
type Metric={label:string,value:string|number|null,detail?:string};
type Run={workflow:string,file:string,status:string,conclusion:string|null,at:string,url:string};
type Event={at:string,agent:AgentKey,text:string,url?:string,ok?:boolean};

/** Which workflow belongs to which agent. Failures in a workflow missing here show under Tech. */
const WORKFLOWS:Record<string,{agent:AgentKey,label:string}>={
 'cold-email.yml':{agent:'sales',label:'Cold email run'},
 'linkedin.yml':{agent:'bda',label:'LinkedIn lead search'},
 'instagram.yml':{agent:'marketing',label:'Instagram posts'},
 'instapost.yml':{agent:'marketing',label:'Instagram reels'},
 'weekly-blog.yml':{agent:'seo',label:'Daily blog'},
 'seo-daily.yml':{agent:'seo',label:'Daily SEO check'},
 'lazyxtech-monitoring.yml':{agent:'seo',label:'Weekly SEO check'},
 'keep-backend-awake.yml':{agent:'tech',label:'Server wake-up ping'},
};

const IST=5.5*3600_000,DAY=86400_000;
const istDay=(t=Date.now())=>new Date(t+IST).toISOString().slice(0,10);
const iso=(d:any)=>new Date(d).toISOString();

async function github(path:string){
 const url=`https://api.github.com/repos/${env.GITHUB_REPO}/${path}`;
 const headers:Record<string,string>={Accept:'application/vnd.github+json','User-Agent':'lazyxtech-dashboard'};
 // The repo is public: if the saved token cannot read this, try again without it.
 let r=env.GITHUB_TOKEN?await fetch(url,{headers:{...headers,Authorization:'Bearer '+env.GITHUB_TOKEN},signal:AbortSignal.timeout(8000)}):null;
 if(!r?.ok)r=await fetch(url,{headers,signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw new Error('GitHub '+r.status);
 return await r.json() as any;
}
async function recentRuns(sinceDay:string):Promise<Run[]>{
 const query=(page:number)=>github(`actions/runs?per_page=100&page=${page}&created=${encodeURIComponent('>='+sinceDay)}`);
 const first=await query(1);
 const runs=[...first.workflow_runs];
 if(first.total_count>100)runs.push(...(await query(2)).workflow_runs);
 return runs.map((r:any)=>({workflow:r.name,file:String(r.path||'').split('@')[0].split('/').pop()||'',status:r.status,conclusion:r.conclusion,at:r.created_at,url:r.html_url}));
}

/** Slow outside sources are remembered for a while; failures are not. */
const memo=new Map<string,{at:number,value:Promise<any>}>();
function cached<T>(key:string,ms:number,fn:()=>Promise<T>):Promise<T>{
 const hit=memo.get(key);if(hit&&Date.now()-hit.at<ms)return hit.value;
 const value=fn();memo.set(key,{at:Date.now(),value});value.catch(()=>{if(memo.get(key)?.value===value)memo.delete(key);});
 return value;
}

export function teamOverview(){return cached('team',30_000,build);}

async function build(){
 const today=istDay();
 const start=new Date(Date.parse(today+'T00:00:00+05:30'));
 const week=new Date(start.getTime()-6*DAY);const weekDay=istDay(week.getTime());
 const unavailable:string[]=[];
 // One failing or slow source must not take the page down.
 const safe=async<T>(name:string,p:Promise<T>):Promise<T|null>=>{
  let timer:any;
  try{return await Promise.race([p,new Promise<never>((_,no)=>{timer=setTimeout(()=>no(new Error('timeout')),12000);})]);}
  catch{unavailable.push(name);return null;}
  finally{clearTimeout(timer);}
 };

 const [outreach,sentToday,weekOutreach,stages,enquiriesToday,enquiriesWeek,
  foundToday,foundTodayEmail,foundWeek,foundWeekEmail,liToday,liWeek,listToday,listWeek,messagedToday,messagedWeek,
  insta,reach,posts,audits,gsc,activity,runs,commits]=await Promise.all([
  safe('Cold email',outreachSummary()),
  safe('Emails sent today',OutreachLog.find({day:today,status:{$in:['sent','failed']}}).sort({createdAt:-1}).select('businessName step status error sentAt createdAt').lean()),
  safe('Cold email week',OutreachLog.aggregate([{$match:{day:{$gte:weekDay},status:{$in:['sent','failed']}}},{$group:{_id:'$status',n:{$sum:1}}}])),
  safe('Pipeline',Prospect.aggregate([{$match:{status:{$in:['interested','meeting','won']}}},{$group:{_id:'$status',n:{$sum:1}}}])),
  safe('Enquiries',Lead.find({createdAt:{$gte:start}}).select('service createdAt').lean()),
  safe('Enquiries week',Lead.countDocuments({createdAt:{$gte:week}})),
  safe('Leads',Prospect.countDocuments({createdAt:{$gte:start}})),
  safe('Leads with email',Prospect.countDocuments({createdAt:{$gte:start},publicEmail:{$nin:[null,'']}})),
  safe('Leads week',Prospect.countDocuments({createdAt:{$gte:week}})),
  safe('Leads week with email',Prospect.countDocuments({createdAt:{$gte:week},publicEmail:{$nin:[null,'']}})),
  safe('LinkedIn leads',LinkedInLead.countDocuments({day:today})),
  safe('LinkedIn leads week',LinkedInLead.countDocuments({day:{$gte:weekDay}})),
  safe('Sales list',SalesLead.countDocuments({day:today})),
  safe('Sales list week',SalesLead.countDocuments({day:{$gte:weekDay}})),
  safe('Messages sent',SalesLead.countDocuments({sentAt:{$gte:start}})),
  safe('Messages sent week',SalesLead.countDocuments({sentAt:{$gte:week}})),
  safe('Instagram posts',InstaPost.find({createdAt:{$gte:week}}).sort({createdAt:-1}).select('kind topic status permalink error publishedAt createdAt').lean()),
  igConfigured()?safe('Instagram reach',cached('reach',30*60_000,()=>recentInsights(7))):null,
  cmsConfigured()?safe('Blog',listPosts()):null,
  safe('SEO audit',SEOAudit.find().sort({createdAt:-1}).limit(2).select('score issues completedAt createdAt summary.totalPages').lean()),
  searchConsoleConfigured()?safe('Google Search',cached('gsc',30*60_000,()=>getSearchConsoleSummary(28))):null,
  safe('Activity log',ActivityLog.find({createdAt:{$gte:start},action:{$in:['outreach_reply','outreach_opt_out','leads_found','seo_autofix','blog_edited','agent_note']}}).sort({createdAt:-1}).limit(60).lean()),
  safe('GitHub runs',cached('runs',3*60_000,()=>recentRuns(weekDay))),
  safe('Code updates',cached('commits',5*60_000,()=>github(`commits?since=${start.toISOString()}&per_page=50`))),
 ]) as any[];

 const count=(rows:any[]|null,id:string)=>rows?rows.find(x=>x._id===id)?.n||0:null;
 const acts=(name:string)=>(activity||[]).filter((a:any)=>a.action===name);
 const replies=activity?acts('outreach_reply').length:null;
 const isToday=(d:any)=>Boolean(d)&&new Date(d).getTime()>=start.getTime();
 const published=insta?insta.filter((p:any)=>p.status==='published'):null;
 const igToday=published?published.filter((p:any)=>isToday(p.publishedAt||p.createdAt)):null;
 const igFailed=(insta||[]).filter((p:any)=>p.status==='failed'&&isToday(p.createdAt));
 const live=posts?posts.filter((p:any)=>p.published):null;
 const blogToday=live?live.filter((p:any)=>String(p.date||'').slice(0,10)===today):null;
 const blogWeek=live?live.filter((p:any)=>String(p.date||'').slice(0,10)>=weekDay).length:null;
 const audit=audits?.[0]||null;
 const sent=sentToday?sentToday.filter((x:any)=>x.status==='sent'):null;
 const failed=(sentToday||[]).filter((x:any)=>x.status==='failed');
 const reachOk=reach&&reach.media.filter((m:any)=>typeof m.insights?.reach==='number');
 const reachTotal=reachOk?.length?reachOk.reduce((a:number,m:any)=>a+m.insights.reach,0):null;
 const code=commits?commits.filter((c:any)=>!/bot\b/i.test(String(c.commit?.author?.name||''))&&!String(c.author?.login||'').endsWith('[bot]')&&(c.parents||[]).length<2):null;
 const jobs:Run[]|null=runs;
 const jobsToday=jobs?jobs.filter(r=>isToday(r.at)):null;
 const badToday=(jobsToday||[]).filter(r=>r.conclusion==='failure'||r.conclusion==='timed_out');
 const agentOf=(r:Run)=>WORKFLOWS[r.file]?.agent||'tech';
 const labelOf=(r:Run)=>WORKFLOWS[r.file]?.label||r.workflow;

 const agent=(key:AgentKey,name:string,role:string,schedule:string,link:string,todayM:Metric[],weekM:Metric[],issues:string[],didWork:boolean)=>{
  const mine=(jobs||[]).filter(r=>agentOf(r)===key);
  // Latest run of each workflow, so one that keeps failing is not hidden by another that works.
  const latest=[...new Map([...mine].reverse().map(r=>[r.file,r])).values()].sort((a,b)=>b.at.localeCompare(a.at));
  const broken=latest.filter(r=>r.conclusion==='failure'||r.conclusion==='timed_out');
  const all=[...broken.map(r=>`${labelOf(r)}: the last run failed.`),...issues];
  const last=latest[0];
  const status=latest.some(r=>r.status!=='completed')?'working':all.length?'attention':didWork?'done':'waiting';
  return {key,name,role,schedule,link,status,today:todayM,week:weekM,issues:all,
   lastRun:last?{label:labelOf(last),status:last.status,conclusion:last.conclusion,at:last.at,url:last.url}:null};
 };

 const salesIssues:string[]=[];
 if(outreach&&!outreach.configured)salesIssues.push('Email sending is not set up on Render.');
 if(outreach?.paused)salesIssues.push('Sending is paused in Cold Email controls.');
 if(outreach?.health?.stoppedToday)salesIssues.push('Stopped for today because too many emails bounced.');
 if(failed.length)salesIssues.push(`${failed.length} email${failed.length>1?'s':''} failed today.`);
 const bdaIssues:string[]=[];
 if(outreach&&outreach.readyToEmail===0)bdaIssues.push('No leads with an email are left to contact.');
 const mktIssues:string[]=[];
 if(!igConfigured())mktIssues.push('Instagram is not connected on Render.');
 if(igFailed.length)mktIssues.push(`${igFailed.length} Instagram post${igFailed.length>1?'s':''} failed today: ${String(igFailed[0].error||'').slice(0,140)}`);
 const seoIssues:string[]=[];
 if(!cmsConfigured())seoIssues.push('GITHUB_TOKEN is missing on Render, so blog posts cannot be read.');
 if(!searchConsoleConfigured())seoIssues.push('Google Search Console is not connected.');
 const g=gsc?.connected?gsc.metrics:null;
 const issueCount=audit?(audit.issues||[]).length:null;

 const agents=[
  agent('sales','Sales','Sends cold emails and follow-ups, and tracks replies','Mon to Sat, daily limit from Cold Email','/cold-email',[
   {label:'Emails sent',value:sent?.length??null,detail:outreach?`Limit ${outreach.dailyLimit} a day`:undefined},
   {label:'Follow-ups',value:sent?sent.filter((x:any)=>x.step>0).length:null,detail:'Part of the emails sent'},
   {label:'Replies',value:replies},
   {label:'Website enquiries',value:enquiriesToday?.length??null},
  ],[
   {label:'Emails sent',value:count(weekOutreach,'sent')},
   {label:'Failed or bounced',value:count(weekOutreach,'failed')},
   {label:'Website enquiries',value:enquiriesWeek},
   {label:'Replies, all time',value:outreach?.replied??null,detail:outreach?`${outreach.replyRate}% of all emails`:undefined},
   {label:'Interested or meeting',value:stages?(count(stages,'interested')||0)+(count(stages,'meeting')||0):null,detail:'All time'},
   {label:'Clients won',value:count(stages,'won'),detail:'All time'},
  ],salesIssues,Boolean(sent?.length)),
  agent('bda','BDA','Finds businesses that need a better website and prepares WhatsApp, Instagram and LinkedIn messages','Every day, one city at a time','/sales',[
   {label:'New businesses',value:foundToday},
   {label:'With an email',value:foundTodayEmail},
   {label:'WhatsApp / Insta list',value:listToday,detail:'Drafts, sent by hand'},
   {label:'Messages you sent',value:messagedToday},
   {label:'LinkedIn leads',value:liToday,detail:'DM drafts, sent by hand'},
   {label:'Ready to email',value:outreach?.readyToEmail??null,detail:'Waiting for Sales'},
  ],[
   {label:'New businesses',value:foundWeek},
   {label:'With an email',value:foundWeekEmail},
   {label:'WhatsApp / Insta list',value:listWeek},
   {label:'Messages you sent',value:messagedWeek},
   {label:'LinkedIn leads',value:liWeek},
  ],bdaIssues,Boolean(foundToday||liToday||listToday)),
  agent('marketing','Marketing','Makes and publishes Instagram posts and reels','One post or reel a day','/instagram',[
   {label:'Posts',value:igToday?igToday.filter((p:any)=>p.kind!=='reel').length:null},
   {label:'Reels',value:igToday?igToday.filter((p:any)=>p.kind==='reel').length:null},
   {label:'Followers',value:reach?.account?.followers_count??null},
  ],[
   {label:'Posts and reels',value:published?.length??null},
   {label:'Reach',value:reachTotal,detail:reachOk?.length?`Across ${reachOk.length} post${reachOk.length>1?'s':''}`:undefined},
  ],mktIssues,Boolean(igToday?.length)),
  agent('seo','SEO','Writes the daily blog, checks every page and tracks Google','Every morning','/seo',[
   {label:'Blog articles',value:blogToday?.length??null},
   {label:'SEO score',value:audit?`${audit.score}/100`:null,detail:audit?(isToday(audit.completedAt||audit.createdAt)?'Checked today':'From the last check'):undefined},
   {label:'Auto-fixes',value:activity?acts('seo_autofix').length:null},
   {label:'Issues open',value:issueCount},
  ],[
   {label:'Blog articles',value:blogWeek},
   {label:'Google clicks',value:g?.clicks??null,detail:'Last 28 days'},
   {label:'Google views',value:g?.impressions??null,detail:'Last 28 days'},
   {label:'Average position',value:g?.position==null?null:Number(g.position).toFixed(1),detail:'Last 28 days'},
  ],seoIssues,Boolean(blogToday?.length||(audit&&isToday(audit.completedAt||audit.createdAt)))),
  agent('tech','Tech','Keeps the server, website and all scheduled jobs running','All day','/settings',[
   {label:'Code updates',value:code?.length??null},
   {label:'Jobs run',value:jobsToday?.length??null,detail:'All agents together'},
   {label:'Jobs failed',value:jobsToday?badToday.length:null},
   {label:'Server up for',value:uptime(),detail:'Since its last restart'},
  ],[
   {label:'Jobs run',value:jobs?.length??null},
   {label:'Jobs failed',value:jobs?jobs.filter(r=>r.conclusion==='failure'||r.conclusion==='timed_out').length:null},
  ],[],Boolean(code?.length||jobsToday?.length)),
 ];

 const events:Event[]=[];
 for(const x of (sentToday||[]).slice(0,20))events.push({at:iso(x.sentAt||x.createdAt),agent:'sales',ok:x.status==='sent',text:x.status==='sent'?`${x.step?'Follow-up':'Email'} sent to ${x.businessName}`:`Email to ${x.businessName} failed`});
 for(const l of enquiriesToday||[])events.push({at:iso(l.createdAt),agent:'sales',ok:true,text:`New website enquiry: ${l.service||'general'}`});
 for(const a of activity||[]){
  const m=a.metadata||{};const at=iso(a.createdAt);
  if(a.action==='outreach_reply')events.push({at,agent:'sales',ok:true,text:'Reply received on a cold email'});
  if(a.action==='outreach_opt_out')events.push({at,agent:'sales',text:'One business asked not to be emailed again'});
  if(a.action==='leads_found')events.push({at,agent:'bda',ok:true,text:`${m.city}: ${m.new} new businesses, ${m.withEmail} with an email`});
  if(a.action==='seo_autofix')events.push({at,agent:'seo',ok:true,text:`Auto-fixed: ${m.what}`,url:m.url});
  if(a.action==='blog_edited')events.push({at,agent:'seo',text:'Blog article edited from the dashboard'});
  if(a.action==='agent_note'&&['sales','bda','marketing','seo','tech'].includes(m.agent)&&m.text)events.push({at,agent:m.agent,ok:m.ok,text:String(m.text).slice(0,200)});
 }
 for(const p of igToday||[])events.push({at:iso(p.publishedAt||p.createdAt),agent:'marketing',ok:true,text:`Instagram ${p.kind==='reel'?'reel':'post'}: ${p.topic||'published'}`,url:p.permalink});
 for(const p of igFailed)events.push({at:iso(p.createdAt),agent:'marketing',ok:false,text:`Instagram ${p.kind==='reel'?'reel':'post'} failed: ${p.topic||''}`});
 for(const c of code||[])events.push({at:iso(c.commit.committer.date),agent:'tech',ok:true,text:String(c.commit.message).split('\n')[0].slice(0,140),url:c.html_url});
 // Successful runs already show through their results; only failures need their own line.
 for(const r of badToday)events.push({at:iso(r.at),agent:agentOf(r),ok:false,text:`${labelOf(r)} failed`,url:r.url});
 events.sort((a,b)=>b.at.localeCompare(a.at));

 return {generatedAt:new Date().toISOString(),day:today,agents,events:events.slice(0,40),unavailable};
}

function uptime(){
 const m=Math.floor(process.uptime()/60);
 return m<60?`${m} min`:m<48*60?`${Math.floor(m/60)} h`:`${Math.floor(m/1440)} days`;
}
