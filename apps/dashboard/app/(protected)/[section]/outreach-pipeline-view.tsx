'use client';
import {useCallback,useEffect,useState} from 'react';
import {Pause,Play,Settings2,CheckCircle2,XCircle,Pencil,RefreshCw,Inbox,AlertCircle,ChevronDown,ChevronRight,Mail,Phone,Globe,Ban} from 'lucide-react';

async function api(path:string,method='GET',body?:any){
 const r=await fetch('/api'+path,{method,credentials:'include',cache:'no-store',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j;
}
type Settings={paused:boolean,dailyLimit:number,requireApproval:boolean,minScore:number,sources:string[]};
const STAGES:[string,string][]=[['ready','Ready to email'],['pending','Pending approval'],['approved','Approved'],['sent','Sent'],['follow_up','Follow-up due'],['replied','Replied'],['converted','Converted'],['failed','Failed'],['opted_out','Unsubscribed']];
const SOURCES:[string,string][]=[['n8n','n8n AI prospecting'],['osm','Lead finder (OpenStreetMap)'],['import','CSV import'],['manual','Added by hand']];
const when=(d:any)=>d?new Date(d).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}):'';

/** Controls (pause, limit, approval) and the lead-by-lead pipeline for every lead source. */
export default function OutreachPipeline(){
 const [s,setS]=useState<Settings|null>(null);const [p,setP]=useState<any>(null);const [stage,setStage]=useState('sent');
 const [msg,setMsg]=useState<{ok:boolean,text:string}|null>(null);const [busy,setBusy]=useState(false);const [open,setOpen]=useState<string|null>(null);
 const [edit,setEdit]=useState<{id:string,subject:string,body:string}|null>(null);const [block,setBlock]=useState('');
 const load=useCallback(async(quiet=false)=>{try{const [a,b]=await Promise.all([api('/outreach/settings'),api('/outreach/pipeline?stage='+stage)]);setS(a);setP(b);}catch(e:any){if(!quiet)setMsg({ok:false,text:e.message});}},[stage]);
 // Live view: refresh every 20 seconds while the page is open.
 useEffect(()=>{load();const t=setInterval(()=>load(true),20000);return()=>clearInterval(t);},[load]);
 const act=async(fn:()=>Promise<any>,ok:string|((r:any)=>string))=>{setBusy(true);setMsg(null);try{const r=await fn();setMsg({ok:true,text:typeof ok==='function'?ok(r):ok});await load();}catch(e:any){setMsg({ok:false,text:e.message});}finally{setBusy(false);}};
 const save=(patch:Partial<Settings>)=>act(()=>api('/outreach/settings','PUT',patch),'Saved.');
 if(!s)return <section className="panel" style={{marginTop:16}}><div className="table-empty">Loading controls…</div></section>;
 const c=p?.counts||{};
 return <>
  <section className="panel" style={{marginTop:16,display:'grid',gap:12,borderColor:s.paused?'#e5484d':undefined}}>
   <div className="panel-heading"><div><h3>Controls</h3><p className="muted">One system for every lead source. Changes apply to the next send, even in the middle of a run.</p></div><Settings2/></div>
   {msg&&<div className={'notice '+(msg.ok?'notice-success':'notice-error')} style={{margin:0}}>{msg.ok?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}{msg.text}</div>}
   <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
    {s.paused
     ?<button className="primary" onClick={()=>save({paused:false})} disabled={busy}><Play size={15}/>Resume sending</button>
     :<button className="primary" style={{background:'#e5484d',borderColor:'#e5484d'}} onClick={()=>save({paused:true})} disabled={busy}><Pause size={15}/>Emergency pause</button>}
    <span className={'status-pill '+(s.paused?'status-error':'status-live')}>{s.paused?'Paused: nothing will be sent':'Sending is on'}</span>
    <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} disabled={busy} onClick={()=>act(()=>api('/outreach/inbox-sync','POST'),(r:any)=>r.ok?`Inbox checked: ${r.replied} new replies, ${r.optedOut} unsubscribes, ${r.bounced} bounces.`:`Could not read replies: ${r.reason}`)}><Inbox size={15}/> Check replies now</button>
   </div>
   <div style={{display:'grid',gap:12,gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))'}}>
    <label style={{display:'grid',gap:6}}><span className="field-label">Emails per day (max 50)</span><input className="text-input" type="number" min={0} max={50} defaultValue={s.dailyLimit} onBlur={e=>Number(e.target.value)!==s.dailyLimit&&save({dailyLimit:Number(e.target.value)})}/></label>
    <label style={{display:'grid',gap:6}}><span className="field-label">Minimum lead score</span><input className="text-input" type="number" min={0} max={100} defaultValue={s.minScore} onBlur={e=>Number(e.target.value)!==s.minScore&&save({minScore:Number(e.target.value)})}/></label>
    <label style={{display:'grid',gap:6}}><span className="field-label">Before sending</span><select className="select-input" value={s.requireApproval?'1':'0'} onChange={e=>save({requireApproval:e.target.value==='1'})}><option value="0">Send automatically</option><option value="1">I approve each email first</option></select></label>
   </div>
   <div style={{display:'flex',gap:14,flexWrap:'wrap'}}><span className="field-label">Lead sources:</span>{SOURCES.map(([k,l])=><label key={k} style={{display:'flex',gap:6,alignItems:'center',fontSize:13}}><input type="checkbox" checked={s.sources.includes(k)} onChange={e=>save({sources:e.target.checked?[...s.sources,k]:s.sources.filter(x=>x!==k)})}/>{l}</label>)}</div>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
    <input className="text-input" style={{flex:'1 1 240px'}} placeholder="Block an email or domain (never email again)" value={block} onChange={e=>setBlock(e.target.value)}/>
    <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} disabled={busy||!block.trim()} onClick={()=>act(()=>api('/outreach/suppress','POST',{value:block}),'Blocked.').then(()=>setBlock(''))}><Ban size={15}/> Block</button>
   </div>
  </section>

  <section className="panel" style={{marginTop:16,display:'grid',gap:12}}>
   <div className="panel-heading"><div><h3>Pipeline</h3><p className="muted">Every lead from n8n, the lead finder and imports, and where it is now. Updates live.</p></div><button className="icon-btn" onClick={()=>load()} aria-label="Refresh"><RefreshCw size={15}/></button></div>
   <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{STAGES.map(([k,l])=><button key={k} onClick={()=>{setStage(k);setOpen(null);}} className={stage===k?'primary':'icon-btn'} style={stage===k?undefined:{width:'auto',padding:'0 10px'}}>{l} <b style={{marginLeft:4}}>{c[k]??0}</b></button>)}</div>
   {stage==='pending'&&(c.pending||0)>0&&<div><button className="primary" disabled={busy} onClick={()=>act(()=>api('/outreach/drafts/approve-all','POST'),'All drafts approved. They go out in the next run.')}><CheckCircle2 size={15}/>Approve all {c.pending}</button></div>}
   {!p?.items?.length?<div className="table-empty">Nothing here right now.</div>:<div style={{display:'grid',gap:8}}>{p.items.map((x:any)=>{const id=String(x._id);const isOpen=open===id;const draft=(x.history||[]).find((h:any)=>['pending','approved'].includes(h.status));const last=(x.history||[])[0];return <div key={id} style={{border:'1px solid var(--lx-border)',borderRadius:12,overflow:'hidden'}}>
    <button onClick={()=>setOpen(isOpen?null:id)} style={{all:'unset',cursor:'pointer',display:'grid',gridTemplateColumns:'18px 1fr auto',gap:10,alignItems:'center',padding:'12px 14px',width:'100%',boxSizing:'border-box'}}>
     {isOpen?<ChevronDown size={16}/>:<ChevronRight size={16}/>}
     <div style={{minWidth:0}}><b>{x.businessName}</b><small className="muted" style={{display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{[x.industry,x.city,x.publicEmail,x.sourceType==='n8n'?'n8n':x.sourceType,'score '+(x.leadScore??0)].filter(Boolean).join(' · ')}</small>
      <small style={{display:'block'}}>{x.lastContactedAt?'Last email '+when(x.lastContactedAt):''}{x.nextFollowUpAt?' · follow-up '+when(x.nextFollowUpAt):''}{last?.error?' · '+last.error:''}</small></div>
     <span className={'status-pill '+(['sent','replied','approved'].includes(x.emailStatus)||x.status==='won'?'status-live':x.emailStatus==='bounced'?'status-error':'status-pending')}>{x.status==='won'?'converted':x.emailStatus==='needs_review'?'pending':x.emailStatus}</span>
    </button>
    {isOpen&&<div style={{borderTop:'1px solid var(--lx-border)',padding:14,display:'grid',gap:12}}>
     <div style={{display:'flex',gap:14,flexWrap:'wrap',fontSize:13}}>
      {x.publicEmail&&<a href={'mailto:'+x.publicEmail}><Mail size={13}/> {x.publicEmail}</a>}
      {x.publicPhone&&<a href={'tel:'+x.publicPhone}><Phone size={13}/> {x.publicPhone}</a>}
      {x.website&&<a href={x.website} target="_blank" rel="noreferrer"><Globe size={13}/> {String(x.website).replace(/^https?:\/\//,'')}</a>}
     </div>
     {(x.opportunities||[]).length>0?<div><small className="field-label">Audit findings</small><ul style={{margin:'4px 0 0',paddingLeft:18,fontSize:13,lineHeight:1.5}}>{x.opportunities.map((o:string)=><li key={o}>{o}</li>)}</ul></div>:x.audit?.summary?<small className="muted">Audit: {String(x.audit.summary).slice(0,300)}</small>:null}
     {x.notes&&<small className="muted">Notes: {x.notes}</small>}
     {draft&&(edit?.id===String(draft._id)
      ?<div style={{display:'grid',gap:8}}><input className="text-input" value={edit.subject} onChange={e=>setEdit({...edit,subject:e.target.value})}/><textarea className="text-input" style={{height:220,padding:10}} value={edit.body} onChange={e=>setEdit({...edit,body:e.target.value})}/><div style={{display:'flex',gap:8}}><button className="primary" disabled={busy} onClick={()=>act(()=>api(`/outreach/drafts/${draft._id}/edit`,'POST',{subject:edit.subject,body:edit.body}),'Draft saved.').then(()=>setEdit(null))}>Save</button><button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>setEdit(null)}>Cancel</button></div></div>
      :<div style={{border:'1px solid var(--lx-border)',borderRadius:10,padding:12,display:'grid',gap:6}}><b>{draft.subject}</b><pre style={{whiteSpace:'pre-wrap',fontFamily:'inherit',fontSize:13,margin:0,lineHeight:1.55}}>{draft.body}</pre>
       <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{draft.status==='pending'&&<button className="primary" disabled={busy} onClick={()=>act(()=>api(`/outreach/drafts/${draft._id}/approve`,'POST'),'Approved. It goes out in the next run.')}><CheckCircle2 size={15}/>Approve</button>}<button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>setEdit({id:String(draft._id),subject:draft.subject,body:draft.body})}><Pencil size={14}/> Edit</button><button className="icon-btn" style={{width:'auto',padding:'0 12px'}} disabled={busy} onClick={()=>act(()=>api(`/outreach/drafts/${draft._id}/skip`,'POST'),'Skipped. This lead will not be emailed.')}><XCircle size={14}/> Skip</button></div></div>)}
     {(x.history||[]).filter((h:any)=>['sent','failed'].includes(h.status)).map((h:any)=><div key={h._id} style={{border:'1px solid var(--lx-border)',borderRadius:10,padding:12,display:'grid',gap:4}}>
      <small className="muted">{h.status==='sent'?'Sent':'Failed'} · {h.step?'follow-up':'first email'} · {when(h.sentAt||h.createdAt)}</small>
      <b>{h.subject}</b>{h.error&&<small style={{color:'#e5484d'}}>{h.error}</small>}
      <details><summary style={{cursor:'pointer',fontSize:13}}>Show email</summary><pre style={{whiteSpace:'pre-wrap',fontFamily:'inherit',fontSize:13,margin:'6px 0 0',lineHeight:1.55}}>{h.body}</pre></details>
     </div>)}
     {['sent','replied'].includes(x.emailStatus)&&<div style={{display:'flex',gap:6,flexWrap:'wrap'}}><small className="field-label" style={{alignSelf:'center'}}>Mark as:</small>{([['replied','Replied'],['interested','Interested'],['meeting','Meeting'],['converted','Converted'],['not_interested','Not interested'],['unsubscribe','Unsubscribe']] as const).map(([k,l])=><button key={k} className="icon-btn" style={{width:'auto',padding:'0 10px'}} disabled={busy} onClick={()=>act(()=>api(`/outreach/prospects/${id}/mark`,'POST',{outcome:k}),'Updated.')}>{l}</button>)}</div>}
    </div>}
   </div>;})}</div>}
   {p&&p.total>p.size&&<small className="muted">Showing the latest {p.size} of {p.total}.</small>}
  </section>
 </>;
}
