import {Lead,Prospect,OutreachLog,InstaPost,SEOAudit,AutomationReport} from './models.js';
import {cmsConfigured,listPosts} from './blog-cms.js';
import {getSearchConsoleSummary,searchConsoleConfigured} from './search-console.js';

/**
 * Reports page: one place with real numbers from everything the agency automation does
 * (website enquiries, lead finder, cold email, blog, Instagram, SEO audit, Google Search).
 * All days are India time (IST).
 */
const TZ='Asia/Kolkata';
const istDay=(d=new Date())=>new Date(d.getTime()+5.5*3600_000).toISOString().slice(0,10);

async function perDay(model:any,field:string,match:Record<string,any>,since:Date){
 const rows=await model.aggregate([
  {$match:{...match,[field]:{$gte:since}}},
  {$group:{_id:{$dateToString:{format:'%Y-%m-%d',date:'$'+field,timezone:TZ}},count:{$sum:1}}}
 ]);
 return new Map<string,number>(rows.map((r:any)=>[r._id,r.count]));
}

export async function reportsOverview(daysIn:number){
 const days=Math.max(7,Math.min(90,Math.round(daysIn)||30));
 const firstDay=istDay(new Date(Date.now()-(days-1)*86400_000));
 const since=new Date(Date.parse(firstDay+'T00:00:00+05:30'));

 const [leads,found,ig,sent,failed,
  totalLeads,totalProspects,totalSent,replied,bounced,igPublished,
  audits,n8n,posts,gsc]=await Promise.all([
  perDay(Lead,'createdAt',{},since),
  perDay(Prospect,'createdAt',{},since),
  perDay(InstaPost,'publishedAt',{status:'published'},since),
  OutreachLog.aggregate([{$match:{day:{$gte:firstDay},status:'sent'}},{$group:{_id:'$day',count:{$sum:1}}}]).then(r=>new Map<string,number>(r.map((x:any)=>[x._id,x.count]))),
  OutreachLog.aggregate([{$match:{day:{$gte:firstDay},status:'failed'}},{$group:{_id:'$day',count:{$sum:1}}}]).then(r=>new Map<string,number>(r.map((x:any)=>[x._id,x.count]))),
  Lead.countDocuments(),
  Prospect.countDocuments(),
  OutreachLog.countDocuments({status:'sent'}),
  Prospect.countDocuments({emailStatus:'replied'}),
  Prospect.countDocuments({emailStatus:'bounced'}),
  InstaPost.countDocuments({status:'published'}),
  SEOAudit.find().sort({createdAt:-1}).limit(days).select('score createdAt summary.totalPages summary.avgResponseMs').lean(),
  AutomationReport.find().sort({reportDate:-1,createdAt:-1}).limit(10).lean(),
  cmsConfigured()?Promise.race([listPosts().catch(()=>[] as any[]),new Promise<any[]>(r=>setTimeout(()=>r([]),5000))]):Promise.resolve([] as any[]),
  searchConsoleConfigured()?Promise.race([getSearchConsoleSummary(Math.min(days,90)).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),5000))]):Promise.resolve(null),
 ]);

 const live=(posts as any[]).filter(p=>p.published);
 const blogByDay=new Map<string,number>();
 for(const p of live){const d=String(p.date||'').slice(0,10);blogByDay.set(d,(blogByDay.get(d)||0)+1);}
 const auditByDay=new Map<string,number>();
 for(const a of [...audits].reverse())auditByDay.set(istDay(new Date((a as any).createdAt)),(a as any).score);

 const rows=Array.from({length:days},(_,i)=>{
  const day=istDay(new Date(since.getTime()+i*86400_000+3600_000));
  return {day,leads:leads.get(day)||0,prospects:found.get(day)||0,emailsSent:sent.get(day)||0,emailsFailed:failed.get(day)||0,
   blogPosts:blogByDay.get(day)||0,instagram:ig.get(day)||0,seoScore:auditByDay.get(day)??null};
 });
 const sum=(k:keyof typeof rows[number])=>rows.reduce((a,r)=>a+(Number(r[k])||0),0);
 const a0:any=audits[0],a1:any=audits[1];

 return {
  days,from:firstDay,to:istDay(),generatedAt:new Date().toISOString(),
  period:{leads:sum('leads'),prospects:sum('prospects'),emailsSent:sum('emailsSent'),emailsFailed:sum('emailsFailed'),blogPosts:sum('blogPosts'),instagram:sum('instagram')},
  totals:{leads:totalLeads,prospects:totalProspects,emailsSent:totalSent,replied,bounced,replyRate:totalSent?Math.round(replied/totalSent*1000)/10:0,blogPosts:live.length,instagram:igPublished},
  seo:a0?{score:a0.score,previous:a1?.score??null,at:a0.createdAt,pages:a0.summary?.totalPages??null,avgResponseMs:a0.summary?.avgResponseMs??null}:null,
  search:gsc&&(gsc as any).connected?{clicks:(gsc as any).metrics?.clicks??null,impressions:(gsc as any).metrics?.impressions??null,ctr:(gsc as any).metrics?.ctr??null,position:(gsc as any).metrics?.position??null,topQueries:((gsc as any).queries||[]).slice(0,5)}:null,
  rows,
  n8n:{total:n8n.length,items:n8n},
 };
}
