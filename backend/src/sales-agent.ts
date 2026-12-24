import {CITIES,findLeadsIn,mobileOf,isChain,NEED_THRESHOLD} from './leadfinder.js';
import {needOf} from './outreach.js';
import {suppress} from './outreach-pipeline.js';
import {Prospect,SalesLead,ActivityLog,Notification} from './models.js';

/**
 * Sales agent: every day it prepares a list of businesses with no website or a weak one, each with
 * a WhatsApp / Instagram message ready to send. Free sources only (OpenStreetMap + the business's
 * own site). Messages are opened and sent by hand: automated WhatsApp or Instagram DMs to strangers
 * break their rules and get the number or account banned.
 */

export const DAILY_TARGET=25;
const FOLLOW_UP_DAYS=3,MAX_FOLLOW_UPS=2;
const istDay=(d=new Date())=>new Date(d.getTime()+5.5*3600_000).toISOString().slice(0,10);
const GOVT=/government|govt|municipal|nagar nigam|collectorate|police|court|ministry|department of|kendriya vidyalaya|navodaya|aiims/i;

/** One short finding per need, in English and in simple Hinglish. */
const FINDING:Record<string,{en:string,hi:string}>={
 no_website:{en:'we could not find a website for {b}',hi:'{b} ki koi website humein online nahi mili'},
 site_down:{en:'your website {w} did not open when we tried it',hi:'aapki website {w} humare yahan open nahi hui'},
 not_secure:{en:'your website {w} shows a "Not secure" warning in the browser',hi:'aapki website {w} par browser "Not secure" warning dikha raha hai'},
 mobile:{en:'your website {w} is not set up for phone screens',hi:'aapki website {w} mobile par theek se fit nahi hoti'},
 slow:{en:'your website {w} loads slowly',hi:'aapki website {w} kaafi slow khulti hai'},
 builder:{en:'your website {w} runs on a basic website builder, which limits speed and Google ranking',hi:'aapki website {w} basic website builder par hai, jisse speed aur Google ranking limited rehti hai'},
 outdated:{en:'your website {w} looks out of date',hi:'aapki website {w} thodi purani lag rahi hai'},
 seo:{en:'your website {w} is missing basic Google settings',hi:'aapki website {w} mein Google ki basic settings missing hain'},
 whatsapp:{en:'your website {w} has no WhatsApp button for enquiries',hi:'aapki website {w} par enquiry ke liye WhatsApp button nahi hai'},
 growth:{en:'your website {w} could bring in more enquiries',hi:'aapki website {w} se aur zyada enquiries aa sakti hain'},
};
const VALUE:Record<string,{en:string,hi:string}>={
 salon:{en:'online booking, price list and photos',hi:'online booking, price list aur photos'},
 restaurant:{en:'a menu, table booking and direct orders',hi:'menu, table booking aur direct orders'},
 hotel:{en:'direct room booking without OTA commission',hi:'bina OTA commission ke direct room booking'},
 healthcare:{en:'online appointments, timings and doctor profiles',hi:'online appointment, timings aur doctor profiles'},
 education:{en:'courses, fees and an admission enquiry form',hi:'courses, fees aur admission enquiry form'},
 retail:{en:'a product catalogue with WhatsApp orders',hi:'product catalogue aur WhatsApp orders'},
 services:{en:'your services and an enquiry form',hi:'aapki services aur enquiry form'},
 fitness:{en:'plans, timings and online sign-up',hi:'plans, timings aur online sign-up'},
 other:{en:'your services, location and a WhatsApp button',hi:'aapki services, location aur WhatsApp button'},
};
const pick=<T>(list:T[],seed:string)=>{let h=0;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;return list[h%list.length];};

/** Ready-to-send texts. The wording varies by business so the messages are not identical copies. */
export function salesMessages(p:any){
 const need=needOf(p);const v=VALUE[p.industry]||VALUE.other;
 const site=String(p.website||'').replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'');
 const f=(s:string)=>s.replace('{b}',p.businessName).replace('{w}',site);
 const fEn=f(FINDING[need].en),fHi=f(FINDING[need].hi);const none=need==='no_website';const b=p.businessName;
 const en=pick([
  `Hello, this is LazyXTech, a web studio from India. We came across ${b} and noticed that ${fEn}.`,
  `Hi ${b} team, LazyXTech here (we build websites). A quick note: ${fEn}.`,
  `Hello ${b} team. We are LazyXTech, a small web studio. We looked you up online and ${fEn}.`],b)
  +(none?` We can make a simple one with ${v.en}. Can we share a sample for your type of business?`:` We can fix it and add ${v.en}. Can we send you a free list of what to improve?`);
 const hi=pick([
  `Namaste, hum LazyXTech se hain, websites banate hain. ${b} dekha, aur ${fHi}.`,
  `Namaste ${b} team, LazyXTech se baat kar rahe hain. Humne dekha ki ${fHi}.`,
  `Hello ji, hum LazyXTech (web studio) se hain. Ek choti si baat batani thi: ${fHi}.`],b)
  +(none?` Hum simple website bana sakte hain jisme ${v.hi} ho. Kya aapko ek sample bhej dein?`:` Hum ise theek karke ${v.hi} bhi add kar sakte hain. Kya free mein improvement list bhej dein?`);
 return {need,messages:{en,hi,
  followEn:`Hello again from LazyXTech. Did you get a chance to see our message about ${b}? We can share ${none?'a sample':'the free list'} here, no obligation.`,
  followHi:`Namaste, LazyXTech se. ${b} ke baare mein humara message dekha aapne? ${none?'Sample':'Free list'} yahin bhej sakte hain, koi zabardasti nahi.`}};
}

/** Businesses we already know, best first, that are reachable and not on today's or any earlier list. */
async function candidates(limit:number,info:{pool?:number}={}){
 const taken=await SalesLead.distinct('prospectId');
 const list=await Prospect.find({_id:{$nin:taken},leadScore:{$gte:NEED_THRESHOLD},status:{$nin:['do_not_contact','replied','interested','meeting','won']},emailStatus:{$nin:['opted_out','replied']},
  $or:[{publicPhone:{$nin:[null,'']}},{instagram:{$nin:[null,'']}},{whatsapp:{$nin:[null,'']}}]}).sort({leadScore:-1,createdAt:-1}).limit(1500).lean() as any[];
 const ok:any[]=[];const usedRows=await SalesLead.find().select('whatsapp instagram').lean() as any[];const used=new Set(usedRows.flatMap(x=>[x.whatsapp,x.instagram]).filter(Boolean));
 for(const p of list){
  if(GOVT.test(p.businessName)||isChain(p.businessName)||p.audit?.blocked)continue;
  p.whatsapp=p.whatsapp||mobileOf(p.publicPhone,p.city);
  ok.push(p);
 }
 info.pool=ok.length;
 // WhatsApp first, then Instagram, then a phone call. Bhopal first inside each group, then no website / dead website.
 const rank=(p:any)=>(p.whatsapp?100:p.instagram?70:0)+(p.city==='Bhopal'?30:0)+(p.leadScore||0)/5+(p.emailStatus==='sent'?-20:0);
 // One message per number or account, even when a business has several branches.
 return ok.sort((a,b)=>rank(b)-rank(a)).filter(p=>{const k=p.whatsapp||p.instagram;if(!k)return true;if(used.has(k))return false;used.add(k);return true;}).slice(0,limit);
}

/** Makes today's list. Safe to call again: it only fills what is missing. */
export async function runSalesAgent(opts:{count?:number,city?:string}={}){
 const day=istDay();const target=Math.max(1,Math.min(30,opts.count||DAILY_TARGET));
 const have=await SalesLead.countDocuments({day});
 if(have>=target)return {day,created:0,total:have,searched:[]};
 const need=target-have;
 // Look at Bhopal and two other cities a day for new businesses, then pick the best from everything we know.
 const n=Math.floor((Date.now()+5.5*3600_000)/86400_000);const rest=CITIES.slice(1);
 const chosen=opts.city?CITIES.filter(c=>c.city.toLowerCase()===String(opts.city).toLowerCase()):[CITIES[0],rest[n*2%rest.length],rest[(n*2+1)%rest.length]];
 const searched:any[]=[];
 for(const c of chosen){
  try{const r=await findLeadsIn(c,{max:40,mode:'phone'});searched.push({city:c.city,found:r.found,new:r.new,withDm:r.withDm,needHelp:r.needHelp});}
  catch(e:any){searched.push({city:c.city,error:String(e?.message||e).slice(0,120)});}
 }
 let created=0;const channels={whatsapp:0,instagram:0,call:0};
 const info:{pool?:number}={};
 for(const p of await candidates(need,info)){
  const {need:why,messages}=salesMessages(p);
  try{
   await SalesLead.create({day,prospectId:p._id,businessName:p.businessName,industry:p.industry,city:p.city,phone:p.publicPhone,whatsapp:p.whatsapp,instagram:p.instagram,
    email:p.emailStatus==='bounced'||p.emailCheck==='unverified'?'':p.publicEmail,website:p.website,mapUrl:p.sourceUrl,need:why,problems:(p.opportunities||[]).slice(0,5),score:p.leadScore,messages,status:'new'});
   if(p.whatsapp)await Prospect.updateOne({_id:p._id},{$set:{whatsapp:p.whatsapp}});
   created++;channels[p.whatsapp?'whatsapp':p.instagram?'instagram':'call']++;
  }catch(e:any){if(e?.code!==11000)throw e;}
 }
 if(created){
  await ActivityLog.create({action:'agent_note',entity:'sales',metadata:{agent:'bda',text:`Prepared ${created} leads for today: ${channels.whatsapp} WhatsApp, ${channels.instagram} Instagram, ${channels.call} to call.`}}).catch(()=>{});
  await Notification.create({type:'sales_leads',title:`${created} sales leads are ready`,message:'Open Sales Agent, check the message and send it.'}).catch(()=>{});
 }
 return {day,created,total:have+created,left:Math.max(0,(info.pool||0)-created),channels,searched};
}

export async function salesList(view='today'){
 const now=new Date(),day=istDay();
 const views:Record<string,any>={
  today:{day},
  open:{status:'new'},
  follow_up:{status:'sent',followUpAt:{$lte:now}},
  waiting:{status:'sent'},
  replied:{status:{$in:['replied','interested','won']}},
 };
 const v=views[view]?view:'today';
 const [items,counts,sent,replied]=await Promise.all([
  SalesLead.find(views[v]).sort({status:1,createdAt:-1}).limit(100).lean(),
  Promise.all(Object.entries(views).map(async([k,f])=>[k,await SalesLead.countDocuments(f)])).then(Object.fromEntries),
  SalesLead.countDocuments({sentAt:{$exists:true}}),SalesLead.countDocuments({sentAt:{$exists:true},status:{$in:['replied','interested','won']}})]);
 return {view:v,items,counts,totals:{sent,replied,replyRate:sent?Math.round(replied/sent*1000)/10:0},target:DAILY_TARGET};
}

/** What happened after you sent it. Replies also stop the emails to the same business. */
export async function updateSalesLead(id:string,input:any){
 const l:any=await SalesLead.findById(id);if(!l)throw new Error('Lead not found.');
 if(typeof input.notes==='string')l.notes=input.notes.slice(0,1000);
 const status=input.status;
 if(status){
  if(!['new','sent','replied','interested','won','not_interested','skipped'].includes(status))throw new Error('Unknown status.');
  if(status==='sent'){
   if(l.sentAt&&l.status==='sent')l.followUps=(l.followUps||0)+1;else l.sentAt=new Date();
   if(['whatsapp','instagram','call'].includes(input.channel))l.channel=input.channel;
   l.followUpAt=(l.followUps||0)<MAX_FOLLOW_UPS?new Date(Date.now()+FOLLOW_UP_DAYS*86400_000):undefined;
  }else l.followUpAt=undefined;
  l.status=status;
  if(['replied','interested','won'].includes(status))await Prospect.updateOne({_id:l.prospectId},{$set:{status,emailStatus:'replied',nextFollowUpAt:null}});
  if(status==='not_interested'){const p:any=await Prospect.findByIdAndUpdate(l.prospectId,{$set:{status:'do_not_contact',emailStatus:'opted_out',nextFollowUpAt:null}});if(p?.publicEmail)await suppress(p.publicEmail,'not interested (sales agent)');}
  await ActivityLog.create({action:'sales_lead_'+status,entity:'prospect',entityId:l.prospectId,metadata:{channel:l.channel}}).catch(()=>{});
 }
 await l.save();return {ok:true,item:l};
}
