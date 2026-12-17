import mongoose from 'mongoose';
import {connectDb} from './db.js';
import {Website,SEOAudit,Notification,AutomationSchedule} from './models.js';
import {crawl} from './seo.js';
import {getSearchConsoleSummary,searchConsoleConfigured} from './search-console.js';
import {env} from './config.js';

async function main(){
 await connectDb();
 const now=new Date();
 await AutomationSchedule.updateOne({key:'worker-heartbeat'},{$set:{lastRunAt:now,lastStatus:'running',label:'Scheduled GitHub Actions runner'}},{upsert:true});
 try{
  await Website.updateMany({url:{$ne:env.SITE_URL}},{$set:{active:false}});
  await Website.updateOne({url:env.SITE_URL},{$set:{active:true,name:'LazyXTech'}},{upsert:true});
  const website=await Website.findOne({active:true});
  if(!website)throw new Error('No active website configured in the dashboard.');
  const result=await crawl(website.url);
  const issues:any[]=[];
  for(const page of result.pages||[]){
   if(!page.title)issues.push({type:'missing_title',severity:'high',url:page.url});
   if(!page.description)issues.push({type:'missing_meta_description',severity:'medium',url:page.url});
   if(page.h1!==1)issues.push({type:'h1_count',severity:'medium',url:page.url,details:{count:page.h1}});
   if(page.imagesMissingAlt)issues.push({type:'missing_alt',severity:'low',url:page.url,details:{count:page.imagesMissingAlt}});
   if(page.status>=400||page.status===0)issues.push({type:'http_status',severity:'high',url:page.url,details:{status:page.status}});
  }
  const score=Math.max(0,100-issues.filter(x=>x.severity==='high').length*10-issues.filter(x=>x.severity==='medium').length*5-issues.filter(x=>x.severity==='low').length*2);
  await SEOAudit.create({websiteId:website._id,startedAt:now,completedAt:new Date(),score,summary:result,issues});
  await Notification.create({type:'seo_audit',title:'Scheduled SEO audit completed',message:`Technical SEO score: ${score}/100. ${issues.length} issue(s) across ${result.totalPages} page(s).`,metadata:{score,issues:issues.length,pages:result.totalPages}});
  if(searchConsoleConfigured()){
   await getSearchConsoleSummary(28);
   await Notification.create({type:'gsc_sync',title:'Search Console check completed',message:'Google Search Console returned verified performance data.'});
  }else{
   await Notification.create({type:'integration_setup',title:'Search Console setup required',message:'Configure GOOGLE_SERVICE_ACCOUNT_JSON and GSC_PROPERTY_URL to enable verified search monitoring.'});
  }
  await AutomationSchedule.updateOne({key:'technical-seo-daily'},{$set:{label:'Daily technical SEO crawl',cron:'30 2 * * *',lastRunAt:new Date(),lastStatus:'success',lastError:null}},{upsert:true});
  await AutomationSchedule.updateOne({key:'gsc-daily'},{$set:{label:'Google Search Console sync',cron:'30 2 * * *',lastRunAt:new Date(),lastStatus:searchConsoleConfigured()?'success':'error',lastError:searchConsoleConfigured()?null:'Search Console credentials are not configured.'}},{upsert:true});
  await AutomationSchedule.updateOne({key:'worker-heartbeat'},{$set:{lastRunAt:new Date(),lastStatus:'success',label:'Scheduled GitHub Actions runner'}},{upsert:true});
  console.log('LazyXTech scheduled SEO run completed.');
 }catch(error:any){
  await AutomationSchedule.updateOne({key:'worker-heartbeat'},{$set:{lastRunAt:new Date(),lastStatus:'error',lastError:String(error?.message||error)}},{upsert:true});
  await Notification.create({type:'automation_error',title:'Scheduled SEO run failed',message:String(error?.message||error)});
  throw error;
 }finally{await mongoose.disconnect();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
