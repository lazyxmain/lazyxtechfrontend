'use client';
import {useState} from 'react';
import {ExternalLink,Pencil,Eye,EyeOff,Save,X,AlertCircle,CheckCircle2,FileSearch,Clock3,Zap} from 'lucide-react';

const SITE_URL=process.env.NEXT_PUBLIC_SITE_URL||'https://www.lazyx.in';
type Post={file:string;slug:string;title:string;description?:string;date:string;image?:string;keywords?:string;published:boolean;words?:number};

async function api(path:string,init:RequestInit={}){
 const r=await fetch('/api'+path,{credentials:'include',...init,headers:{'Content-Type':'application/json',...(init.headers||{})}});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j;
}

export default function BlogCmsView({data,onRefresh}:{data:{configured?:boolean;posts?:Post[]};onRefresh:()=>void}){
 const posts=data.posts||[];
 const [busy,setBusy]=useState('');const [msg,setMsg]=useState<{ok:boolean,text:string}|null>(null);
 const [edit,setEdit]=useState<any>(null);
 const live=posts.filter(p=>p.published);
 const next=new Date();next.setDate(next.getDate()+((8-next.getDay())%7||7));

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
   <Metric label="Next auto post" value={next.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})} detail="Every Monday, 9:00 AM IST" icon={Zap}/>
  </div>

  {edit&&<section className="panel" style={{marginTop:16,display:'grid',gap:10}}>
   <div className="panel-heading"><div><h3>Edit article</h3><p className="muted">Markdown: ## heading, **bold**, - list, [link](/contact). Saving commits to GitHub and the site redeploys.</p></div><button className="icon-btn" onClick={()=>setEdit(null)} aria-label="Close"><X size={16}/></button></div>
   <label className="field-label">Title</label><input className="text-input" value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})}/>
   <label className="field-label">Meta description ({(edit.description||'').length}/160)</label><input className="text-input" value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})}/>
   <label className="field-label">Keywords (comma separated)</label><input className="text-input" value={edit.keywords} onChange={e=>setEdit({...edit,keywords:e.target.value})}/>
   <label className="field-label">Article</label>
   <textarea className="text-input" style={{height:420,padding:12,resize:'vertical',fontFamily:'ui-monospace, monospace',fontSize:12.5,lineHeight:1.6}} value={edit.body} onChange={e=>setEdit({...edit,body:e.target.value})}/>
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
