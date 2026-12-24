'use client';
import {useCallback,useEffect,useState} from 'react';
import {AlertCircle,CheckCircle2,Copy,Globe,Instagram,MapPin,MessageCircle,Phone,Search,Send,TrendingUp,Users} from 'lucide-react';

async function api(path:string,body?:any){
 const r=await fetch('/api'+path,{method:body?'POST':'GET',credentials:'include',cache:'no-store',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j;
}
const VIEWS:[string,string][]=[['today','Today'],['follow_up','Follow-up due'],['waiting','Waiting for reply'],['replied','Replied'],['open','All not sent']];
const STATUS:Record<string,string>={new:'To send',sent:'Sent',replied:'Replied',interested:'Interested',won:'Client',not_interested:'Not interested',skipped:'Skipped'};
const btn={width:'auto',padding:'0 12px'} as const;

/** Daily list from the sales agent. Messages open in WhatsApp or Instagram; a person sends them. */
export default function SalesView(){
 const [view,setView]=useState('today');const [d,setD]=useState<any>(null);const [msg,setMsg]=useState<{ok:boolean,text:string}|null>(null);const [busy,setBusy]=useState(false);
 const load=useCallback(async()=>{try{setD(await api('/sales/summary?view='+view));}catch(e:any){setMsg({ok:false,text:e.message});}},[view]);
 useEffect(()=>{load();},[load]);
 const find=async()=>{setBusy(true);setMsg({ok:true,text:'Looking for businesses and checking their websites. This takes 2-4 minutes…'});
  try{const r=await api('/sales/run',{});setMsg({ok:true,text:r.created?`${r.created} new leads are ready.`:r.total?`Today's list is already full (${r.total}).`:'No new businesses found just now. Try again in an hour.'});await load();}catch(e:any){setMsg({ok:false,text:e.message});}finally{setBusy(false);}};
 const update=async(id:string,body:any)=>{setMsg(null);try{await api('/sales/leads/'+id,body);await load();}catch(e:any){setMsg({ok:false,text:e.message});}};
 const c=d?.counts||{},t=d?.totals||{};
 return <>
  {msg&&<div className={'notice '+(msg.ok?'notice-success':'notice-error')}>{msg.ok?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}{msg.text}</div>}
  <div className="metric-grid">
   <Metric label="Today's leads" value={`${c.today||0} / ${d?.target||25}`} detail="New list every morning, Mon-Sat" icon={Users}/>
   <Metric label="Messages sent" value={String(t.sent||0)} detail="Counted when you press Sent" icon={Send}/>
   <Metric label="Replies" value={String(t.replied||0)} detail={`${t.replyRate||0}% reply rate`} icon={TrendingUp}/>
   <Metric label="Follow-up due" value={String(c.follow_up||0)} detail="3 days with no reply" icon={MessageCircle}/>
  </div>
  <section className="panel" style={{marginTop:16,display:'grid',gap:12}}>
   <div className="panel-heading" style={{flexWrap:"wrap"}}><div style={{flex:"1 1 260px"}}><h3>Leads</h3><p className="muted">Open the message, check it, send it, then press Sent. Keep to about 20 new WhatsApp chats a day so the number stays safe. If a card says no website, search the name on Google first.</p></div>
    <button className="icon-btn" style={btn} onClick={find} disabled={busy}><Search size={15}/> {busy?'Finding…':'Find leads now'}</button></div>
   <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{VIEWS.map(([k,l])=><button key={k} onClick={()=>{setD(null);setView(k);}} className={view===k?'primary':'icon-btn'} style={view===k?undefined:{width:'auto',padding:'0 10px'}}>{l} <b style={{marginLeft:4}}>{c[k]??0}</b></button>)}</div>
   {!d?<div className="table-empty">Loading…</div>:!d.items.length?<div className="table-empty">{view==='today'?"Today's list is not ready yet. Press Find leads now to make it.":'Nothing here right now.'}</div>
    :<div style={{display:'grid',gap:10}}>{d.items.map((x:any)=><Lead key={x._id} x={x} followUp={view==='follow_up'} update={update}/>)}</div>}
  </section>
 </>;
}

function Lead({x,followUp,update}:{x:any,followUp:boolean,update:(id:string,body:any)=>Promise<void>}){
 const m=x.messages||{};const text=(l:'en'|'hi')=>followUp?(l==='en'?m.followEn:m.followHi):m[l];
 const [lang,setLang]=useState<'en'|'hi'>('hi');const [body,setBody]=useState<string>(text('hi')||'');const [copied,setCopied]=useState(false);
 const choose=(l:'en'|'hi')=>{setLang(l);setBody(text(l)||'');};
 const copy=()=>{navigator.clipboard.writeText(body);setCopied(true);setTimeout(()=>setCopied(false),2000);};
 const channel=x.whatsapp?'whatsapp':x.instagram?'instagram':'call';
 const open=x.status==='new'||followUp;
 return <article style={{border:'1px solid var(--lx-border)',borderRadius:12,padding:14,display:'grid',gap:10}}>
  <div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}>
   <div><b>{x.businessName}</b><small className="muted" style={{display:'block'}}>{[x.industry,x.city].filter(Boolean).join(' · ')}</small></div>
   <span className={'status-pill '+(['replied','interested','won'].includes(x.status)?'status-live':'status-pending')} style={{alignSelf:'start'}}>{STATUS[x.status]||x.status}</span>
  </div>
  <div style={{display:'flex',gap:14,flexWrap:'wrap',fontSize:13}}>
   {x.phone&&<a href={'tel:'+String(x.phone).split(';')[0].replace(/[^+\d]/g,'')}><Phone size={13}/> {String(x.phone).split(';')[0]}</a>}
   {x.instagram&&<a href={`https://www.instagram.com/${encodeURIComponent(x.instagram)}/`} target="_blank" rel="noreferrer"><Instagram size={13}/> {x.instagram}</a>}
   {x.website?<a href={x.website} target="_blank" rel="noreferrer"><Globe size={13}/> {String(x.website).replace(/^https?:\/\//,'')}</a>:<a href={'https://www.google.com/search?q='+encodeURIComponent(`${x.businessName} ${x.city}`)} target="_blank" rel="noreferrer"><Search size={13}/> No website listed, check on Google</a>}
   {x.mapUrl&&<a href={x.mapUrl} target="_blank" rel="noreferrer"><MapPin size={13}/> Map</a>}
  </div>
  {x.website&&x.problems?.length>0&&<small className="muted">Found: {x.problems.slice(0,3).join('; ')}</small>}
  {open&&<>
   <div style={{display:'flex',gap:6}} role="group" aria-label="Message language">{([['hi','Hinglish'],['en','English']] as const).map(([k,l])=><button key={k} aria-pressed={lang===k} className={lang===k?'primary':'icon-btn'} style={lang===k?undefined:{width:'auto',padding:'0 10px'}} onClick={()=>choose(k)}>{l}</button>)}</div>
   <textarea className="text-input" aria-label="Message" style={{height:120,padding:10,resize:'vertical',lineHeight:1.5}} value={body} onChange={e=>setBody(e.target.value)}/>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
    {x.whatsapp&&<a className="primary" href={`https://wa.me/${x.whatsapp}?text=${encodeURIComponent(body)}`} target="_blank" rel="noreferrer"><MessageCircle size={15}/>Open WhatsApp</a>}
    {x.instagram&&<a className={x.whatsapp?'icon-btn':'primary'} style={x.whatsapp?btn:undefined} href={`https://ig.me/m/${encodeURIComponent(x.instagram)}`} target="_blank" rel="noreferrer" onClick={copy}><Instagram size={15}/> Copy and open Instagram</a>}
    <button className="icon-btn" style={btn} onClick={copy}><Copy size={15}/> {copied?'Copied':'Copy'}</button>
    <button className="icon-btn" style={btn} onClick={()=>update(x._id,{status:'sent',channel})}><CheckCircle2 size={15}/> {channel==='call'?'Called':'Sent'}</button>
    {x.status==='new'&&<button className="icon-btn" style={btn} onClick={()=>update(x._id,{status:'skipped'})}>Skip</button>}
   </div>
  </>}
  {['sent','replied','interested'].includes(x.status)&&<div style={{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}><small className="field-label">Mark as:</small>{([['replied','Replied'],['interested','Interested'],['won','Client'],['not_interested','Not interested']] as const).filter(([k])=>k!==x.status).map(([k,l])=><button key={k} className="icon-btn" style={{width:'auto',padding:'0 10px'}} onClick={()=>update(x._id,{status:k})}>{l}</button>)}</div>}
 </article>;
}

function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}
