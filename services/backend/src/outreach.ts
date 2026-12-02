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

export const smtpConfigured=()=>Boolean(env.GMAIL_WEBHOOK_URL&&env.GMAIL_WEBHOOK_SECRET)||Boolean(env.SMTP_HOST&&env.SMTP_USER&&env.SMTP_PASS);

/**
 * Render's free plan blocks outgoing SMTP ports, so the default way to send is a tiny
 * Google Apps Script web app in the agency Gmail (services/backend/gmail-sender.gs).
 * It sends over HTTPS from lazyxcustomer@gmail.com. SMTP stays as a fallback for paid hosting.
 */
async function deliver(m:{to:string,subject:string,text:string}){
 if(env.GMAIL_WEBHOOK_URL&&env.GMAIL_WEBHOOK_SECRET){
  const r=await fetch(env.GMAIL_WEBHOOK_URL,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain'},body:JSON.stringify({secret:env.GMAIL_WEBHOOK_SECRET,to:m.to,subject:m.subject,body:m.text,name:env.OUTREACH_SENDER_NAME+' from LazyXTech',replyTo:env.SMTP_USER||undefined}),signal:AbortSignal.timeout(30000)});
  const raw=await r.text();let j:any={};try{j=JSON.parse(raw);}catch{throw new Error('Gmail sender did not return JSON. Check the Apps Script is deployed as a Web app with access "Anyone". '+raw.slice(0,160));}
  if(!r.ok||!j.sent)throw new Error('Gmail sender: '+(j.error||r.status));
  return {messageId:'gmail-'+Date.now(),accepted:[m.to],rejected:[],response:`sent via Gmail, ${j.remaining??'?'} sends left today`};
 }
 return mailer().sendMail({from:fromAddress(),to:m.to,subject:m.subject,text:m.text,replyTo:env.SMTP_USER});
}

/** Plain address in SMTP_FROM gets a friendly display name. */
const fromAddress=()=>{const f=(env.SMTP_FROM||env.SMTP_USER).trim();return f.includes('<')?f:`${env.OUTREACH_SENDER_NAME} from LazyXTech <${f}>`;};

let transport:any=null;
function mailer(){
 if(!transport)transport=nodemailer.createTransport({host:env.SMTP_HOST,port:env.SMTP_PORT,secure:env.SMTP_PORT===465,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS},connectionTimeout:15000,greetingTimeout:15000,socketTimeout:30000});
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

/** What this business would gain from a better site, by industry. */
const ANGLE:Record<string,string>={
 restaurant:'online menu, table bookings and direct orders without paying high aggregator commissions',
 hotel:'direct room bookings on your own site, so you depend less on OTA commissions',
 healthcare:'online appointment booking and a site patients trust before they visit',
 education:'more admission enquiries, with courses, fees and results shown clearly',
 retail:'an online catalogue or store, with orders coming straight to WhatsApp',
 services:'a professional site that turns visitors into enquiries and calls',
 fitness:'membership sign-ups and class bookings online',
 other:'more enquiries from people searching on Google'
};

/** The main reason this business needs us, picked from the website check. */
export function needOf(p:any):'no_website'|'site_down'|'not_secure'|'mobile'|'slow'|'builder'|'seo'|'growth'{
 const o=(p.opportunities||[]).join(' ');
 if(!p.website)return 'no_website';
 if(/did not open|returns an error/.test(o))return 'site_down';
 if(/HTTPS/.test(o))return 'not_secure';
 if(/mobile/.test(o))return 'mobile';
 if(/seconds/.test(o))return 'slow';
 if(/builder/.test(o))return 'builder';
 if(/title|description|heading/.test(o))return 'seo';
 return 'growth';
}

const NEED_TEXT:Record<string,{subject:string,line:string,fix:string}>={
 no_website:{subject:'A website for {{business}}?',line:'I searched for {{business}} online and could not find a website. Today most customers check Google before they call or visit, so they may be choosing a competitor who shows up there.',fix:'We can set up a fast, simple website with your services, photos, Google Maps and a WhatsApp button, usually within 1-2 weeks.'},
 site_down:{subject:'{{business}} website is not opening',line:'I tried to open {{website}} and it did not load for me. If customers see the same, they will likely go elsewhere.',fix:'We can fix or rebuild it on reliable hosting so it stays up.'},
 not_secure:{subject:'"Not secure" warning on {{website}}',line:'When I opened {{website}}, the browser showed a "Not secure" warning because the site has no HTTPS. That warning makes many visitors leave.',fix:'We can add HTTPS and modernise the site so it looks trustworthy.'},
 mobile:{subject:'{{business}} website on mobile',line:'I opened {{website}} on my phone and it is not set up for mobile screens, which is where most of your visitors come from.',fix:'We can make it fully mobile-friendly and faster.'},
 slow:{subject:'{{website}} is loading slowly',line:'{{website}} took a long time to load when I checked it. Slow sites lose visitors before they even see your offer.',fix:'We can speed it up or rebuild it on a faster setup.'},
 builder:{subject:'Idea for the {{business}} website',line:'I noticed {{website}} is built on a website builder, which limits speed, SEO and how you can grow it.',fix:'We can move you to a faster site that you fully own.'},
 seo:{subject:'{{business}} on Google search',line:'I looked at {{website}} and a few basic SEO settings are missing ({{issue}}), so Google has a harder time showing you in search.',fix:'We can fix these quickly so more people find you.'},
 growth:{subject:'Quick idea for {{business}}',line:'I had a look at {{website}}. It works, and there is room to get more out of it.',fix:'We can help with {{service}}.'}
};

function vars(p:any){
 const issues:string[]=p.opportunities||[];
 const cn=String(p.contactName||'').trim();const parts=cn.replace(/^Dr\.?\s+/i,'').split(/\s+/);
 const first=!cn?'':/^Dr\b/i.test(cn)?`Dr. ${parts[parts.length-1]}`:parts[0];
 return {
  name:first||`${p.businessName} team`,
  business:p.businessName,city:p.city||'Bhopal',industry:p.industry||'local',
  website:p.website?String(p.website).replace(/^https?:\/\//,'').replace(/\/$/,''):'your website',
  issue:issues[0]||'your online presence could bring you more enquiries',
  issues:issues.slice(0,3).map(x=>'- '+x).join('\n')||'- your online presence could bring you more enquiries',
  service:(p.recommendedServices||[])[0]||'a faster, more modern website',
  angle:ANGLE[p.industry]||ANGLE.other
 } as Record<string,string>;
}
const fill=(text:string,v:Record<string,string>)=>text.replace(/\{\{\s*(\w+)\s*\}\}/g,(_,k)=>v[k]??'');

/** Automatic email: chosen by the business's main need and its industry. */
export function autoEmail(p:any){
 const v=vars(p);const n=NEED_TEXT[needOf(p)];
 const body=`Hi ${v.name},\n\n${fill(n.line,v)}\n\n${fill(n.fix,v)} For a ${v.industry} business like yours, that also means ${v.angle}.\n\nWe are a small team that builds websites, apps and custom software (recent work: an HRM + CRM system, a hotel management system and a restaurant POS).\n\nWould you be open to a short call this week? I can also send a free review of your current setup first.`;
 return {subject:fill(n.subject,v),body:body+signature(),need:needOf(p)};
}

function templateEmail(p:any,step:number,t:OutreachTemplate){
 const v=vars(p);
 if(step===1)return {subject:fill(t.followUpSubject,v),body:fill(t.followUpBody,v)+signature()};
 // Owner's own text in "fixed" mode; otherwise the automatic need-based email.
 return t.mode==='fixed'?{subject:fill(t.subject,v),body:fill(t.body,v)+signature()}:autoEmail(p);
}

async function aiEmail(p:any,step:number,t:OutreachTemplate){
 if(t.mode!=='ai'||!env.GEMINI_API_KEY||step!==0)return null;
 const draft=autoEmail(p);
 const prompt=`Rewrite this cold email so it sounds personal and natural (max 130 words). Keep the facts, the main problem and the ask. Plain text, friendly, no hype, no fake claims, no statistics, no links, no signature.
Sender: ${env.OUTREACH_SENDER_NAME} at LazyXTech, a web and software agency.
Business: ${p.businessName}. Industry: ${p.industry}. City: ${p.city}. Website: ${p.website||'none'}. Problems found: ${(p.opportunities||[]).join('; ')||'none recorded'}.
Known contact name: ${p.contactName||'unknown'}.
${p.audit?.textSnippet?`Text from their website (use it to find the owner's or doctor's name if clearly stated, and one specific detail about the business):\n"""${String(p.audit.textSnippet).slice(0,1800)}"""`:''}
Greeting rule: use the person's name only if it is known or clearly stated on their website; otherwise greet "Hi ${p.businessName} team".
Draft:
"""${draft.body.replace(signature(),'')}"""
Return JSON: {"subject": string (max 8 words, no emojis), "body": string, "detectedName": string (empty if not found)}.`;
 try{
  const {text}=await geminiGenerate(prompt,{json:true,temperature:0.5,maxOutputTokens:1024,timeoutMs:60000});
  const out=JSON.parse(text);
  if(!out.subject||!out.body)return null;
  if(out.detectedName&&!p.contactName&&p._id)await Prospect.updateOne({_id:p._id},{$set:{contactName:String(out.detectedName).slice(0,80)}}).catch(()=>{});
  return {subject:String(out.subject).slice(0,120),body:String(out.body).trim()+signature(),need:draft.need};
 }catch{return null;}
}

export async function composeEmail(p:any,step=0){
 const t=await getTemplate();
 return (await aiEmail(p,step,t))||templateEmail(p,step,t);
}

/** What the next email would look like, for the dashboard preview. */
export async function previewEmail(prospectId?:string,draft?:any){
 const t={...(await getTemplate()),...(draft||{})};
 const p:any=prospectId?await Prospect.findById(prospectId).lean():await Prospect.findOne({leadScore:{$gte:NEED_THRESHOLD},status:{$in:['new','qualified']},publicEmail:{$nin:[null,'']},emailStatus:{$nin:['sent','bounced','replied','opted_out']}}).sort({leadScore:-1}).lean();
 const sample=p||{businessName:'Sharma Sweets',city:'Bhopal',industry:'restaurant',website:'https://sharmasweets.example',opportunities:['the site is not set up for mobile screens','there is no WhatsApp button for quick enquiries'],recommendedServices:['a modern, mobile-friendly website']};
 const mail=(await aiEmail(sample,0,t))||templateEmail(sample,0,t);
 return {to:sample.publicEmail||'(sample business)',businessName:sample.businessName,problems:sample.opportunities||[],...mail};
}

/**
 * Manual test from the dashboard: pick a category, give the business name and the person's
 * name (asked for when unknown), optionally a website to check. Writes and sends one email.
 */
export async function testSend(input:{to:string,name?:string,businessName?:string,category?:string,website?:string,send?:boolean}){
 const to=String(input.to||'').trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to))return {error:'Enter a valid email address.'};
 const name=String(input.name||'').trim();
 if(!name)return {needName:true,error:'What is the name of the person you are emailing? (Or write "team" if you do not know.)'};
 const industry=String(input.category||'other');
 let opportunities:string[]=[],recommendedServices:string[]=[],website='',textSnippet='';
 if(input.website){
  const {checkSite}=await import('./leadfinder.js');
  website=/^https?:\/\//.test(input.website)?input.website:'https://'+input.website;
  const r=await checkSite(website);opportunities=r.problems;recommendedServices=r.services;textSnippet=r.text||'';
 }
 const p={businessName:String(input.businessName||'your business').slice(0,120),contactName:/^team$/i.test(name)?'':name,industry,city:'Bhopal',website,opportunities,recommendedServices,audit:{textSnippet}};
 const mail=await composeEmail(p,0);
 if(!input.send)return {preview:true,to,problems:opportunities,...mail};
 if(!smtpConfigured())return {error:'SMTP is not set on Render (SMTP_HOST, SMTP_USER, SMTP_PASS).',...mail};
 try{
  const info:any=await deliver({to,subject:mail.subject,text:mail.body});
  return {sent:true,to,messageId:info.messageId,accepted:info.accepted,rejected:info.rejected,response:info.response,problems:opportunities,...mail};
 }catch(e:any){
  return {sent:false,to,error:smtpHelp(String(e?.message||e)),...mail};
 }
}

/** Turn common SMTP errors into something actionable. */
export function smtpHelp(msg:string){
 if(/535|Username and Password not accepted|BadCredentials/i.test(msg))return 'Gmail rejected the login. SMTP_PASS must be a 16-letter Gmail App Password (not your normal password), and 2-Step Verification must be on. '+msg;
 if(/ETIMEDOUT|ECONNREFUSED|ENOTFOUND|timeout/i.test(msg))return 'Could not reach the Gmail SMTP server. Render free plan blocks SMTP, so set up the Gmail sender (GMAIL_WEBHOOK_URL + GMAIL_WEBHOOK_SECRET). '+msg;
 return msg;
}

export async function sentToday(){
 return OutreachLog.countDocuments({day:istDay(),status:'sent'});
}

export async function runOutreach(opts:{limit?:number,dryRun?:boolean}={}){
 if(!smtpConfigured())throw new Error('Email sending is not set up on Render (GMAIL_WEBHOOK_URL + GMAIL_WEBHOOK_SECRET).');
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
  if(await OutreachLog.exists({email:to,step,status:'sent'}))continue;
  const mail=(await aiEmail(p,step,template))||templateEmail(p,step,template);
  if(opts.dryRun){await OutreachLog.create({prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,body:mail.body,status:'preview',day:istDay()});continue;}
  try{
   const info:any=await deliver({to,subject:mail.subject,text:mail.body});
   await OutreachLog.create({prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,body:mail.body,status:'sent',messageId:info.messageId,day:istDay(),sentAt:new Date()});
   await Prospect.updateOne({_id:p._id},{$set:{status:'contacted',emailStatus:'sent',lastContactedAt:new Date(),outreachStep:step+1,nextFollowUpAt:step===0?new Date(Date.now()+FOLLOW_UP_AFTER_DAYS*86400_000):null}});
   result.sent++;if(step===1)result.followUps++;
  }catch(e:any){
   const bounced=/5\d\d|user unknown|does not exist|no such user/i.test(String(e?.message));
   await OutreachLog.create({prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,status:'failed',error:smtpHelp(String(e?.message||e)).slice(0,500),day:istDay()});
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
