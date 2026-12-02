import nodemailer from 'nodemailer';
import {env} from './config.js';
import {geminiGenerate} from './ai.js';
import {NEED_THRESHOLD} from './leadfinder.js';
import {Prospect,OutreachLog,Notification,Setting} from './models.js';

/**
 * Daily cold email: picks prospects that have a public business email, writes a short
 * personal email (Gemini if available, otherwise a template) and sends it over SMTP.
 * Each prospect gets one first email and at most one follow-up. A daily cap protects
 * the sending mailbox.
 */

const FOLLOW_UP_AFTER_DAYS=4;

/** Date key in India time, so "today" matches what Tarun sees. */
export const istDay=(d=new Date())=>new Date(d.getTime()+5.5*3600_000).toISOString().slice(0,10);

export const smtpConfigured=()=>Boolean(env.SMTP_HOST&&env.SMTP_USER&&env.SMTP_PASS);

/** Plain address in SMTP_FROM gets a friendly display name. */
const fromAddress=()=>{const f=(env.SMTP_FROM||env.SMTP_USER).trim();return f.includes('<')?f:`${env.OUTREACH_SENDER_NAME} from LazyXTech <${f}>`;};

let transport:any=null;
function mailer(){
 if(!transport)transport=nodemailer.createTransport({host:env.SMTP_HOST,port:env.SMTP_PORT,secure:env.SMTP_PORT===465,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS}});
 return transport;
}

const signature=()=>`\n\n${env.OUTREACH_SENDER_NAME}\nLazyXTech, Bhopal\n${env.SITE_URL.replace(/\/$/,'')} | WhatsApp +91 95163 66990\n\nIf this is not relevant, just reply "no" and I will not email again.`;

/** Editable in the dashboard. {{placeholders}} are filled per business. */
export type OutreachTemplate={mode:'ai'|'fixed',subject:string,body:string,followUpSubject:string,followUpBody:string};
export const DEFAULT_TEMPLATE:OutreachTemplate={
 mode:'ai',
 subject:'Quick idea for {{business}}',
 body:'Hi {{name}},\n\nI came across {{business}} while looking at {{industry}} businesses in {{city}}. One thing I noticed: {{issue}}.\n\nWe are a small team in Bhopal that builds websites, apps and custom software (recent work: an HRM + CRM system, a hotel management system and a restaurant POS). We could help with {{service}}.\n\nWould you be open to a short call this week? I can also send a free review of your current site first.',
 followUpSubject:'Re: Quick idea for {{business}}',
 followUpBody:'Hi {{name}},\n\nJust following up on my last email. If improving {{business}}\'s online presence is on your list this quarter, I am happy to share a free 10-minute review with 2-3 quick wins, no obligation.\n\nWould that be useful?'
};
export const PLACEHOLDERS=['name','business','city','industry','website','issue','issues','service'];

export async function getTemplate():Promise<OutreachTemplate>{
 const doc:any=await Setting.findOne({key:'outreach_template'}).lean();
 return {...DEFAULT_TEMPLATE,...(doc?.value||{})};
}
export async function saveTemplate(input:any){
 const t:any={};
 if(input.mode==='ai'||input.mode==='fixed')t.mode=input.mode;
 for(const k of ['subject','body','followUpSubject','followUpBody'])if(typeof input[k]==='string')t[k]=input[k].slice(0,k.endsWith('ubject')?200:4000);
 const value={...(await getTemplate()),...t};
 await Setting.updateOne({key:'outreach_template'},{$set:{value}},{upsert:true});
 return value;
}

function vars(p:any){
 const issues:string[]=p.opportunities||[];
 return {
  name:p.contactName?String(p.contactName).split(' ')[0]:'there',
  business:p.businessName,city:p.city||'Bhopal',industry:p.industry||'local',
  website:p.website?String(p.website).replace(/^https?:\/\//,''):'your website',
  issue:issues[0]||'your online presence could bring you more enquiries',
  issues:issues.slice(0,3).map(x=>'- '+x).join('\n')||'- your online presence could bring you more enquiries',
  service:(p.recommendedServices||[])[0]||'a faster, more modern website'
 } as Record<string,string>;
}
const fill=(text:string,v:Record<string,string>)=>text.replace(/\{\{\s*(\w+)\s*\}\}/g,(_,k)=>v[k]??'');

function templateEmail(p:any,step:number,t:OutreachTemplate){
 const v=vars(p);
 return step===1?{subject:fill(t.followUpSubject,v),body:fill(t.followUpBody,v)+signature()}:{subject:fill(t.subject,v),body:fill(t.body,v)+signature()};
}

async function aiEmail(p:any,step:number,t:OutreachTemplate){
 if(t.mode!=='ai'||!env.GEMINI_API_KEY||step!==0)return null;
 const prompt=`Write a short, honest cold email (max 120 words) from ${env.OUTREACH_SENDER_NAME} at LazyXTech, a web and software development agency in Bhopal, India, to this business. Plain text, friendly, specific, no hype, no fake claims, no statistics, no links. Mention one or two of the observed problems in simple words and how we would fix them. One clear ask: a short call or a free website review. Do not include a signature.
Follow the tone and structure of this example email written by the owner:
"""${fill(t.body,vars(p))}"""
Business: ${p.businessName}. Industry: ${p.industry}. City: ${p.city}. Website: ${p.website||'none found'}. Contact name: ${p.contactName||'unknown'}. Observed problems: ${(p.opportunities||[]).join('; ')||'none recorded'}. Suggested service: ${(p.recommendedServices||[]).join(', ')||'website'}.
Return JSON: {"subject": string (max 7 words, no emojis), "body": string}.`;
 try{
  const {text}=await geminiGenerate(prompt,{json:true,temperature:0.6,maxOutputTokens:1024,timeoutMs:60000});
  const out=JSON.parse(text);
  if(!out.subject||!out.body)return null;
  return {subject:String(out.subject).slice(0,120),body:String(out.body).trim()+signature()};
 }catch{return null;}
}

/** What the next email would look like, for the dashboard preview. */
export async function previewEmail(prospectId?:string,draft?:any){
 const t={...(await getTemplate()),...(draft||{})};
 const p:any=prospectId?await Prospect.findById(prospectId).lean():await Prospect.findOne({leadScore:{$gte:NEED_THRESHOLD},status:{$in:['new','qualified']},publicEmail:{$nin:[null,'']},emailStatus:{$nin:['sent','bounced','replied','opted_out']}}).sort({leadScore:-1}).lean();
 const sample=p||{businessName:'Sharma Sweets',city:'Bhopal',industry:'restaurant',website:'https://sharmasweets.example',opportunities:['the site is not set up for mobile screens','there is no WhatsApp button for quick enquiries'],recommendedServices:['a modern, mobile-friendly website']};
 const mail=(await aiEmail(sample,0,t))||templateEmail(sample,0,t);
 return {to:sample.publicEmail||'(sample business)',businessName:sample.businessName,problems:sample.opportunities||[],...mail};
}

export async function sentToday(){
 return OutreachLog.countDocuments({day:istDay(),status:'sent'});
}

export async function runOutreach(opts:{limit?:number,dryRun?:boolean}={}){
 if(!smtpConfigured())throw new Error('SMTP is not set on Render (SMTP_HOST, SMTP_USER, SMTP_PASS).');
 const cap=Math.max(0,Math.min(opts.limit??env.OUTREACH_DAILY_LIMIT,100));
 const already=await sentToday();
 let room=Math.max(0,cap-already);
 const result={day:istDay(),cap,alreadySent:already,sent:0,failed:0,followUps:0,skipped:room===0?'daily limit reached':''};
 if(!room)return result;

 const followUpBefore=new Date(Date.now()-FOLLOW_UP_AFTER_DAYS*86400_000);
 const followUps=await Prospect.find({status:'contacted',emailStatus:'sent',outreachStep:1,lastContactedAt:{$lte:followUpBefore},publicEmail:{$nin:[null,'']}}).sort({lastContactedAt:1}).limit(Math.ceil(room/3)).lean();
 const fresh=await Prospect.find({leadScore:{$gte:NEED_THRESHOLD},status:{$in:['new','qualified']},emailStatus:{$nin:['sent','bounced','replied','opted_out']},publicEmail:{$nin:[null,'']},$or:[{outreachStep:{$exists:false}},{outreachStep:0}]}).sort({leadScore:-1,createdAt:1}).limit(room).lean();
 const template=await getTemplate();
 const queue=[...followUps.map(p=>({p,step:1})),...fresh.map(p=>({p,step:0}))].slice(0,room);

 for(const {p,step} of queue){
  const to=String(p.publicEmail).toLowerCase();
  if(await OutreachLog.exists({email:to,step}))continue;
  const mail=(await aiEmail(p,step,template))||templateEmail(p,step,template);
  if(opts.dryRun){await OutreachLog.create({prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,body:mail.body,status:'preview',day:istDay()});continue;}
  try{
   const info=await mailer().sendMail({from:fromAddress(),to,subject:mail.subject,text:mail.body,replyTo:env.SMTP_USER});
   await OutreachLog.create({prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,body:mail.body,status:'sent',messageId:info.messageId,day:istDay(),sentAt:new Date()});
   await Prospect.updateOne({_id:p._id},{$set:{status:'contacted',emailStatus:'sent',lastContactedAt:new Date(),outreachStep:step+1,nextFollowUpAt:step===0?new Date(Date.now()+FOLLOW_UP_AFTER_DAYS*86400_000):null}});
   result.sent++;if(step===1)result.followUps++;
  }catch(e:any){
   const bounced=/5\d\d|user unknown|does not exist|no such user/i.test(String(e?.message));
   await OutreachLog.create({prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,status:'failed',error:String(e?.message||e).slice(0,500),day:istDay()});
   if(bounced)await Prospect.updateOne({_id:p._id},{$set:{emailStatus:'bounced'}});
   result.failed++;
  }
  // Space out sends so they look like a person writing, not a blast.
  await new Promise(r=>setTimeout(r,8000+Math.random()*12000));
 }
 if(result.sent||result.failed)await Notification.create({type:'cold_email',title:`Cold email: ${result.sent} sent today`,message:`${result.sent} sent (${result.followUps} follow-ups), ${result.failed} failed. Daily limit ${cap}.`}).catch(()=>{});
 return result;
}

export async function outreachSummary(){
 const today=istDay();
 const since=istDay(new Date(Date.now()-13*86400_000));
 const [todaySent,totalSent,totalFailed,replied,ready,daily,recent]=await Promise.all([
  OutreachLog.countDocuments({day:today,status:'sent'}),
  OutreachLog.countDocuments({status:'sent'}),
  OutreachLog.countDocuments({status:'failed'}),
  Prospect.countDocuments({emailStatus:'replied'}),
  Prospect.countDocuments({leadScore:{$gte:NEED_THRESHOLD},status:{$in:['new','qualified']},emailStatus:{$nin:['sent','bounced','replied','opted_out']},publicEmail:{$nin:[null,'']}}),
  OutreachLog.aggregate([{$match:{day:{$gte:since},status:'sent'}},{$group:{_id:'$day',count:{$sum:1}}},{$sort:{_id:1}}]),
  OutreachLog.find({status:{$in:['sent','failed']}}).sort({createdAt:-1}).limit(30).select('businessName email subject status step error createdAt').lean()
 ]);
 const byDay=new Map(daily.map((d:any)=>[d._id,d.count]));
 const days=Array.from({length:14},(_,i)=>{const d=istDay(new Date(Date.now()-(13-i)*86400_000));return {day:d,sent:byDay.get(d)||0};});
 return {configured:smtpConfigured(),dailyLimit:env.OUTREACH_DAILY_LIMIT,today:todaySent,totalSent,totalFailed,replied,readyToEmail:ready,replyRate:totalSent?Math.round(replied/totalSent*1000)/10:0,days,recent};
}
