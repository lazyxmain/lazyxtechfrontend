import nodemailer from 'nodemailer';
import {env} from './config.js';
import {geminiGenerate} from './ai.js';
import {NEED_THRESHOLD} from './leadfinder.js';
import {Prospect,OutreachLog,Notification,Setting} from './models.js';
import {getSettings,eligibleLeads,checkContact,priorityOf,suppress,isSuppressed,syncInbox} from './outreach-pipeline.js';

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
  const r=await fetch(env.GMAIL_WEBHOOK_URL,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain'},body:JSON.stringify({secret:env.GMAIL_WEBHOOK_SECRET,to:m.to,subject:m.subject,body:m.text,name:env.OUTREACH_FROM_NAME,replyTo:env.SMTP_USER||undefined}),signal:AbortSignal.timeout(30000)});
  const raw=await r.text();let j:any={};try{j=JSON.parse(raw);}catch{throw new Error('Gmail sender did not return JSON. Check the Apps Script is deployed as a Web app with access "Anyone". '+raw.slice(0,160));}
  if(!r.ok||!j.sent)throw new Error('Gmail sender: '+(j.error||r.status));
  return {messageId:'gmail-'+Date.now(),accepted:[m.to],rejected:[],response:`sent via Gmail, ${j.remaining??'?'} sends left today`};
 }
 return mailer().sendMail({from:fromAddress(),to:m.to,subject:m.subject,text:m.text,replyTo:env.SMTP_USER});
}

/** Plain address in SMTP_FROM gets a friendly display name. */
const fromAddress=()=>{const f=(env.SMTP_FROM||env.SMTP_USER).trim();const addr=(f.match(/<([^>]+)>/)?.[1]||f).trim();return `${env.OUTREACH_FROM_NAME} <${addr}>`;};

let transport:any=null;
function mailer(){
 if(!transport)transport=nodemailer.createTransport({host:env.SMTP_HOST,port:env.SMTP_PORT,secure:env.SMTP_PORT===465,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS},connectionTimeout:15000,greetingTimeout:15000,socketTimeout:30000});
 return transport;
}

/** Brand-only sign-off (no personal name), with the website link. */
const SITE='https://www.lazyx.in';
const signature=()=>`\n\nBest regards,\nTeam LazyXTech\nWebsites | Mobile Apps | Custom Software\n${SITE} | WhatsApp +91 95163 66990\n\nNot relevant for you? Just reply "no" and we will not write again.`;
/** Short, professional "who we are" line with a link to our work. */
const ABOUT=`LazyXTech is a web and software studio. We design and build fast websites, online stores, mobile apps and custom business software for companies in India and abroad. You can see our recent work here: ${SITE}/case-studies`;

/** Editable in the dashboard. {{placeholders}} are filled per business. */
export type OutreachTemplate={mode:'ai'|'fixed',subject:string,body:string,followUpSubject:string,followUpBody:string};
export const DEFAULT_TEMPLATE:OutreachTemplate={
 mode:'ai',
 subject:'A quick idea for {{business}}',
 body:'Hello {{name}},\n\nWe came across {{business}} while looking at {{industry}} businesses in {{city}} and noticed one thing worth fixing: {{issue}}.\n\nWe can help with {{service}}, so more of the people who find you online turn into enquiries. {{offer}}\n\nLazyXTech is a web and software studio. We design and build fast websites, online stores, mobile apps and custom business software for companies in India and abroad. You can see our recent work here: https://www.lazyx.in/case-studies\n\nWould you be open to a 15-minute call this week? If you prefer, we can first send a short, free review of your current website.',
 followUpSubject:'Re: A quick idea for {{business}}',
 followUpBody:'Hello {{name}},\n\nFollowing up on our earlier note. If improving the online presence of {{business}} is on your list this quarter, we would be glad to share a free review with two or three practical quick wins, with no obligation.\n\nYou can learn more about us at https://www.lazyx.in.\n\nWould that be useful?'
};
export const PLACEHOLDERS=['name','business','city','industry','website','issue','issues','service','offer'];

export async function getTemplate():Promise<OutreachTemplate>{
 const doc:any=await Setting.findOne({key:'outreach_template'}).lean();
 const saved:any={...(doc?.value||{})};
 // Older saved templates used internal product names and a personal voice; fall back to the new defaults.
 for(const k of ['subject','body','followUpSubject','followUpBody'])if(typeof saved[k]==='string'&&/HRM|CRM|\bI came across\b|following up on my last/i.test(saved[k]))delete saved[k];
 return {...DEFAULT_TEMPLATE,...saved};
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
 salon:'online appointment booking, a clear service and price list, and a photo gallery of your work that brings in new clients',
 restaurant:'an online menu, table bookings and direct orders without paying high aggregator commissions',
 hotel:'direct room bookings on your own site, so you depend less on OTA commissions',
 healthcare:'online appointment booking and a site patients trust before they visit',
 education:'more admission enquiries, with courses, fees and results shown clearly',
 retail:'an online catalogue or store, with orders coming straight to WhatsApp',
 services:'a professional site that turns visitors into enquiries and calls',
 fitness:'membership sign-ups and class bookings online',
 other:'more enquiries from people searching on Google'
};

/** One concrete, industry-specific offer: what we would actually build for them. */
const OFFER:Record<string,string>={
 salon:'For salons we usually set up a booking page where clients pick a service, stylist and time slot, with reminders on WhatsApp, so the phone is not ringing all day and no-shows drop.',
 restaurant:'For restaurants we usually build a fast menu website with QR ordering and table reservations, and we also have our own restaurant POS (UpRestro) for orders and billing at the counter.',
 hotel:'For hotels we usually build a website with a direct booking engine and room gallery, and we also build hotel management software for rooms, bookings and guest records.',
 healthcare:'For clinics and doctors we usually build a clean, trustworthy site with online appointment booking, doctor profiles, timings and Google Maps, plus a simple patient enquiry system.',
 education:'For schools and institutes we usually build a site with courses, fees, results and an admission enquiry form that comes straight to your team.',
 retail:'For shops we usually build an online catalogue or Shopify store with WhatsApp ordering, so customers can browse and order without visiting.',
 services:'For service businesses we usually build a professional site with clear services, case examples and an enquiry form, plus simple software to track leads and follow-ups.',
 fitness:'For gyms and studios we usually build a site with plans, class timings, trainer profiles and online membership sign-up.',
 other:'We usually start with a fast, mobile-friendly website with clear services, Google Maps and a WhatsApp button, then add booking or ordering if it helps.'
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
 no_website:{subject:'A website for {{business}}?',line:'We searched for {{business}} online and could not find a website. Today most customers check Google before they call or visit, so they may be choosing a competitor who shows up there.',fix:'We can set up a fast, simple website with your services, photos, Google Maps and a WhatsApp button, usually within 1-2 weeks.'},
 site_down:{subject:'{{business}} website is not opening',line:'We tried to open {{website}} and it did not load for us. If customers see the same, they will likely go elsewhere.',fix:'We can fix or rebuild it on reliable hosting so it stays up.'},
 not_secure:{subject:'"Not secure" warning on {{website}}',line:'When we opened {{website}}, the browser showed a "Not secure" warning because the site has no HTTPS. That warning makes many visitors leave.',fix:'We can add HTTPS and modernise the site so it looks trustworthy.'},
 mobile:{subject:'{{business}} website on mobile',line:'We opened {{website}} on a phone and it is not set up for mobile screens, which is where most of your visitors come from.',fix:'We can make it fully mobile-friendly and faster.'},
 slow:{subject:'{{website}} is loading slowly',line:'{{website}} took a long time to load when we checked it. Slow sites lose visitors before they even see your offer.',fix:'We can speed it up or rebuild it on a faster setup.'},
 builder:{subject:'Idea for the {{business}} website',line:'We noticed {{website}} is built on a website builder, which limits speed, SEO and how you can grow it.',fix:'We can move you to a faster site that you fully own.'},
 seo:{subject:'{{business}} on Google search',line:'We looked at {{website}} and a few basic SEO settings are missing ({{issue}}), so Google has a harder time showing you in search.',fix:'We can fix these quickly so more people find you.'},
 growth:{subject:'Quick idea for {{business}}',line:'We had a look at {{website}}. It works, and there is room to get more out of it.',fix:'We can help with {{service}}.'}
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
  angle:ANGLE[p.industry]||ANGLE.other,
  offer:OFFER[p.industry]||OFFER.other
 } as Record<string,string>;
}
const fill=(text:string,v:Record<string,string>)=>text.replace(/\{\{\s*(\w+)\s*\}\}/g,(_,k)=>v[k]??'');

/** Automatic email: chosen by the business's main need and its industry. */
export function autoEmail(p:any){
 const v=vars(p);const n=NEED_TEXT[needOf(p)];
 const body=`Hello ${v.name},\n\n${fill(n.line,v)}\n\n${fill(n.fix,v)} For a ${v.industry} business like yours, that also means ${v.angle}.\n\n${v.offer}\n\n${ABOUT}\n\nWould you be open to a 15-minute call this week? If you prefer, we can first send a short, free review of your current setup.`;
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
 const prompt=`Rewrite this cold email so it sounds personal, modern and professional (max 140 words). Keep the facts, the main problem, the industry-specific offer and the ask. Keep the sentence with the link https://www.lazyx.in/case-studies exactly as it is. Plain text, no hype, no fake claims, no statistics, no other links, no signature. Never mention internal product names such as HRM or CRM.
Sender: the LazyXTech team (a web and software studio). Write as "we", never as one person, and never use a personal name for the sender. Professional, modern, warm tone.
Business: ${p.businessName}. Industry: ${p.industry}. City: ${p.city}. Website: ${p.website||'none'}. Problems found: ${(p.opportunities||[]).join('; ')||'none recorded'}.
Known contact name: ${p.contactName||'unknown'}.
${p.audit?.textSnippet?`Text from their website (use it to find the owner's or doctor's name if clearly stated, and one specific detail about the business):\n"""${String(p.audit.textSnippet).slice(0,1800)}"""`:''}
Greeting rule: use the person's name only if it is known or clearly stated on their website; otherwise greet "Hello ${p.businessName} team".
Draft:
"""${draft.body.replace(signature(),'')}"""
Return JSON: {"subject": string (max 8 words, no emojis), "body": string, "detectedName": string (empty if not found)}.`;
 try{
  const {text}=await geminiGenerate(prompt,{json:true,temperature:0.5,maxOutputTokens:4096,timeoutMs:60000});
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

/**
 * The daily run. Same flow for every lead source (OpenStreetMap finder, n8n AI prospecting, imports):
 * 1. Read replies and bounces from Gmail, stop follow-ups for them.
 * 2. Send due follow-ups.
 * 3. Approval mode: send the drafts the owner approved, then prepare the next drafts for review.
 *    Auto mode: write and send emails to the best eligible leads straight away.
 * Respects the pause switch and the daily limit set in the dashboard.
 */
export async function runOutreach(opts:{limit?:number,dryRun?:boolean}={}){
 if(!smtpConfigured())throw new Error('Email sending is not set up on Render (GMAIL_WEBHOOK_URL + GMAIL_WEBHOOK_SECRET).');
 const settings=await getSettings();
 const inbox=await syncInbox().catch((e:any)=>({ok:false,reason:String(e?.message||e)}));
 const cap=Math.max(0,Math.min(settings.dailyLimit,100));
 const already=await sentToday();
 // opts.limit = a small batch (dashboard button, first test); never above what is left for today.
 let room=Math.max(0,Math.min(cap-already,opts.limit??Infinity));
 const result:any={day:istDay(),cap,alreadySent:already,sent:0,failed:0,followUps:0,drafted:0,skippedLeads:0,inbox,mode:settings.requireApproval?'approval':'auto',skipped:settings.paused?'paused from the dashboard':room===0?'daily limit reached':''};
 if(settings.paused||!room)return result;
 const template=await getTemplate();

 const send=async(p:any,step:number,mail:{subject:string,body:string},draftId?:any)=>{
  const to=String(p.publicEmail).toLowerCase();
  if(opts.dryRun){await OutreachLog.create({prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,body:mail.body,status:'preview',day:istDay(),source:p.sourceType});return;}
  try{
   const info:any=await deliver({to,subject:mail.subject,text:mail.body});
   const doc={prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,body:mail.body,status:'sent',messageId:info.messageId,day:istDay(),sentAt:new Date(),source:p.sourceType,priority:priorityOf(p)};
   if(draftId)await OutreachLog.updateOne({_id:draftId},{$set:doc});else await OutreachLog.create(doc);
   await Prospect.updateOne({_id:p._id},{$set:{status:'contacted',emailStatus:'sent',lastContactedAt:new Date(),outreachStep:step+1,nextFollowUpAt:step===0?new Date(Date.now()+FOLLOW_UP_AFTER_DAYS*86400_000):null}});
   result.sent++;if(step===1)result.followUps++;room--;
  }catch(e:any){
   const msg=String(e?.message||e);const bounced=/5\d\d|user unknown|does not exist|no such user|bad recipient/i.test(msg);
   const doc={prospectId:p._id,email:to,businessName:p.businessName,step,subject:mail.subject,body:mail.body,status:'failed',error:smtpHelp(msg).slice(0,500),day:istDay(),source:p.sourceType};
   if(draftId)await OutreachLog.updateOne({_id:draftId},{$set:doc});else await OutreachLog.create(doc);
   if(bounced){await Prospect.updateOne({_id:p._id},{$set:{emailStatus:'bounced'}});await suppress(to,'bounced');}
   result.failed++;
  }
  // Space out sends so they look like a person writing, not a blast.
  await new Promise(r=>setTimeout(r,8000+Math.random()*12000));
 };

 // Follow-ups first (one per lead, 4 days after the first email, never after a reply).
 const followUps=await Prospect.find({status:'contacted',emailStatus:'sent',outreachStep:1,lastContactedAt:{$lte:new Date(Date.now()-FOLLOW_UP_AFTER_DAYS*86400_000)},publicEmail:{$nin:[null,'']}}).sort({lastContactedAt:1}).limit(Math.ceil(room/3)).lean();
 for(const p of followUps){
  if(room<=0||(await getSettings()).paused)break;
  if(await isSuppressed(String(p.publicEmail))||await OutreachLog.exists({email:String(p.publicEmail).toLowerCase(),step:1,status:'sent'}))continue;
  await send(p,1,templateEmail(p,1,template));
 }

 if(settings.requireApproval){
  const approved=await OutreachLog.find({status:'approved',step:0}).sort({priority:-1,approvedAt:1}).limit(room).lean();
  for(const d of approved){
   if(room<=0||(await getSettings()).paused)break;
   const p:any=await Prospect.findById((d as any).prospectId).lean();
   if(!p||await checkContact(p)){await OutreachLog.updateOne({_id:d._id},{$set:{status:'skipped',error:'Not sent: contact no longer eligible'}});continue;}
   await send(p,0,{subject:(d as any).subject,body:(d as any).body},d._id);
  }
  // Keep a review queue ready for tomorrow (up to one day's worth).
  const waiting=await OutreachLog.countDocuments({status:'pending'});
  const leads=await eligibleLeads(Math.max(0,settings.dailyLimit-waiting),settings);
  for(const p of leads){
   const mail=await composeEmail(p,0);
   await OutreachLog.create({prospectId:p._id,email:String(p.publicEmail).toLowerCase(),businessName:p.businessName,step:0,subject:mail.subject,body:mail.body,status:'pending',day:istDay(),source:p.sourceType,priority:priorityOf(p)});
   await Prospect.updateOne({_id:p._id},{$set:{emailStatus:'needs_review',opportunities:p.opportunities||[]}});
   result.drafted++;
  }
 }else{
  const leads=await eligibleLeads(room,settings);
  for(const p of leads){
   if(room<=0||(await getSettings()).paused)break;
   await send(p,0,await composeEmail(p,0));
   if(p.opportunities?.length)await Prospect.updateOne({_id:p._id,opportunities:{$size:0}},{$set:{opportunities:p.opportunities}}).catch(()=>{});
  }
 }
 if(result.sent||result.failed||result.drafted)await Notification.create({type:'cold_email',title:`Cold email: ${result.sent} sent today`,message:`${result.sent} sent (${result.followUps} follow-ups), ${result.failed} failed${result.drafted?`, ${result.drafted} drafts waiting for approval`:''}. Daily limit ${cap}.`}).catch(()=>{});
 return result;
}

/** Owner actions on drafts from the dashboard. */
export async function reviewDraft(id:string,action:'approve'|'skip'|'edit',input:any={}){
 const d:any=await OutreachLog.findById(id);if(!d||!['pending','approved'].includes(d.status))throw new Error('Draft not found or already sent.');
 if(action==='edit'){if(typeof input.subject==='string'&&input.subject.trim())d.subject=input.subject.slice(0,200);if(typeof input.body==='string'&&input.body.trim())d.body=input.body.slice(0,6000);await d.save();return {ok:true};}
 if(action==='approve'){d.status='approved';d.approvedAt=new Date();await d.save();await Prospect.updateOne({_id:d.prospectId},{$set:{emailStatus:'approved'}});return {ok:true};}
 d.status='skipped';await d.save();await Prospect.updateOne({_id:d.prospectId},{$set:{emailStatus:'not_ready',status:'lost'}});return {ok:true};
}

/** Owner marks what happened next with a lead (feeds the Leads/CRM status). */
export async function markProspect(id:string,outcome:'replied'|'interested'|'meeting'|'converted'|'not_interested'|'unsubscribe'){
 const p:any=await Prospect.findById(id);if(!p)throw new Error('Lead not found.');
 const set:any={nextFollowUpAt:null};
 if(outcome==='replied'){set.status='replied';set.emailStatus='replied';}
 if(outcome==='interested'){set.status='interested';set.emailStatus='replied';}
 if(outcome==='meeting'){set.status='meeting';set.emailStatus='replied';}
 if(outcome==='converted'){set.status='won';set.emailStatus='replied';}
 if(outcome==='not_interested'){set.status='lost';}
 if(outcome==='unsubscribe'){set.status='do_not_contact';set.emailStatus='opted_out';if(p.publicEmail)await suppress(p.publicEmail,'asked to stop');}
 await Prospect.updateOne({_id:id},{$set:set});
 return {ok:true};
}

export async function outreachLog(opts:{page?:number,status?:string,q?:string}={}){
 const page=Math.max(1,Number(opts.page)||1),size=25;
 const filter:any={status:{$in:['sent','failed']}};
 if(opts.status==='sent'||opts.status==='failed')filter.status=opts.status;
 if(opts.q){const rx=new RegExp(String(opts.q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').slice(0,80),'i');filter.$or=[{businessName:rx},{email:rx},{subject:rx}];}
 const [total,logs]=await Promise.all([OutreachLog.countDocuments(filter),OutreachLog.find(filter).sort({createdAt:-1}).skip((page-1)*size).limit(size).lean()]);
 const ids=logs.map((l:any)=>l.prospectId).filter(Boolean);
 const ps=await Prospect.find({_id:{$in:ids}}).select('businessName contactName industry city state website publicEmail publicPhone audit.address audit.summary opportunities recommendedServices leadScore status emailStatus outreachStep nextFollowUpAt sourceUrl').lean();
 const byId=new Map(ps.map((p:any)=>[String(p._id),p]));
 return {page,size,total,items:logs.map((l:any)=>{const p:any=byId.get(String(l.prospectId))||{};return {
  id:l._id,sentAt:l.sentAt||l.createdAt,status:l.status,error:l.error||'',step:l.step,followUp:l.step===1,subject:l.subject,body:l.body,email:l.email,
  business:{name:p.businessName||l.businessName,contact:p.contactName||'',industry:p.industry||'',city:p.city||'',state:p.state||'',address:p.audit?.address||'',phone:p.publicPhone||'',website:p.website||'',mapUrl:p.sourceUrl||'',
   problems:p.opportunities||[],services:p.recommendedServices||[],score:p.leadScore??null,status:p.status||'',emailStatus:p.emailStatus||'',nextFollowUpAt:p.nextFollowUpAt||null}
 };})};
}

export async function outreachSummary(){
 const today=istDay();
 const since=istDay(new Date(Date.now()-13*86400_000));
 const [todaySent,totalSent,totalFailed,replied,ready,daily,recent]=await Promise.all([
  OutreachLog.countDocuments({day:today,status:'sent'}),
  OutreachLog.countDocuments({status:'sent'}),
  OutreachLog.countDocuments({status:'failed'}),
  Prospect.countDocuments({emailStatus:'replied'}),
  Prospect.countDocuments({leadScore:{$gte:NEED_THRESHOLD},status:{$in:['new','qualified']},emailStatus:{$nin:['sent','bounced','replied','opted_out','needs_review','approved']},publicEmail:{$nin:[null,'']}}),
  OutreachLog.aggregate([{$match:{day:{$gte:since},status:'sent'}},{$group:{_id:'$day',count:{$sum:1}}},{$sort:{_id:1}}]),
  OutreachLog.find({status:{$in:['sent','failed']}}).sort({createdAt:-1}).limit(30).select('businessName email subject status step error createdAt').lean()
 ]);
 const byDay=new Map(daily.map((d:any)=>[d._id,d.count]));
 const days=Array.from({length:14},(_,i)=>{const d=istDay(new Date(Date.now()-(13-i)*86400_000));return {day:d,sent:byDay.get(d)||0};});
 const st=await getSettings();
 return {configured:smtpConfigured(),paused:st.paused,dailyLimit:st.dailyLimit,today:todaySent,totalSent,totalFailed,replied,readyToEmail:ready,replyRate:totalSent?Math.round(replied/totalSent*1000)/10:0,days,recent};
}
