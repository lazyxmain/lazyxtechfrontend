'use client';
import {useState} from 'react';
import {Instagram,CalendarClock,CheckCircle2,AlertCircle,ExternalLink,RefreshCw,Film,Images} from 'lucide-react';

const SITE_URL=process.env.NEXT_PUBLIC_SITE_URL||'https://www.lazyx.in';
const REPO='https://github.com/lazyxmain/lazyxtechfrontend/actions/workflows/instagram.yml';

function nextRun(days:number[]){
 // Next of the given weekdays (0=Sun). The hour is picked each day from when our posts do best.
 const now=new Date();const ist=new Date(now.getTime()+5.5*3600_000);
 for(let i=0;i<8;i++){const d=new Date(ist);d.setUTCDate(ist.getUTCDate()+i);d.setUTCHours(19,0,0,0);if(days.includes(d.getUTCDay())&&d>ist)return d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});}
 return '—';
}

export default function InstagramView({data,onRefresh}:{data:any,onRefresh:()=>void}){
 const [msg,setMsg]=useState<{ok:boolean,text:string}|null>(null);const [busy,setBusy]=useState(false);
 const recent:any[]=data.recent||[];
 const refresh=async()=>{setBusy(true);setMsg(null);try{const r=await fetch('/api/instagram/refresh-token',{method:'POST',credentials:'include'});const j=await r.json();setMsg({ok:!!j.refreshed||/recently/.test(j.reason||''),text:j.refreshed?`Token refreshed, valid for ${j.expiresInDays} more days.`:`Not refreshed: ${j.reason||j.error}`});onRefresh();}catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy(false)}};
 return <>
  {!data.configured&&<div className="notice notice-error"><AlertCircle size={17}/>Instagram is not connected. Add IG_ACCESS_TOKEN and IG_USER_ID (agency account) in Render env. Until then, posts are still designed every week and saved on the website for manual posting.</div>}
  {msg&&<div className={'notice '+(msg.ok?'notice-success':'notice-error')}>{msg.ok?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}{msg.text}</div>}
  <div className="metric-grid">
   <Metric label="Published" value={String(data.published||0)} detail={`${data.failed||0} failed`} icon={Instagram}/>
   <Metric label="Next post" value={nextRun([0,1,3,6])} detail="Carousel, Sun Mon Wed Sat" icon={Images}/>
   <Metric label="Next reel" value={nextRun([2,4,5])} detail="Tue Thu Fri, voice and music in turns" icon={Film}/>
   <Metric label="Token" value={data.configured?'Connected':'Missing'} detail={data.tokenRefreshedAt?'Refreshed '+new Date(data.tokenRefreshedAt).toLocaleDateString('en-IN'):'Auto-refreshes weekly'} icon={CalendarClock}/>
  </div>
  <Growth g={data.growth}/>
  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Recent posts</h3><p className="muted">Written by Gemini for global clients, designed in brand colours, posted automatically. To post one now: GitHub, Actions, &quot;Instagram (agency account)&quot;, Run workflow.</p></div>
    <div style={{display:'flex',gap:8}}><a className="icon-btn" style={{width:'auto',padding:'0 12px'}} href={REPO} target="_blank" rel="noopener noreferrer"><ExternalLink size={15}/> Run now</a><button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={refresh} disabled={busy||!data.configured}><RefreshCw size={15}/> Refresh token</button></div></div>
   {recent.length?<div className="blog-list">{recent.map((p:any)=><article className="blog-card" key={p._id} style={{display:'flex',gap:16,alignItems:'center'}}>
    {p.kind==='reel'?<video src={p.media?.[0]} muted playsInline preload="metadata" style={{width:68,height:120,objectFit:'cover',borderRadius:10,flexShrink:0,background:'#000'}}/>
     // eslint-disable-next-line @next/next/no-img-element
     :<img src={p.media?.[0]} alt="" style={{width:96,height:120,objectFit:'cover',borderRadius:10,flexShrink:0}}/>}
    <div style={{minWidth:0,flex:1}}>
     <h4 style={{margin:0}}>{p.topic||'Post'}</h4>
     <p className="muted" style={{margin:'4px 0 0'}}>{p.kind==='reel'?'Reel':`Carousel · ${p.media?.length||0} slides`} · {new Date(p.publishedAt||p.createdAt).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · <span className={'status-pill '+(p.status==='published'?'status-live':'status-pending')}>{p.status}</span></p>
     {p.error&&<small style={{color:'#e5484d'}}>{p.error}</small>}
    </div>
    {p.permalink&&<a className="icon-btn" href={p.permalink} target="_blank" rel="noopener noreferrer" aria-label="Open on Instagram"><ExternalLink size={16}/></a>}
   </article>)}</div>:<div className="table-empty">No Instagram posts yet. The first one goes out on the next scheduled day.</div>}
  </section>
 </>;
}
function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}

const n=(v:any)=>typeof v==='number'?v.toLocaleString('en-IN'):'—';
const first=(c:any)=>String(c||'').split('\n')[0].slice(0,90)||'Post';
/** Latest numbers saved before each reel is made: our posts, competitors, trending music. */
function Growth({g}:{g:any}){
 if(!g)return <section className="panel" style={{marginTop:16}}><h3>Reach and competitors</h3><p className="muted">Numbers appear here after the next research run (before every reel).</p></section>;
 const posts:any[]=g.posts||[];const noReach=posts.length>0&&posts.every(p=>!p.insights||p.insights.error);
 const best=(g.competitors||[]).flatMap((c:any)=>(c.media||[]).map((m:any)=>({...m,u:c.username,score:((m.like_count||0)+3*(m.comments_count||0))/Math.max(200,c.followers||0)}))).sort((a:any,b:any)=>b.score-a.score).slice(0,6);
 return <section className="panel" style={{marginTop:16}}>
  <div className="panel-heading"><div><h3>Reach and competitors</h3><p className="muted">Updated {new Date(g.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})} · {n(g.account?.followers_count)} followers · {posts.length} posts in {g.days} days</p></div></div>
  {noReach&&<div className="notice notice-error"><AlertCircle size={17}/>Instagram is not sharing reach, watch time and competitor numbers: the token is missing the instagram_manage_insights permission. Likes and comments still work.</div>}
  {posts.length>0&&<div className="leads-table-wrap"><table className="leads-table" style={{minWidth:560}}><thead><tr><th>Our post</th><th>Type</th><th>Reach</th><th>Avg watch</th><th>Likes</th><th>Comments</th><th>Saves</th><th>Shares</th></tr></thead><tbody>{posts.map(p=>{const i=p.insights&&!p.insights.error?p.insights:{};return <tr key={p.id}><td><a href={p.permalink} target="_blank" rel="noopener noreferrer">{first(p.caption)}</a></td><td>{p.media_product_type==='REELS'?'Reel':'Post'}</td><td>{n(i.reach)}</td><td>{typeof i.ig_reels_avg_watch_time==='number'?(i.ig_reels_avg_watch_time/1000).toFixed(1)+' s':'—'}</td><td>{n(p.like_count)}</td><td>{n(p.comments_count)}</td><td>{n(i.saved)}</td><td>{n(i.shares)}</td></tr>})}</tbody></table></div>}
  <h4 style={{margin:'20px 0 8px'}}>Competitors, last 30 days</h4>
  <div className="leads-table-wrap"><table className="leads-table" style={{minWidth:560}}><thead><tr><th>Account</th><th>Followers</th><th>Posts</th><th>Reels</th></tr></thead><tbody>{(g.competitors||[]).map((c:any)=><tr key={c.username}><td><a href={`https://www.instagram.com/${c.username}/`} target="_blank" rel="noopener noreferrer">@{c.username}</a></td>{c.error?<td colSpan={3} className="muted">{/permission/i.test(c.error)?'Needs the instagram_manage_insights permission on our token':'Not available (personal account or changed username)'}</td>:<><td>{n(c.followers)}</td><td>{c.media?.length||0}</td><td>{(c.media||[]).filter((m:any)=>m.media_product_type==='REELS').length}</td></>}</tr>)}</tbody></table></div>
  {best.length>0&&<><h4 style={{margin:'20px 0 8px'}}>Their best posts for their size</h4><ul style={{margin:0,paddingLeft:18}}>{best.map((m:any)=><li key={m.id||m.permalink}><a href={m.permalink} target="_blank" rel="noopener noreferrer">{first(m.caption)}</a> <span className="muted">@{m.u} · {n(m.like_count)} likes, {n(m.comments_count)} comments</span></li>)}</ul></>}
  {g.trendingAudio?.length>0&&<p className="muted" style={{marginTop:16}}>Trending music: {g.trendingAudio.slice(0,8).map((a:any)=>a.title).join(', ')}</p>}
 </section>;
}
