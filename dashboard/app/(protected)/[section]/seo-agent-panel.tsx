'use client';
import {useEffect,useState} from 'react';
import {AlertCircle,CheckCircle2,Copy,ExternalLink,MapPin,Megaphone,Search,TrendingUp} from 'lucide-react';

const when=(d:any)=>d?new Date(d).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'}):'';
const KIND:Record<string,string>={push:'Improve page',click:'Improve title',wrong_page:'Wrong page'};
const STATUS:[string,string][]=[['todo','To do'],['submitted','Submitted'],['live','Live'],['skip','Skip']];
const CHECK:Record<string,string>={ok:'Our details found',no_details:'Page opens, but our website or phone was not found',missing:'Page not found',blocked:'Site blocks automatic checks, open it yourself'};

async function call(path:string,method='GET',body?:any){
 const r=await fetch('/api'+path,{method,credentials:'include',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(90000)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Could not load the SEO agent.');return j;
}

/** What the daily SEO agent found, plus the two things only a person can finish: Google posts and listings. */
export default function SeoAgentPanel(){
 const [d,setD]=useState<any>(null);const [error,setError]=useState('');const [busy,setBusy]=useState('');const [copied,setCopied]=useState('');
 useEffect(()=>{let on=true;call('/seo/agent').then(x=>on&&setD(x)).catch(e=>on&&setError(e.message));return()=>{on=false;};},[]);
 const act=async(id:string,fn:()=>Promise<any>)=>{setBusy(id);setError('');try{await fn();}catch(e:any){setError(e.message);}finally{setBusy('');}};
 const runNow=()=>act('run',async()=>setD(await call('/seo/agent/run','POST',{})));
 const saveListing=(key:string,patch:any)=>act(key,async()=>{
  const l=d.listings.find((x:any)=>x.key===key);const next={status:l.status,url:l.link,...patch};
  await call('/seo/listings/'+key,'PUT',next);
  setD((p:any)=>({...p,listings:p.listings.map((x:any)=>x.key===key?{...x,status:next.status,link:next.url,check:next.url===l.link?x.check:null}:x)}));
 });
 const markPost=(key:string,posted:boolean)=>act(key,async()=>{
  await call('/seo/gmb/'+key,'PUT',{posted});
  setD((p:any)=>({...p,gmb:p.gmb.map((x:any)=>x.key===key?{...x,postedAt:posted?new Date().toISOString():null}:x)}));
 });
 const copy=async(p:any)=>{try{await navigator.clipboard.writeText(p.text);setCopied(p.key);}catch{setError('Copy is blocked in this browser. Select the text and copy it.');}};

 if(!d)return <section className="panel" style={{marginTop:16}}>{error?<div className="notice notice-error"><AlertCircle size={17}/>{error}</div>:<p className="muted">Loading the SEO agent…</p>}</section>;
 const last=d.last;const gaps:any[]=last?.gaps||[];const listings:any[]=d.listings||[];
 const live=listings.filter(l=>l.status==='live').length;const open=listings.filter(l=>l.status!=='skip').length;
 return <>
  {error&&<div className="notice notice-error" style={{marginTop:16}}><AlertCircle size={17}/>{error}</div>}

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Google position over time</h3><p className="muted">Saved every morning from Search Console, average of the last 28 days. Lower is better. {last?`Last run ${when(last.at)}.`:'The agent has not run yet.'}</p></div><TrendingUp/></div>
   <Trend history={d.history||[]}/>
   {last?.topicAdded&&<p className="muted">New blog topic added from a real search: <b>{last.topicAdded}</b></p>}
   {(last?.errors||[]).map((e:string)=><div className="notice notice-error" key={e} style={{marginTop:8}}><AlertCircle size={16}/>{e}</div>)}
   <button className="secondary" style={{marginTop:12}} onClick={runNow} disabled={busy==='run'}>{busy==='run'?'Running…':'Run agent now'}</button>
  </section>

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Keyword gaps</h3><p className="muted">Real Google searches where we already appear and can move up.</p></div><Search/></div>
   {gaps.length?<div className="schedule-list">{gaps.map(g=><div className="schedule-row" key={g.query}><div><b>{g.query}</b><small>#{g.position} · seen {g.impressions} times · {g.page}</small><small>{g.action}</small></div><span className="status-pill status-pending">{KIND[g.kind]||g.kind}</span></div>)}</div>
    :<div className="table-empty">{last?'No gaps yet. Google has to show our pages in searches first.':'Shows after the first run.'}</div>}
  </section>

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Google Business Profile posts this week</h3><p className="muted">Copy the text, open the profile, choose Add update, paste it and add the link.</p></div><Megaphone/></div>
   <div style={{display:'grid',gap:12}}>{(d.gmb||[]).map((p:any)=><div key={p.key} style={{border:'1px solid var(--lx-border)',borderRadius:12,padding:14}}>
    <b>{p.title}</b><p style={{margin:'6px 0',fontSize:14,lineHeight:1.55}}>{p.text}</p>
    <small className="muted" style={{wordBreak:'break-all'}}>Button: {p.button} · Link: {p.link}</small>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
     <button className="secondary" onClick={()=>copy(p)}><Copy size={14}/> {copied===p.key?'Copied':'Copy text'}</button>
     <a className="secondary" href="https://business.google.com/" target="_blank" rel="noreferrer">Open profile <ExternalLink size={13}/></a>
     <button className="secondary" disabled={busy===p.key} onClick={()=>markPost(p.key,!p.postedAt)}>{p.postedAt?<><CheckCircle2 size={14} color="#04CFA5"/> Posted {when(p.postedAt)}</>:'Mark as posted'}</button>
    </div>
   </div>)}</div>
  </section>

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Listings: {live} of {open} live</h3><p className="muted">Use the same details everywhere: LazyXTech · +91 95163 66990 · https://www.lazyx.in · Bhopal, Madhya Pradesh. Top ones first.</p></div><MapPin/></div>
   <div className="schedule-list">{listings.map(l=><ListingRow key={l.key} l={l} busy={busy===l.key} save={(patch:any)=>saveListing(l.key,patch)}/>)}</div>
  </section>
 </>;
}

function ListingRow({l,busy,save}:{l:any,busy:boolean,save:(p:any)=>void}){
 const [url,setUrl]=useState(l.link||'');
 return <div className="schedule-row" style={{flexWrap:'wrap',gap:12}}>
  <div style={{flex:'1 1 260px'}}><b><a href={l.url} target="_blank" rel="noreferrer">{l.name} <ExternalLink size={12}/></a></b>
   <small>{l.why}. {l.note}</small>
   {l.otp&&<small><b>Phone OTP needed</b></small>}
   {l.check&&<small>{CHECK[l.check.result]||l.check.result} · checked {when(l.check.at)}</small>}</div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',flex:'1 1 280px'}}>
   <input className="text-input" style={{flex:'1 1 150px',minWidth:0}} aria-label={`${l.name} listing link`} placeholder="Listing link when live" value={url} onChange={e=>setUrl(e.target.value)}/>
   {url.trim()!==(l.link||'')&&<button className="secondary" disabled={busy} onClick={()=>save({url:url.trim(),...(url.trim()?{status:'live'}:{})})}>Save</button>}
   <select className="select-input" aria-label={`${l.name} status`} value={l.status} disabled={busy} onChange={e=>save({status:e.target.value})}>{STATUS.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  </div>
 </div>;
}

/** Latest position and change since the oldest saved day, one row per keyword. */
function Trend({history}:{history:any[]}){
 if(!history.length)return <div className="table-empty">The first positions are saved on the next run.</div>;
 const latest=history[history.length-1];
 const rows=[...latest.rows].sort((a:any,b:any)=>(a.position??999)-(b.position??999));
 return <div className="data-rows">{rows.map((r:any)=>{
  const pts=history.map(h=>h.rows.find((x:any)=>x.keyword===r.keyword)?.position??null);
  const seen=pts.filter((x):x is number=>x!=null);const move=seen.length>1?seen[0]-seen[seen.length-1]:0;
  return <div className="data-row" key={r.keyword}><span>{r.keyword}<small className="row-sub">{r.impressions?`Seen ${r.impressions} times`:'Not in results yet'}</small></span>
   <Spark pts={pts}/>
   <b>{r.position==null?'-':'#'+Math.max(1,Math.round(r.position))}{Math.abs(move)>=0.5&&<small className="row-sub">{move>0?'Up':'Down'} {Math.abs(move).toFixed(1)}</small>}</b></div>;
 })}</div>;
}
function Spark({pts}:{pts:(number|null)[]}){
 const v=pts.map((y,i)=>[i,y] as const).filter((p):p is readonly [number,number]=>p[1]!=null);
 if(v.length<2)return null;
 const max=Math.max(...v.map(p=>p[1])),min=Math.min(...v.map(p=>p[1])),n=pts.length-1;
 return <svg width="90" height="24" viewBox="0 0 90 24" role="img" aria-label={`From #${v[0][1].toFixed(0)} to #${v[v.length-1][1].toFixed(0)}`} style={{flex:'none'}}><polyline fill="none" stroke="#04CFA5" strokeWidth="2" strokeLinejoin="round" points={v.map(([i,y])=>`${2+i/n*86},${max===min?12:3+(y-min)/(max-min)*18}`).join(' ')}/></svg>;
}
