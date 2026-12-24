import {env} from './config.js';
import {geminiGenerate} from './ai.js';
import {InstaPost,Setting,Notification} from './models.js';

/**
 * Instagram auto-posting for the AGENCY account only (never a personal account).
 * The GitHub Action makes the graphics/video and asks this API for the words and for publishing,
 * so the Instagram token stays on Render.
 */

type Token={token:string,refreshedAt?:string,envSeed?:string};

async function currentToken():Promise<string>{
 const saved:any=await Setting.findOne({key:'ig_token'}).lean();
 const t:Token|undefined=saved?.value;
 // A refreshed token saved earlier wins over the env one, unless env was changed to a new token.
 if(t?.token&&t.envSeed===env.IG_ACCESS_TOKEN)return t.token;
 return env.IG_ACCESS_TOKEN;
}
const host=(token:string)=>token.startsWith('IG')?'https://graph.instagram.com/v21.0':'https://graph.facebook.com/v21.0';

export const igConfigured=()=>Boolean(env.IG_ACCESS_TOKEN&&env.IG_USER_ID);

/** Long-lived Instagram tokens last 60 days; refresh weekly so posting never stops. */
export async function refreshToken(){
 const token=await currentToken();
 if(!token.startsWith('IG'))return {refreshed:false,reason:'Facebook-login token: refresh not needed here'};
 const saved:any=await Setting.findOne({key:'ig_token'}).lean();
 const last=saved?.value?.refreshedAt?new Date(saved.value.refreshedAt).getTime():0;
 if(Date.now()-last<6*86400_000&&saved?.value?.envSeed===env.IG_ACCESS_TOKEN)return {refreshed:false,reason:'refreshed recently'};
 const r=await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,{signal:AbortSignal.timeout(20000)});
 const j:any=await r.json().catch(()=>({}));
 if(!r.ok||!j.access_token)return {refreshed:false,reason:j.error?.message||String(r.status)};
 await Setting.updateOne({key:'ig_token'},{$set:{value:{token:j.access_token,refreshedAt:new Date().toISOString(),envSeed:env.IG_ACCESS_TOKEN,expiresIn:j.expires_in}}},{upsert:true});
 return {refreshed:true,expiresInDays:Math.round((j.expires_in||0)/86400)};
}

async function ig(path:string,params:Record<string,string>,method:'GET'|'POST'='POST',version='v21.0'){
 const token=await currentToken();
 const qs=new URLSearchParams({...params,access_token:token});
 const url=`${host(token).replace(/v[\d.]+$/,version)}/${path}`+(method==='GET'?'?'+qs:'');
 const r=await fetch(url,{method,...(method==='POST'?{body:qs}:{}),signal:AbortSignal.timeout(60000)});
 const j:any=await r.json().catch(()=>({}));
 if(!r.ok||j.error)throw new Error('Instagram: '+(j.error?.error_user_msg||j.error?.message||r.status));
 return j;
}

/** Checks the token without exposing it: which account it reaches and whether it may publish. */
export async function checkAccount(){
 if(!igConfigured())return {ok:false,error:'Add IG_ACCESS_TOKEN and IG_USER_ID on Render.'};
 const token=await currentToken();
 const out:any={ok:false,tokenType:token.startsWith('IG')?'instagram-login':'facebook-login',host:host(token)};
 try{const u=await ig(env.IG_USER_ID,{fields:'username'},'GET');out.username=u.username;}catch(e:any){out.error=String(e?.message||e);return out;}
 try{const l=await ig(`${env.IG_USER_ID}/content_publishing_limit`,{fields:'quota_usage,config'},'GET');out.canPublish=true;out.quotaUsage=l.data?.[0]?.quota_usage??null;out.quotaTotal=l.data?.[0]?.config?.quota_total??null;}catch(e:any){out.canPublish=false;out.publishError=String(e?.message||e);}
 out.ok=Boolean(out.username&&out.canPublish);
 return out;
}

/** Permission names on the current token (never the token itself). */
export async function tokenScopes(){
 const out:any={granted:[] as string[],declined:[] as string[]};
 try{const p=await ig('me/permissions',{},'GET');for(const x of p.data||[])(x.status==='granted'?out.granted:out.declined).push(x.permission);}
 catch(e:any){out.error=String(e?.message||e).slice(0,200);}
 if(!out.granted.length)try{const t=await currentToken();const d=await ig('debug_token',{input_token:t},'GET');out.granted=d.data?.scopes||[];out.type=d.data?.type;out.expiresAt=d.data?.expires_at;}
 catch(e:any){out.debugError=String(e?.message||e).slice(0,200);}
 return out;
}

async function waitReady(id:string,maxSeconds:number){
 for(let i=0;i<maxSeconds/5;i++){
  const s=await ig(id,{fields:'status_code,status'},'GET');
  if(s.status_code==='FINISHED')return;
  if(s.status_code==='ERROR'||s.status_code==='EXPIRED')throw new Error('Instagram could not process the media: '+(s.status||s.status_code));
  await new Promise(r=>setTimeout(r,5000));
 }
 throw new Error('Instagram took too long to process the media.');
}

/** Instagram allows at most 5 hashtags per post (since Dec 2025). Keeps the first 5, drops the rest. */
export function capHashtags(caption:string,max=5){
 let n=0;
 return String(caption||'').replace(/(^|\s)#(?=[\p{N}_]*\p{L})[\p{L}\p{M}\p{N}_]+/gu,m=>++n<=max?m:'').replace(/[ \t]+\n/g,'\n').trim();
}

/**
 * Music from Instagram's own library (Audio API, Facebook-login tokens only). Without a query it returns what is trending now.
 * Only tracks Instagram clears for third-party publishing come back.
 */
export async function searchAudio(query='',limit=25){
 const r=await ig('ig_audio',{audio_type:'music',user_id:env.IG_USER_ID,...(query?{search_query:query}:{})},'GET','v22.0');
 return (r.data||r.audio||[]).slice(0,limit).map((a:any)=>({id:String(a.audio_id||a.id||''),title:String(a.title||''),artist:String(a.display_artist||a.artist||a.artist_name||''),seconds:Math.round((Number(a.duration_in_ms)||0)/1000)})).filter((a:any)=>a.id);
}
/** We cannot listen first, so only take tracks that say they have no lyrics: a trending one if there is one, else a search result. */
export async function pickMusic(query:string,minSeconds=10){
 const noLyrics=/instrumental|\bbeats?\b|lo-?fi|phonk|theme|piano|synthwave/i;
 const ok=(a:any)=>noLyrics.test(a.title)&&(!a.seconds||a.seconds>=minSeconds);
 const hot=(await searchAudio().catch(()=>[])).find(ok);
 if(hot)return {...hot,trending:true};
 const found=(await searchAudio(query||'instrumental beat')).find(ok);
 return found?{...found,trending:false}:null;
}

export async function publish(input:{kind:'post'|'reel',caption:string,mediaUrls:string[],coverUrl?:string,topic?:string,music?:{videoUrl:string,query?:string,seconds?:number}}){
 if(!igConfigured())throw new Error('Add IG_ACCESS_TOKEN and IG_USER_ID on Render.');
 const user=env.IG_USER_ID;const caption=capHashtags(input.caption).slice(0,2200);
 const urls=(input.mediaUrls||[]).filter(u=>/^https:\/\//.test(u)).slice(0,10);
 if(!urls.length)throw new Error('No media URLs.');
 const doc=await InstaPost.create({kind:input.kind,topic:input.topic,caption,media:urls,status:'publishing'});
 try{
  await refreshToken().catch(()=>{});
  let creation='';let music:any=null,musicNote='';
  if(input.kind==='reel'){
   const base={media_type:'REELS',caption,share_to_feed:'true',...(input.coverUrl?{cover_url:input.coverUrl}:{})};
   // no-voice reels: put a library track on the version that only has sound effects; any problem falls back to our own soundtrack
   if(input.music?.videoUrl&&/^https:\/\//.test(input.music.videoUrl)){
    try{
     music=await pickMusic(input.music.query||'',input.music.seconds||10);
     if(music){const c=await ig(`${user}/media`,{...base,video_url:input.music.videoUrl,audio_configuration:JSON.stringify({audio_id:music.id,audio_volume:90,video_volume:45})},'POST','v22.0');await waitReady(c.id,300);creation=c.id;}
     else musicNote='no suitable library track';
    }catch(e:any){music=null;creation='';musicNote=String(e?.message||e).slice(0,200);}
   }
   if(!creation){const c=await ig(`${user}/media`,{...base,video_url:urls[0]});await waitReady(c.id,300);creation=c.id;}
  }else if(urls.length===1){
   const c=await ig(`${user}/media`,{image_url:urls[0],caption});await waitReady(c.id,60);creation=c.id;
  }else{
   const children:string[]=[];
   for(const u of urls){const c=await ig(`${user}/media`,{image_url:u,is_carousel_item:'true'});children.push(c.id);}
   for(const id of children)await waitReady(id,60);
   const c=await ig(`${user}/media`,{media_type:'CAROUSEL',children:children.join(','),caption});await waitReady(c.id,60);creation=c.id;
  }
  const pub=await ig(`${user}/media_publish`,{creation_id:creation});
  let permalink='';try{permalink=(await ig(pub.id,{fields:'permalink'},'GET')).permalink||'';}catch{}
  await InstaPost.updateOne({_id:doc._id},{$set:{status:'published',igMediaId:pub.id,permalink,publishedAt:new Date()}});
  await Notification.create({type:'instagram',title:`Instagram ${input.kind} published`,message:input.topic||caption.slice(0,120),metadata:{permalink}}).catch(()=>{});
  return {ok:true,id:pub.id,permalink,music,musicNote};
 }catch(e:any){
  await InstaPost.updateOne({_id:doc._id},{$set:{status:'failed',error:String(e?.message||e).slice(0,500)}});
  throw e;
 }
}

const PILLARS=[
 'a practical tip for founders about websites (speed, conversions, SEO, trust)',
 'a common mistake businesses make when building an app or website, and the fix',
 'a short case story from our work: an HRM + CRM platform, a hotel management system, or the UpRestro restaurant POS (no invented numbers)',
 'a checklist (for example: before launching a website, choosing a tech partner, starting a Shopify store)',
 'a myth vs fact about software development, outsourcing to India, or no-code tools',
 'how we work: discovery, design, build, launch, support, and why it reduces risk for clients',
 'a quick comparison (for example: WordPress vs custom, React Native vs native, Shopify vs WooCommerce)'
];

/** Words for this week's post or reel, written by Gemini, avoiding recent topics. */
export async function createContent(kind:'post'|'reel',promptOnly=false){
 const recent=(await InstaPost.find({}).sort({createdAt:-1}).limit(20).select('topic').lean()).map((p:any)=>p.topic).filter(Boolean);
 const count=await InstaPost.countDocuments({});
 const pillar=PILLARS[count%PILLARS.length];
 const common=`You write Instagram content for LazyXTech, a web, app and custom software agency based in India that works with clients worldwide (US, UK, Europe, UAE, Australia, India). Audience: founders, startups and business owners. Tone: confident, helpful, simple English, no hype, no fake statistics, no invented client names or results. Theme for this one: ${pillar}. Do NOT repeat these recent topics: ${recent.join(' | ')||'none'}. Do not mention any specific Indian city.
Use **double asterisks** around 1-3 key words in titles to highlight them in brand colour.`;
 const prompt=kind==='post'?`${common}
Make a carousel post with 5 to 7 slides.
Return JSON: {"topic": string (short, for our log), "kicker": string (2-3 words, e.g. "Founder tip"), "title": string (max 9 words), "subtitle": string (max 18 words), "points": [{"title": string (max 6 words), "body": string (max 26 words)}] (4 to 5 items), "ctaTitle": string (max 9 words), "ctaBody": string (max 18 words), "caption": string (hook line, 3-5 short lines of value, a question to drive comments, a call to action "DM us PROJECT or visit lazyx.in", then exactly 5 specific hashtags: Instagram allows no more. Put the main search phrase people would type, e.g. "website design for small business", naturally in the first line)}`
 :`${common}
Make a fast, punchy 15 second vertical reel with a voiceover, in 5 scenes. It must sound like a real person talking to camera, not an ad: short spoken sentences, contractions, no buzzwords.
Return JSON: {"topic": string, "scenes": [{"say": string (the voiceover line, 4-10 words, total of all lines 35-42 words), "text": string (big on-screen headline, 2-5 words, wrap ONE key word in **double asterisks**), "icon": one of "alert","speed","mobile","search","money","chat","code","rocket","cursor","check","users","chart","clock","cart","shield", "video": string (2-4 word stock video search)}] (exactly 5; scene 1 is a scroll-stopping hook (a question or bold claim), scenes 2-4 deliver the value, scene 5 says "DM us PROJECT"), "caption": string (hook line, 2-4 short lines, a question to drive comments, "DM us PROJECT or visit lazyx.in", then exactly 5 specific hashtags)}`;
 // Gemini blocks some server regions, so the GitHub Action can run the prompt itself.
 if(promptOnly)return {prompt};
 const {text}=await geminiGenerate(prompt,{json:true,temperature:0.8,maxOutputTokens:12000,timeoutMs:150000});
 const out=JSON.parse(text);
 if(!out.topic||!out.caption)throw new Error('Gemini returned incomplete Instagram content.');
 return out;
}


/** Public website feed. Token remains server-side; follow every Graph API page. */
export async function getPublicFeed() {
 if(!igConfigured()) return {configured:false,username:'lazyxtech1',posts:[]};
 await refreshToken().catch(()=>{});
 const fields='id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}';
 const posts:any[]=[];
 let after='';
 for(let page=0;page<20;page++){
  const params:Record<string,string>={fields,limit:'100'};
  if(after) params.after=after;
  const result=await ig(`${env.IG_USER_ID}/media`,params,'GET');
  for(const item of result.data||[]){
   const children=(item.children?.data||[]).map((child:any)=>({
    id:child.id,mediaType:child.media_type,
    mediaUrl:child.media_url||child.thumbnail_url||''
   })).filter((child:any)=>child.mediaUrl);
   const mediaUrl=item.media_type==='VIDEO'?(item.thumbnail_url||item.media_url):(item.media_url||item.thumbnail_url);
   posts.push({
    id:item.id,caption:String(item.caption||''),mediaType:item.media_type||'IMAGE',
    mediaUrl:mediaUrl||children[0]?.mediaUrl||'',permalink:item.permalink||'https://www.instagram.com/lazyxtech1/',
    timestamp:item.timestamp||null,children
   });
  }
  after=result.paging?.cursors?.after||'';
  if(!after||!result.paging?.next) break;
 }
 return {configured:true,username:'lazyxtech1',posts};
}

export async function instaSummary(){
 const [recent,published,failed]=await Promise.all([
  InstaPost.find({}).sort({createdAt:-1}).limit(20).select('kind topic caption media status permalink error publishedAt createdAt').lean(),
  InstaPost.countDocuments({status:'published'}),InstaPost.countDocuments({status:'failed'})
 ]);
 const saved:any=await Setting.findOne({key:'ig_token'}).lean();
 const growth:any=await Setting.findOne({key:'ig_growth'}).lean();
 return {configured:igConfigured(),published,failed,recent,growth:growth?.value||null,tokenRefreshedAt:saved?.value?.refreshedAt||null};
}

/** Free stock videos from Pixabay for reels. The key stays on Render; only public video links go back. */
export async function stockVideos(query:string){
 if(!env.PIXABAY_API_KEY)return {configured:false,videos:[]};
 const q=String(query||'business').slice(0,90);
 const r=await fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(env.PIXABAY_API_KEY)}&q=${encodeURIComponent(q)}&per_page=15&safesearch=true`,{signal:AbortSignal.timeout(20000)});
 const j:any=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error('Pixabay: '+r.status);
 const videos=(j.hits||[]).map((h:any)=>{const v=h.videos?.large?.url?h.videos.large:h.videos?.medium;return v?.url?{url:v.url,width:v.width,height:v.height,duration:h.duration}:null;}).filter(Boolean);
 return {configured:true,videos};
}

/** Real numbers only: our recent posts (+ insights where the token allows) and public business accounts we compare with. */
export async function recentInsights(days=7,competitors:string[]=[]){
 const out:any={days,account:null,media:[],competitors:[],errors:[] as string[]};
 if(!igConfigured()){out.errors.push('Instagram is not connected on Render.');return out;}
 const msg=(e:any)=>String(e?.message||e).slice(0,200);
 const since=Date.now()-days*86400_000;
 try{out.account=await ig(env.IG_USER_ID,{fields:'username,followers_count,media_count'},'GET');}catch(e){out.errors.push('account: '+msg(e));}
 try{
  const m=await ig(`${env.IG_USER_ID}/media`,{fields:'id,caption,media_type,media_product_type,timestamp,permalink,like_count,comments_count',limit:'50'},'GET');
  for(const x of (m.data||[])){
   if(new Date(x.timestamp).getTime()<since)continue;
   let insights:any=null;
   try{const r=await ig(`${x.id}/insights`,{metric:'reach,saved,shares,total_interactions,views'+(x.media_product_type==='REELS'?',ig_reels_avg_watch_time':'')},'GET');insights=Object.fromEntries((r.data||[]).map((d:any)=>[d.name,d.values?.[0]?.value??d.total_value?.value??null]));}
   catch(e){insights={error:msg(e)};}
   out.media.push({...x,caption:String(x.caption||'').slice(0,300),insights});
  }
 }catch(e){out.errors.push('media: '+msg(e));}
 // competitors: 30 days, because small agencies post rarely
 const compSince=Date.now()-30*86400_000;
 const one=async(raw:string)=>{
  const u=String(raw).replace(/^@/,'').trim();
  if(!/^[A-Za-z0-9._]{1,30}$/.test(u))return null;
  const get=(f:string)=>ig(env.IG_USER_ID,{fields:`business_discovery.username(${u}){username,followers_count,media_count,media.limit(30){caption,like_count,comments_count,media_type,media_product_type,timestamp,permalink${f}}}`},'GET');
  try{
   const r=await get(',view_count').catch(()=>get(''));
   const b=r.business_discovery||{};
   return {username:b.username,followers:b.followers_count,media:(b.media?.data||[]).filter((x:any)=>new Date(x.timestamp).getTime()>=compSince).map((x:any)=>({...x,caption:String(x.caption||'').slice(0,300)}))};
  }catch(e){return {username:u,error:msg(e)};}
 };
 out.competitors=(await Promise.all(competitors.slice(0,12).map(one))).filter(Boolean);
 try{out.trendingAudio=await searchAudio('',15);}catch(e){out.errors.push('trending audio: '+msg(e));}
 out.tokenScopes=await tokenScopes();
 // the dashboard shows the latest snapshot, so opening it never waits for Instagram
 if(competitors.length)await Setting.updateOne({key:'ig_growth'},{$set:{value:{at:new Date().toISOString(),days,account:out.account,posts:out.media,competitors:out.competitors,trendingAudio:out.trendingAudio||[],errors:out.errors,tokenScopes:out.tokenScopes}}},{upsert:true}).catch(()=>{});
 return out;
}

/**
 * Best hour (UTC) to post on each weekday, from real data only:
 *  1) Instagram "online_followers" (hourly follower activity, needs 100+ followers; hours are Pacific time)
 *  2) else engagement of our past posts by the hour they went out
 * Returns source 'none' when neither has data, so the caller uses its fallback time.
 */
export async function bestPostTimes(){
 const out:any={source:'none',byWeekday:{} as Record<string,number>,overall:null as number|null,notes:[] as string[]};
 if(!igConfigured()){out.notes.push('Instagram is not connected on Render.');return out;}
 const msg=(e:any)=>String(e?.message||e).slice(0,200);
 const pacificOffset=(d:Date)=>{const p=new Date(d.toLocaleString('en-US',{timeZone:'America/Los_Angeles'}));const u=new Date(d.toLocaleString('en-US',{timeZone:'UTC'}));return Math.round((u.getTime()-p.getTime())/3600_000);};
 const pick=(score:number[])=>{let best=-1,h=-1;for(let i=0;i<24;i++)if(score[i]>best){best=score[i];h=i;}return best>0?h:null;};
 try{
  const r=await ig(`${env.IG_USER_ID}/insights`,{metric:'online_followers',period:'lifetime'},'GET');
  const vals=(r.data?.[0]?.values||[]).filter((v:any)=>v.value&&Object.keys(v.value).length);
  if(vals.length){
   const all=new Array(24).fill(0),wd:Record<string,number[]>={};
   for(const v of vals){
    const end=new Date(v.end_time),off=pacificOffset(end);
    for(const [hr,n] of Object.entries(v.value as Record<string,number>)){
     const utc=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth(),end.getUTCDate()-1,Number(hr)+off));
     const h=utc.getUTCHours(),d=String(utc.getUTCDay());
     all[h]+=Number(n)||0;(wd[d]||=new Array(24).fill(0))[h]+=Number(n)||0;
    }
   }
   out.source='online_followers';out.overall=pick(all);
   for(const [d,s] of Object.entries(wd)){const h=pick(s);if(h!==null)out.byWeekday[d]=h;}
   return out;
  }
  out.notes.push('online_followers has no data yet (Instagram needs 100+ followers).');
 }catch(e){out.notes.push('online_followers: '+msg(e));}
 try{
  const m=await ig(`${env.IG_USER_ID}/media`,{fields:'id,timestamp,like_count,comments_count',limit:'50'},'GET');
  const score=new Array(24).fill(0),count=new Array(24).fill(0);
  for(const x of (m.data||[])){
   let eng=(x.like_count||0)+2*(x.comments_count||0);
   try{const r=await ig(`${x.id}/insights`,{metric:'reach,total_interactions'},'GET');const o=Object.fromEntries((r.data||[]).map((d:any)=>[d.name,d.values?.[0]?.value??d.total_value?.value??0]));eng=Number(o.reach||0)+5*Number(o.total_interactions||0);}catch{}
   const h=new Date(x.timestamp).getUTCHours();score[h]+=eng;count[h]++;
  }
  const posted=count.filter(Boolean).length;
  if(posted>=3){out.source='past_posts';out.overall=pick(score.map((s,i)=>count[i]?s/count[i]:0));}
  else out.notes.push(`Only ${posted} different posting hours so far, not enough to compare.`);
 }catch(e){out.notes.push('past posts: '+msg(e));}
 return out;
}
