'use client';
import {useEffect,useState} from 'react';
import {Linkedin,CheckCircle2,AlertCircle,ExternalLink,Send,Users,Copy,CalendarClock,Link2} from 'lucide-react';

const WORKFLOW='https://github.com/lazyxmain/lazyxtechfrontend/actions/workflows/linkedin.yml';
const post=async(url:string,body:any={})=>{const r=await fetch(url,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j;};

export default function LinkedinView({data,onRefresh}:{data:any,onRefresh:()=>void}){
 const [msg,setMsg]=useState<{ok:boolean,text:string}|null>(null);const [busy,setBusy]=useState('');const [copied,setCopied]=useState('');
 useEffect(()=>{const q=new URLSearchParams(location.search);if(q.get('connected'))setMsg({ok:true,text:'LinkedIn connected. Posts will go out Mon, Wed, Fri at 6:30 PM IST.'});else if(q.get('error'))setMsg({ok:false,text:q.get('error')||''});},[]);
 const act=async(name:string,fn:()=>Promise<any>,ok:(j:any)=>string)=>{setBusy(name);setMsg(null);try{const j=await fn();setMsg({ok:true,text:ok(j)});onRefresh();}catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy('')}};
 const connect=async()=>{setBusy('connect');try{const r=await fetch('/api/linkedin/connect-url',{credentials:'include'});const j=await r.json();if(!r.ok)throw new Error(j.error);location.assign(j.url);}catch(e:any){setMsg({ok:false,text:e.message});setBusy('');}};
 const leads:any[]=data.leads||[];const recent:any[]=data.recent||[];
 const today=leads.filter(l=>l.day===leads[0]?.day);
 const days=data.tokenExpiresAt?Math.round((data.tokenExpiresAt-Date.now())/86400000):0;
 return <>
  {!data.configured&&<div className="notice notice-error"><AlertCircle size={17}/>Add LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET and LINKEDIN_ORG_ID in Render env, then click Connect.</div>}
  {msg&&<div className={'notice '+(msg.ok?'notice-success':'notice-error')}>{msg.ok?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}{msg.text}</div>}
  <div className="metric-grid">
   <Metric label="Connection" value={data.connected?'Connected':'Not connected'} detail={data.connected?(data.refreshExpiresAt?'Auto-renews':`${days} days left`):'Click Connect below'} icon={Link2}/>
   <Metric label="Published" value={String(data.published||0)} detail={`${data.failed||0} failed`} icon={Linkedin}/>
   <Metric label="Schedule" value="Mon · Wed · Fri" detail="6:30 PM IST, company page" icon={CalendarClock}/>
   <Metric label="Today's leads" value={String(today.length)} detail={`${today.filter(l=>l.status==='sent').length} DMs sent`} icon={Users}/>
  </div>
  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Company page posts</h3><p className="muted">Written by Gemini for global business owners and posted via the official LinkedIn API.</p></div>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
     <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={connect} disabled={!!busy||!data.configured}><Link2 size={15}/> {data.connected?'Reconnect':'Connect LinkedIn'}</button>
     <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>act('post',()=>post('/api/linkedin/post-now'),j=>'Posted: '+(j.topic||''))} disabled={!!busy||!data.connected}><Send size={15}/> {busy==='post'?'Posting…':'Post now'}</button>
     <a className="icon-btn" style={{width:'auto',padding:'0 12px'}} href={WORKFLOW} target="_blank" rel="noopener noreferrer"><ExternalLink size={15}/> Runs</a>
    </div></div>
   {recent.length?<div className="blog-list">{recent.map((p:any)=><article className="blog-card" key={p._id}>
    <h4 style={{margin:0}}>{p.topic}</h4>
    <p className="muted" style={{margin:'4px 0'}}>{new Date(p.publishedAt||p.createdAt).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · <span className={'status-pill '+(p.status==='published'?'status-live':'status-pending')}>{p.status}</span> {p.permalink&&<a href={p.permalink} target="_blank" rel="noopener noreferrer">open</a>}</p>
    <p style={{whiteSpace:'pre-wrap',margin:0,fontSize:13}}>{String(p.text||'').slice(0,400)}{String(p.text||'').length>400?'…':''}</p>
    {p.error&&<small style={{color:'#e5484d'}}>{p.error}</small>}
   </article>)}</div>:<div className="table-empty">No LinkedIn posts yet.</div>}
  </section>
  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Daily leads (send DMs yourself)</h3><p className="muted">10-15 business owners worldwide whose website needs work. Open the search, find the owner, copy the message, replace {'{{name}}'}, send. Max ~20 connection requests a day keeps the account safe.</p></div>
    <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>act('leads',()=>post('/api/linkedin/leads/run'),j=>`${j.created} new leads (${(j.cities||[]).join(', ')})`)} disabled={!!busy}><Users size={15}/> {busy==='leads'?'Finding… (few min)':'Find leads now'}</button></div>
   {leads.length?<div className="table-wrap"><table><thead><tr><th>Business</th><th>Why</th><th>Message</th><th>Status</th></tr></thead><tbody>{leads.map((l:any)=><tr key={l._id}>
    <td><strong>{l.businessName}</strong><br/><small className="muted">{l.industry} · {l.city}, {l.country} · {l.day}</small><br/><a href={l.linkedinSearch} target="_blank" rel="noopener noreferrer">Find owner</a> · <a href={l.companySearch} target="_blank" rel="noopener noreferrer">Company</a> · <a href={l.website} target="_blank" rel="noopener noreferrer">Site</a></td>
    <td><small>{(l.problems||[]).slice(0,2).join('; ')}</small></td>
    <td style={{maxWidth:360}}><small style={{whiteSpace:'pre-wrap'}}>{l.dm}</small><br/><button className="icon-btn" style={{width:'auto',padding:'0 8px',marginTop:4}} onClick={()=>{navigator.clipboard.writeText(l.dm);setCopied(l._id);}}><Copy size={13}/> {copied===l._id?'Copied':'Copy'}</button></td>
    <td><select value={l.status} onChange={e=>act('s',()=>post(`/api/linkedin/leads/${l._id}/status`,{status:e.target.value}),()=>'Saved')}>{['new','sent','replied','skipped'].map(s=><option key={s}>{s}</option>)}</select></td>
   </tr>)}</tbody></table></div>:<div className="table-empty">No leads yet. They arrive every morning at 8:15 AM IST.</div>}
  </section>
 </>;
}
function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}
