import {env} from './config.js';
import {Setting,Notification,LinkedInPost,LinkedInLead} from './models.js';
import {geminiGenerate} from './ai.js';
import {checkSite,NEED_THRESHOLD} from './leadfinder.js';

/**
 * LinkedIn company page automation (official API, Community Management API product).
 * - Owner clicks "Connect LinkedIn" once in the dashboard; we store access + refresh token in Mongo.
 * - linkedin.yml (GitHub Actions, OIDC) asks us to write and publish a post on the company page.
 * - Daily leads: businesses (global) whose website needs work, with a personal DM draft.
 *   DMs and connection requests are NEVER sent automatically (LinkedIn terms); Tarun sends them by hand.
 */

const SCOPES='r_organization_social w_organization_social rw_organization_admin';
export const REDIRECT_URI=()=>(env.BACKEND_PUBLIC_URL||'https://lazyxtech-backend.onrender.com')+'/api/linkedin/callback';
export const linkedinConfigured=()=>Boolean(env.LINKEDIN_CLIENT_ID&&env.LINKEDIN_CLIENT_SECRET&&env.LINKEDIN_ORG_ID);
const orgUrn=()=>`urn:li:organization:${env.LINKEDIN_ORG_ID}`;

type Tok={accessToken:string,expiresAt:number,refreshToken?:string,refreshExpiresAt?:number,connectedAt:number,refreshedAt?:number};
async function getTok():Promise<Tok|null>{const s:any=await Setting.findOne({key:'linkedin_token'}).lean();return s?.value||null;}
async function saveTok(t:Tok){await Setting.updateOne({key:'linkedin_token'},{$set:{value:t}},{upsert:true});}

export function authUrl(state:string){
 const q=new URLSearchParams({response_type:'code',client_id:env.LINKEDIN_CLIENT_ID,redirect_uri:REDIRECT_URI(),state,scope:SCOPES});
 return 'https://www.linkedin.com/oauth/v2/authorization?'+q.toString();
}

async function tokenCall(body:Record<string,string>){
 const r=await fetch('https://www.linkedin.com/oauth/v2/accessToken',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
  body:new URLSearchParams({...body,client_id:env.LINKEDIN_CLIENT_ID,client_secret:env.LINKEDIN_CLIENT_SECRET}),signal:AbortSignal.timeout(20000)});
 const j:any=await r.json().catch(()=>({}));
 if(!r.ok||!j.access_token)throw new Error('LinkedIn token: '+(j.error_description||j.error||r.status));
 const now=Date.now();
 return {accessToken:j.access_token,expiresAt:now+(j.expires_in||0)*1000,refreshToken:j.refresh_token,refreshExpiresAt:j.refresh_token_expires_in?now+j.refresh_token_expires_in*1000:undefined} as Tok;
}

/** LinkedIn's REST API needs a YYYYMM version header; old ones are retired, so try recent months. */
let goodVersion='';
function versions(){
 if(env.LINKEDIN_VERSION)return [env.LINKEDIN_VERSION];
 const out:string[]=goodVersion?[goodVersion]:[];const d=new Date();
 for(let i=1;i<=10;i++){const x=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()-i,1));out.push(`${x.getUTCFullYear()}${String(x.getUTCMonth()+1).padStart(2,'0')}`);}
 return [...new Set(out)];
}
async function api(path:string,init:{method?:string,body?:any,token:string}){
 let last:any;
 for(const v of versions()){
  const r=await fetch('https://api.linkedin.com/rest/'+path,{method:init.method||'GET',headers:{Authorization:'Bearer '+init.token,'LinkedIn-Version':v,'X-Restli-Protocol-Version':'2.0.0',...(init.body?{'Content-Type':'application/json'}:{})},body:init.body?JSON.stringify(init.body):undefined,signal:AbortSignal.timeout(30000)});
  const text=await r.text();let j:any={};try{j=text?JSON.parse(text):{};}catch{}
  if(r.ok){goodVersion=v;return {j,headers:r.headers};}
  last=new Error(`LinkedIn ${r.status}: ${j.message||text.slice(0,200)}`);
  if(!(r.status===426||/version/i.test(j.message||'')))throw last;
 }
 throw last;
}

/** Valid access token, refreshed when it has less than 10 days left. */
async function accessToken(){
 const t=await getTok();if(!t)throw new Error('LinkedIn is not connected yet. Open the dashboard, LinkedIn, Connect.');
 if(t.expiresAt-Date.now()>10*86400_000)return t.accessToken;
 if(t.refreshToken&&(!t.refreshExpiresAt||t.refreshExpiresAt>Date.now())){
  const n=await tokenCall({grant_type:'refresh_token',refresh_token:t.refreshToken});
  await saveTok({...t,...n,refreshToken:n.refreshToken||t.refreshToken,refreshExpiresAt:n.refreshExpiresAt||t.refreshExpiresAt,refreshedAt:Date.now()});return n.accessToken;
 }
 if(t.expiresAt>Date.now())return t.accessToken;
 throw new Error('LinkedIn connection expired. Open the dashboard, LinkedIn, Connect again.');
}

/** OAuth callback: store the token only if this account is an admin of OUR company page. */
export async function handleCallback(code:string){
 const t=await tokenCall({grant_type:'authorization_code',code,redirect_uri:REDIRECT_URI()});
 const {j}=await api('organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED',{token:t.accessToken});
 const orgs=(j.elements||[]).map((e:any)=>String(e.organization||e.organizationTarget||''));
 if(!orgs.includes(orgUrn()))throw new Error('This LinkedIn account is not an admin of the LazyXTech page (LINKEDIN_ORG_ID '+env.LINKEDIN_ORG_ID+').');
 await saveTok({...t,connectedAt:Date.now()});
 await Notification.create({type:'linkedin',title:'LinkedIn connected',message:'Company page posting is ready.'}).catch(()=>{});
}

/** LinkedIn "little text": reserved characters must be escaped; hashtags use a template. */
function littleText(s:string){
 const esc=(x:string)=>x.replace(/[\\|{}@\[\]()<>#*_~]/g,m=>'\\'+m);
 return s.split(/(#[A-Za-z][A-Za-z0-9]+)/g).map(p=>/^#[A-Za-z]/.test(p)?`{hashtag|\\#|${p.slice(1)}}`:esc(p)).join('');
}

const TOPICS=['why a slow website quietly loses customers','what a modern business website must have in 2027','custom software vs off-the-shelf tools for small businesses','how SEO actually brings leads (no jargon)','automation ideas that save a small team 10 hours a week','mobile-first design: what owners get wrong','building an MVP fast without burning money','why your website should talk to WhatsApp and your CRM','AI features small businesses can add today','choosing a tech partner: 5 questions to ask','website security basics every owner should check','turning a website into a 24/7 sales person'];

export async function writePost(){
 const recent=(await LinkedInPost.find().sort({createdAt:-1}).limit(6).lean()).map((p:any)=>p.topic);
 const options=TOPICS.filter(t=>!recent.includes(t));const topic=options[Math.floor(Math.random()*options.length)]||TOPICS[0];
 const prompt=`Write a LinkedIn company page post for LazyXTech, a web and software development agency (websites, custom software, apps, SEO, automation) serving clients worldwide. Website: https://www.lazyx.in
Topic: ${topic}
Audience: business owners and founders (global: US, UK, Middle East, Australia, India). Tone: professional, helpful, confident, simple English, no hype, no emojis except at most 2.
Structure: a 1-line hook that stops the scroll; 3-5 short practical points (one line each); one line on how LazyXTech helps; a soft call to action to visit lazyx.in or message us. 120-200 words. Short lines with blank lines between them.
End with 3-5 relevant hashtags like #WebDevelopment.
Do not mention any city. Do not use the words HRM or CRM. Return only the post text.`;
 const {text}=await geminiGenerate(prompt,{temperature:0.8,maxOutputTokens:1200});
 return {topic,text:text.trim().replace(/^```\w*\n?|```$/g,'').trim()};
}

async function uploadImage(token:string,url:string){
 const {j}=await api('images?action=initializeUpload',{method:'POST',token,body:{initializeUploadRequest:{owner:orgUrn()}}});
 const img=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!img.ok)throw new Error('Image download failed '+img.status);
 const up=await fetch(j.value.uploadUrl,{method:'PUT',headers:{Authorization:'Bearer '+token},body:Buffer.from(await img.arrayBuffer()),signal:AbortSignal.timeout(60000)});
 if(!up.ok)throw new Error('Image upload failed '+up.status);
 return j.value.image as string;
}

/** Write (unless text given) and publish one post. Once per day unless force. */
export async function publishPost(input:{text?:string,topic?:string,imageUrl?:string,force?:boolean,dryRun?:boolean}={}){
 const dayStart=new Date();dayStart.setUTCHours(0,0,0,0);
 if(!input.force&&!input.dryRun&&await LinkedInPost.exists({status:'published',createdAt:{$gte:dayStart}}))return {skipped:true,reason:'Already posted today'};
 const content=input.text?{topic:input.topic||'manual',text:input.text}:await writePost();
 if(input.dryRun)return {dryRun:true,...content};
 const doc=await LinkedInPost.create({topic:content.topic,text:content.text,imageUrl:input.imageUrl,status:'publishing'});
 try{
  const token=await accessToken();
  const media=input.imageUrl?await uploadImage(token,input.imageUrl):undefined;
  const {headers}=await api('posts',{method:'POST',token,body:{author:orgUrn(),commentary:littleText(content.text),visibility:'PUBLIC',
   distribution:{feedDistribution:'MAIN_FEED',targetEntities:[],thirdPartyDistributionChannels:[]},lifecycleState:'PUBLISHED',isReshareDisabledByAuthor:false,
   ...(media?{content:{media:{id:media,altText:content.topic}}}:{})}});
  const urn=headers.get('x-restli-id')||'';
  const permalink=urn?`https://www.linkedin.com/feed/update/${urn}/`:'';
  await LinkedInPost.updateOne({_id:doc._id},{$set:{status:'published',postUrn:urn,permalink,publishedAt:new Date()}});
  await Notification.create({type:'linkedin',title:'LinkedIn post published',message:content.topic,metadata:{permalink}}).catch(()=>{});
  return {ok:true,topic:content.topic,permalink};
 }catch(e:any){
  await LinkedInPost.updateOne({_id:doc._id},{$set:{status:'failed',error:String(e?.message||e).slice(0,500)}});throw e;
 }
}

export async function linkedinSummary(){
 const t=await getTok();
 const [recent,published,failed,leads]=await Promise.all([
  LinkedInPost.find().sort({createdAt:-1}).limit(15).lean(),LinkedInPost.countDocuments({status:'published'}),LinkedInPost.countDocuments({status:'failed'}),
  LinkedInLead.find().sort({createdAt:-1}).limit(60).lean()]);
 return {configured:linkedinConfigured(),connected:Boolean(t&&(t.expiresAt>Date.now()||t.refreshToken)),tokenExpiresAt:t?.expiresAt||null,refreshExpiresAt:t?.refreshExpiresAt||null,
  orgUrl:env.LINKEDIN_ORG_ID?`https://www.linkedin.com/company/${env.LINKEDIN_ORG_ID}/`:'',published,failed,recent,leads};
}

/* ---------------- Daily leads (manual DMs) ---------------- */

const OVERPASS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
// Global, English-speaking business hubs; one per day, rotating.
const CITIES=[
 {city:'London',country:'UK',bbox:'51.45,-0.20,51.56,0.00'},{city:'Dubai',country:'UAE',bbox:'25.05,55.10,25.30,55.40'},
 {city:'Toronto',country:'Canada',bbox:'43.62,-79.45,43.72,-79.33'},{city:'Sydney',country:'Australia',bbox:'-33.92,151.15,-33.84,151.25'},
 {city:'New York',country:'USA',bbox:'40.70,-74.02,40.80,-73.93'},{city:'Singapore',country:'Singapore',bbox:'1.27,103.80,1.33,103.88'},
 {city:'Manchester',country:'UK',bbox:'53.45,-2.30,53.51,-2.20'},{city:'Melbourne',country:'Australia',bbox:'-37.85,144.92,-37.78,145.01'},
 {city:'Austin',country:'USA',bbox:'30.22,-97.79,30.32,-97.69'},{city:'Auckland',country:'New Zealand',bbox:'-36.89,174.72,-36.83,174.80'},
 {city:'Bengaluru',country:'India',bbox:'12.90,77.55,13.02,77.68'},{city:'Mumbai',country:'India',bbox:'18.90,72.80,19.15,72.98'},
];
// Owner-led businesses that buy websites/software.
const FILTER='["office"~"^(company|estate_agent|lawyer|accountant|architect|consulting|financial|insurance|travel_agent|marketing)$"]';
const FILTER2='["amenity"~"^(dentist|clinic|veterinary)$"]';

async function overpass(bbox:string){
 const q=`[out:json][timeout:55];(nwr${FILTER}["name"]["website"](${bbox});nwr${FILTER2}["name"]["website"](${bbox}););out center tags 300;`;
 for(const url of OVERPASS){
  try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','User-Agent':'LazyXTechLeads/1.0 (+https://www.lazyx.in)'},body:'data='+encodeURIComponent(q),signal:AbortSignal.timeout(65000)});
   if(r.ok){const j:any=await r.json();return (j.elements||[]) as any[];}}catch{}
 }
 throw new Error('OpenStreetMap lookup failed');
}

async function dmDraft(l:{businessName:string,industry:string,city:string,problems:string[],text:string}){
 const prompt=`Write a short, friendly LinkedIn message from LazyXTech (web & software agency, https://www.lazyx.in) to the owner/founder of "${l.businessName}" (${l.industry}, ${l.city}).
What we noticed on their website: ${l.problems.slice(0,3).join('; ')||'room to improve speed and enquiries'}.
About them (from their site): ${l.text.slice(0,600)}
Rules: max 280 characters (it is a connection note), start with "Hi {{name}},", mention ONE specific thing we noticed, offer a free quick audit, no hard sell, no links except lazyx.in at most once, sign off "- Team LazyXTech". Return only the message.`;
 try{const {text}=await geminiGenerate(prompt,{temperature:0.7,maxOutputTokens:400,timeoutMs:60000});return text.trim().slice(0,300);}
 catch{return `Hi {{name}}, I came across ${l.businessName} and noticed ${l.problems[0]||'a few quick wins on your website'}. Happy to share a free 5-minute audit if useful. - Team LazyXTech`;}
}

/** 10-15 new leads for today. Safe to call twice: returns today's list if already made. */
export async function dailyLeads(opts:{count?:number,city?:string}={}){
 const today=new Date(Date.now()+5.5*3600_000).toISOString().slice(0,10);
 const existing=await LinkedInLead.find({day:today}).lean();
 if(existing.length>=10&&!opts.city)return {day:today,created:0,total:existing.length};
 const want=Math.min(opts.count||12,15)-existing.length;
 const dayN=Math.floor(Date.now()/86400_000);
 let created=0;const tried:string[]=[];
 for(let i=0;i<3&&created<want;i++){
  const c=opts.city?CITIES.find(x=>x.city.toLowerCase()===opts.city!.toLowerCase())||CITIES[0]:CITIES[(dayN+i)%CITIES.length];
  tried.push(c.city);
  let els:any[]=[];try{els=await overpass(c.bbox);}catch{continue;}
  els.sort(()=>Math.random()-0.5);
  let checks=0;
  for(const e of els){
   if(created>=want||checks>=45)break;
   const t=e.tags||{};const businessName=String(t.name).trim().slice(0,160);
   if(await LinkedInLead.exists({businessName,city:c.city}))continue;
   let website='';try{website=new URL(/^https?:/i.test(t.website)?t.website:'http://'+t.website).origin;}catch{continue;}
   checks++;const r=await checkSite(website);
   if(!r.reachable||r.score<NEED_THRESHOLD)continue;
   const industry=String(t.office||t.amenity||'business').replace(/_/g,' ');
   const dm=await dmDraft({businessName,industry,city:c.city,problems:r.problems,text:r.text});
   const q=encodeURIComponent(`${businessName} owner OR founder OR director`);
   await LinkedInLead.create({day:today,businessName,industry,city:c.city,country:c.country,website,problems:r.problems.slice(0,5),score:r.score,
    linkedinSearch:`https://www.linkedin.com/search/results/people/?keywords=${q}`,companySearch:`https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(businessName)}`,
    dm,status:'new'});
   created++;
  }
 }
 return {day:today,created,cities:tried,total:existing.length+created};
}
