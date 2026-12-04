'use client';
import {useState} from 'react';
import dynamic from 'next/dynamic';
import {ExternalLink,Pencil,Eye,EyeOff,Save,X,AlertCircle,CheckCircle2,FileSearch,Clock3,Zap} from 'lucide-react';

const RichEditor=dynamic(()=>import('./rich-editor'),{ssr:false,loading:()=><div className="panel loading-panel">Loading editor…</div>});
const SITE_URL=process.env.NEXT_PUBLIC_SITE_URL||'https://www.lazyx.in';
type Next={at:string;postedToday:boolean;topic:{keyword:string;idea:string}|null;topicsLeft:number;lastRun:{status:string;conclusion:string|null;at:string;url:string}|null};
type Post={file:string;slug:string;title:string;description?:string;date:string;image?:string;keywords?:string;published:boolean;words?:number};

async function api(path:string,init:RequestInit={}){
 const r=await fetch('/api'+path,{credentials:'include',...init,headers:{'Content-Type':'application/json',...(init.headers||{})}});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j;
}

export default function BlogCmsView({data,onRefresh}:{data:{configured?:boolean;posts?:Post[];next?:Next|null};onRefresh:()=>void}){
 const posts=data.posts||[];
 const [busy,setBusy]=useState('');const [msg,setMsg]=useState<{ok:boolean,text:string}|null>(null);
 const [edit,setEdit]=useState<any>(null);
 const live=posts.filter(p=>p.published);
 const nextAt=data.next?.at?new Date(data.next.at):null;

 const toggle=async(p:Post)=>{setBusy(p.file);setMsg(null);
  try{await api('/cms/posts/'+p.file,{method:'PUT',body:JSON.stringify({published:!p.published})});
   setMsg({ok:true,text:`"${p.title}" ${p.published?'unpublished':'published'}. The website updates in about 1-2 minutes.`});onRefresh();}
  catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy('')}};
 const open=async(p:Post)=>{setBusy(p.file);setMsg(null);try{setEdit(await api('/cms/posts/'+p.file));}catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy('')}};
 const save=async()=>{setBusy('save');setMsg(null);
  try{await api('/cms/posts/'+edit.file,{method:'PUT',body:JSON.stringify({sha:edit.sha,title:edit.title,description:edit.description,keywords:edit.keywords,published:edit.published,body:edit.body})});
   setMsg({ok:true,text:'Saved. The website updates in about 1-2 minutes.'});setEdit(null);onRefresh();}
  catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy('')}};

 if(!data.configured)return <div className="notice notice-error"><AlertCircle size={17}/>To publish, unpublish and edit posts here, add GITHUB_TOKEN in Render env (a fine-grained GitHub token for the lazyxtechfrontend repo with Contents: Read and write), then redeploy.</div>;

 return <>
  {msg&&<div className={'notice '+(msg.ok?'notice-success':'notice-error')}>{msg.ok?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}{msg.text}</div>}
  <div className="metric-grid">
   <Metric label="Live articles" value={String(live.length)} detail={`${posts.length-live.length} unpublished`} icon={FileSearch}/>
   <Metric label="Last published" value={live[0]?new Date(live[0].date).toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'—'} detail={live[0]?.title||'No article yet'} icon={Clock3}/>
   <Metric label="Next auto post" value={nextAt?nextAt.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'—'} detail="Every day, 8:50 AM IST" icon={Zap}/>
  </div>
  <NextPost next={data.next||null}/>

  {edit&&<section className="panel" style={{marginTop:16,display:'grid',gap:10}}>
   <div className="panel-heading"><div><h3>Edit article</h3><p className="muted">Format with the toolbar (headings, bold, lists, links, tables, images). Saving commits to GitHub and the site redeploys.</p></div><button className="icon-btn" onClick={()=>setEdit(null)} aria-label="Close"><X size={16}/></button></div>
   <label className="field-label">Title</label><input className="text-input" value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})}/>
   <label className="field-label">Meta description for Google ({(edit.description||'').length}/160, plain text)</label><input className="text-input" value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})}/>
   <label className="field-label">Keywords (comma separated)</label><input className="text-input" value={edit.keywords} onChange={e=>setEdit({...edit,keywords:e.target.value})}/>
   <label className="field-label">Article</label>
   <RichEditor key={edit.file} value={edit.body} onChange={body=>setEdit((cur:any)=>cur?{...cur,body}:cur)}/>
   <label style={{display:'flex',gap:8,alignItems:'center',fontSize:13}}><input type="checkbox" checked={edit.published} onChange={e=>setEdit({...edit,published:e.target.checked})}/> Published on the website</label>
   <div style={{display:'flex',gap:8}}><button className="primary" onClick={save} disabled={busy==='save'}><Save size={15}/>{busy==='save'?'Saving…':'Save changes'}</button><button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>setEdit(null)}>Cancel</button></div>
  </section>}

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>All articles</h3><p className="muted">Unpublished articles are hidden on the website but kept, so you can publish them again anytime.</p></div><FileSearch/></div>
   {posts.length?<div className="blog-list">{posts.map(p=><article className="blog-card" key={p.file} style={{display:'flex',gap:16,alignItems:'center',opacity:p.published?1:.65}}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {p.image?<img src={SITE_URL+p.image} alt="" width={120} height={68} style={{width:120,height:68,objectFit:'cover',borderRadius:10,flexShrink:0}}/>:null}
    <div style={{minWidth:0,flex:1}}>
     <h4 style={{margin:0}}>{p.title}</h4>
     <p className="muted" style={{margin:'4px 0 0'}}>{new Date(p.date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}{p.words?` · ${Math.max(1,Math.round(p.words/220))} min read`:''} · <span className={'status-pill '+(p.published?'status-live':'status-pending')}>{p.published?'Published':'Unpublished'}</span></p>
    </div>
    <button className="icon-btn" style={{width:'auto',padding:'0 10px',gap:6}} onClick={()=>toggle(p)} disabled={busy===p.file} title={p.published?'Hide from website':'Show on website'}>{p.published?<EyeOff size={15}/>:<Eye size={15}/>}{p.published?'Unpublish':'Publish'}</button>
    <button className="icon-btn" onClick={()=>open(p)} disabled={busy===p.file} aria-label="Edit article"><Pencil size={15}/></button>
    {p.published&&<a className="icon-btn" href={`${SITE_URL}/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="Open article"><ExternalLink size={16}/></a>}
   </article>)}</div>:<div className="table-empty">No articles yet.</div>}
  </section>
 </>;
}

function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}

function NextPost({next}:{next:Next|null}){
 if(!next)return null;
 const at=new Date(next.at);
 const when=at.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
 const run=next.lastRun;const failed=run&&run.status==='completed'&&run.conclusion==='failure';
 return <section className="panel" style={{marginTop:16}}>
  <div className="panel-heading"><div><h3>Next article</h3><p className="muted">Goes live {when} IST (written by AI, with a cover image){next.postedToday?' · today\'s article is already published':''}</p></div><Zap/></div>
  {next.topic?<div style={{display:'grid',gap:6}}>
   <b style={{fontSize:16}}>{next.topic.idea}</b>
   <span className="muted">Main keyword: <span className="status-pill status-live">{next.topic.keyword}</span> · {next.topicsLeft-1} more topics planned after this</span>
  </div>:<p className="muted">All planned topics are used. The AI will choose a fresh topic for global clients that does not repeat any article.</p>}
  {run&&<p className={'muted small'} style={{marginTop:10}}>
   Last run: {new Date(run.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})} IST · {' '}
   <span className={'status-pill '+(failed?'status-error':run.conclusion==='success'?'status-live':'status-pending')}>{run.status!=='completed'?'running':run.conclusion==='success'?'ok':run.conclusion||'—'}</span>
   {' '}<a href={run.url} target="_blank" rel="noopener noreferrer">details</a>
   {failed&&<> · Last try failed, so the article was not posted. Open details to see why.</>}
  </p>}
 </section>;
}
