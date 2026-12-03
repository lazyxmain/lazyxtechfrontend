import {resolveMx} from 'node:dns/promises';
import {env} from './config.js';
import {Prospect,OutreachLog,Setting,Suppression,ActivityLog,Notification} from './models.js';

/**
 * Controls and safety rules for the one cold email system (outreach.ts). Every lead source
 * feeds the same Prospect collection: the OpenStreetMap finder, n8n AI prospecting, CSV import.
 */

export type OutreachSettings={paused:boolean,dailyLimit:number,requireApproval:boolean,minScore:number,sources:string[]};
const DEFAULTS:OutreachSettings={paused:false,dailyLimit:env.OUTREACH_DAILY_LIMIT,requireApproval:false,minScore:50,sources:['osm','n8n','manual','import']};

export async function getSettings():Promise<OutreachSettings>{
 const doc:any=await Setting.findOne({key:'outreach_settings'}).lean();
 return {...DEFAULTS,...(doc?.value||{})};
}
export async function saveSettings(input:any){
 const cur=await getSettings();const next:any={...cur};
 if(typeof input.paused==='boolean')next.paused=input.paused;
 if(typeof input.requireApproval==='boolean')next.requireApproval=input.requireApproval;
 // Gmail free sends ~100/day in total; keep cold email well below that.
 if(input.dailyLimit!==undefined)next.dailyLimit=Math.max(0,Math.min(50,Math.round(Number(input.dailyLimit)||0)));
 if(input.minScore!==undefined)next.minScore=Math.max(0,Math.min(100,Math.round(Number(input.minScore)||0)));
 if(Array.isArray(input.sources))next.sources=input.sources.filter((x:any)=>['osm','n8n','manual','import'].includes(x));
 await Setting.updateOne({key:'outreach_settings'},{$set:{value:next}},{upsert:true});
 if(cur.paused!==next.paused)await ActivityLog.create({action:next.paused?'outreach_paused':'outreach_resumed',entity:'outreach',metadata:{at:new Date()}}).catch(()=>{});
 return next;
}

/** Who we never write to: government, directories, role/no-reply inboxes and suppressed contacts. */
const BLOCKED_DOMAIN=/(\.gov(\.[a-z]{2})?|\.nic\.in|\.mil|\.gouv\.[a-z]+|\.police\.[a-z.]+)$|(^|\.)(justdial|indiamart|sulekha|tradeindia|yellowpages|exportersindia|example|test)\./i;
const BLOCKED_LOCAL=/^(no-?reply|do-?not-?reply|abuse|postmaster|mailer-daemon|privacy|legal|complaints?|grievance|webmaster|hostmaster|unsubscribe)\b/i;

export async function isSuppressed(email:string){
 const e=email.toLowerCase();const domain=e.split('@')[1]||'';
 return Boolean(await Suppression.exists({value:{$in:[e,domain]}}));
}
export async function suppress(value:string,reason:string,kind:'email'|'domain'='email'){
 const v=String(value||'').trim().toLowerCase();if(!v)return;
 await Suppression.updateOne({value:v},{$set:{kind,reason}},{upsert:true}).catch(()=>{});
}

const mxCache=new Map<string,boolean>();
async function hasMx(domain:string){
 if(mxCache.has(domain))return mxCache.get(domain)!;
 let ok=false;try{ok=(await resolveMx(domain)).length>0;}catch{ok=false;}
 mxCache.set(domain,ok);return ok;
}

/** Checks one address before we write to it. Returns a reason when it must be skipped. */
export async function checkContact(p:any):Promise<string>{
 const email=String(p.publicEmail||'').trim().toLowerCase();
 if(!/^[^\s@]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email))return 'invalid email address';
 const [local,domain]=email.split('@');
 if(BLOCKED_LOCAL.test(local))return 'role or no-reply address';
 if(BLOCKED_DOMAIN.test(domain))return 'government or directory domain';
 if(/government|municipal|nagar nigam|collectorate|police|court|ministry|department of/i.test(String(p.businessName||'')))return 'government institution';
 if(await isSuppressed(email))return 'unsubscribed or blocked';
 if(!(await hasMx(domain)))return 'email domain cannot receive mail';
 // Same email or same business already written to (any source).
 if(await OutreachLog.exists({email,step:0,status:'sent'}))return 'already emailed';
 if(await Prospect.exists({_id:{$ne:p._id},publicEmail:email,emailStatus:{$in:['sent','replied','opted_out','bounced']}}))return 'already emailed (another record)';
 return '';
}

/** Higher first: lead score, a completed audit with real findings, a clear service to offer. */
export function priorityOf(p:any){
 const findings=(p.opportunities||[]).length||(p.audit?.summary?1:0);
 return Math.round((p.leadScore||0)+(p.auditStatus==='completed'?10:0)+Math.min(findings,5)*3+((p.recommendedServices||[]).length?5:0)+(p.sourceType==='n8n'?3:0));
}

/** n8n leads often carry findings only as an audit summary; turn it into findings the email can use. */
export function normaliseFindings(p:any){
 if((p.opportunities||[]).length)return p;
 const summary=String(p.audit?.summary||p.audit?.audit_summary||'').trim();
 if(!summary)return p;
 const parts=summary.split(/(?<=[.;])\s+|\n+/).map(s=>s.replace(/^[-*•\d.)\s]+/,'').trim()).filter(s=>s.length>12&&s.length<200).slice(0,5);
 return {...p,opportunities:parts.map(s=>s.replace(/[.;]$/,'').replace(/^./,c=>c.toLowerCase()))};
}

/** Eligible, verified, prioritised leads that have not been emailed yet. */
export async function eligibleLeads(limit:number,s:OutreachSettings){
 const sourceFilter=s.sources.includes('manual')?{$or:[{sourceType:{$in:s.sources}},{sourceType:{$exists:false}}]}:{sourceType:{$in:s.sources}};
 const raw=await Prospect.find({leadScore:{$gte:s.minScore},status:{$in:['new','qualified']},emailStatus:{$nin:['sent','bounced','replied','opted_out','needs_review','approved']},publicEmail:{$nin:[null,'']},outreachStep:{$in:[0,null]},...sourceFilter}).sort({leadScore:-1,createdAt:1}).limit(400).lean();
 raw.sort((a:any,b:any)=>priorityOf(b)-priorityOf(a));
 const out:any[]=[];
 for(const p of raw){
  if(out.length>=limit)break;
  const reason=await checkContact(p);
  if(reason){if(/government|role|directory|invalid|cannot receive|already emailed/.test(reason))await Prospect.updateOne({_id:p._id},{$set:{status:'lost',emailStatus:'not_ready',notes:((p.notes?p.notes+' | ':'')+'Not emailed: '+reason).slice(0,2000)}});continue;}
  out.push(normaliseFindings(p));
 }
 return out;
}

/**
 * Replies and bounces, read from the agency Gmail by the Apps Script (action "inbox").
 * Replies mark the lead as replied (and stop follow-ups); "no / stop / unsubscribe" adds it to
 * the suppression list; bounces mark the email as bounced.
 */
export async function syncInbox(){
 if(!env.GMAIL_WEBHOOK_URL||!env.GMAIL_WEBHOOK_SECRET)return {ok:false,reason:'Gmail sender not configured'};
 let j:any={};
 try{
  const r=await fetch(env.GMAIL_WEBHOOK_URL,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain'},body:JSON.stringify({secret:env.GMAIL_WEBHOOK_SECRET,action:'inbox',days:14}),signal:AbortSignal.timeout(60000)});
  j=JSON.parse(await r.text());
 }catch(e:any){return {ok:false,reason:'could not read inbox: '+String(e?.message||e).slice(0,120)};}
 if(!Array.isArray(j.replies))return {ok:false,reason:/bad recipient/.test(String(j.error))?'Apps Script needs the new version (inbox reading)':String(j.error||'no data')};
 let replied=0,optedOut=0,bounced=0;
 for(const m of j.replies){
  const from=String(m.from||'').toLowerCase().match(/[^\s<]+@[^\s>]+/)?.[0]||'';if(!from)continue;
  const p:any=await Prospect.findOne({publicEmail:from,emailStatus:{$in:['sent']}});if(!p)continue;
  const stop=/^\s*(no\b|stop|unsubscribe|remove me|not interested)/i.test(String(m.snippet||''));
  await Prospect.updateOne({_id:p._id},{$set:{emailStatus:stop?'opted_out':'replied',status:stop?'do_not_contact':'replied',nextFollowUpAt:null,notes:((p.notes?p.notes+' | ':'')+`Reply ${new Date(m.date||Date.now()).toISOString().slice(0,10)}: ${String(m.snippet||'').slice(0,160)}`).slice(0,2000)}});
  await ActivityLog.create({action:stop?'outreach_opt_out':'outreach_reply',entity:'prospect',entityId:p._id,metadata:{from,subject:m.subject,snippet:String(m.snippet||'').slice(0,300),date:m.date}});
  if(stop){await suppress(from,'replied no / unsubscribe');optedOut++;}else{replied++;await Notification.create({type:'cold_email_reply',title:`Reply from ${p.businessName}`,message:String(m.snippet||'').slice(0,200)}).catch(()=>{});}
 }
 for(const b of (j.bounces||[])){
  const to=String(b.to||'').toLowerCase();if(!to)continue;
  const p:any=await Prospect.findOneAndUpdate({publicEmail:to,emailStatus:'sent'},{$set:{emailStatus:'bounced',nextFollowUpAt:null}});
  if(p){bounced++;await suppress(to,'bounced');await OutreachLog.updateMany({email:to,status:'sent'},{$set:{status:'failed',error:'Bounced: '+String(b.reason||'mailbox does not exist').slice(0,200)}});}
 }
 return {ok:true,replied,optedOut,bounced,checked:j.replies.length};
}

/** Pipeline for the dashboard: one status per lead, newest activity first. */
export async function pipeline(opts:{stage?:string,page?:number}={}){
 const now=new Date();
 const stages:Record<string,any>={
  pending:{emailStatus:'needs_review'},
  approved:{emailStatus:'approved'},
  sent:{emailStatus:'sent',status:'contacted'},
  failed:{emailStatus:'bounced'},
  replied:{emailStatus:'replied',status:{$in:['replied','interested','meeting']}},
  follow_up:{emailStatus:'sent',outreachStep:1,nextFollowUpAt:{$lte:now}},
  converted:{status:'won'},
  ready:{publicEmail:{$nin:[null,'']},emailStatus:{$nin:['sent','bounced','replied','opted_out','needs_review','approved']},status:{$in:['new','qualified']}},
  opted_out:{emailStatus:'opted_out'},
 };
 const failedIds=await OutreachLog.distinct('prospectId',{status:'failed',createdAt:{$gte:new Date(Date.now()-30*86400_000)}});
 stages.failed={$or:[{emailStatus:'bounced'},{_id:{$in:failedIds},emailStatus:{$ne:'sent'}}]};
 const counts:any={};
 await Promise.all(Object.entries(stages).map(async([k,f])=>{counts[k]=await Prospect.countDocuments(f);}));
 counts.failedSends=await OutreachLog.countDocuments({status:'failed'});
 const stage=opts.stage&&stages[opts.stage]?opts.stage:'sent';
 const page=Math.max(1,Number(opts.page)||1),size=25;
 const items=await Prospect.find(stages[stage]).sort({updatedAt:-1}).skip((page-1)*size).limit(size)
  .select('businessName industry city publicEmail publicPhone website leadScore sourceType status emailStatus lastContactedAt nextFollowUpAt outreachStep notes opportunities audit.summary auditStatus').lean();
 const ids=items.map((x:any)=>x._id);
 const logs=await OutreachLog.find({prospectId:{$in:ids},status:{$in:['pending','approved','sent','failed']}}).sort({createdAt:-1}).select('prospectId status step subject body error sentAt createdAt').lean();
 const byP=new Map<string,any[]>();for(const l of logs){const k=String((l as any).prospectId);byP.set(k,[...(byP.get(k)||[]),l]);}
 return {stage,counts,page,size,total:counts[stage]??items.length,items:items.map((x:any)=>({...x,priority:priorityOf(x),history:byP.get(String(x._id))||[]}))};
}

/** Counts only (no names or emails): safe to print in public GitHub Action logs. */
export async function outreachReport(){
 const s=await getSettings();
 const bySource=await Prospect.aggregate([{$group:{_id:{source:{$ifNull:['$sourceType','manual']},hasEmail:{$gt:[{$strLenCP:{$ifNull:['$publicEmail','']}},3]},emailStatus:'$emailStatus',eligibleScore:{$gte:['$leadScore',s.minScore]}},n:{$sum:1}}}]);
 const today=await OutreachLog.aggregate([{$match:{day:new Date(Date.now()+5.5*3600_000).toISOString().slice(0,10)}},{$group:{_id:{status:'$status',source:'$source'},n:{$sum:1}}}]);
 return {settings:s,bySource:bySource.map((x:any)=>({...x._id,n:x.n})),today:today.map((x:any)=>({...x._id,n:x.n}))};
}
