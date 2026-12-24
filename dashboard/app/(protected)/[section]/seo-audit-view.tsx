'use client';
import {useState} from 'react';
import SeoAgentPanel from './seo-agent-panel';
import {AlertCircle,CheckCircle2,Clock3,Gauge,Wrench,Search,Target,ListChecks,Bot,ExternalLink,Circle} from 'lucide-react';

const SEV:Record<string,{label:string,cls:string}>={high:{label:'High',cls:'status-error'},medium:{label:'Medium',cls:'status-pending'},low:{label:'Low',cls:'status-pending'}};
const short=(u:string)=>String(u||'').replace(/^https?:\/\/(www\.)?lazyx\.in/,'')||'/';
const day=(d:any)=>d?new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'';

export default function SeoAuditView({data}:{data:any}){
 const a=data?.latest;const s=a?.summary||{};const g=s.google||{};
 const [tab,setTab]=useState<'issues'|'fixes'|'indexing'>('issues');
 if(!a)return <div className="panel integration-empty"><h3>No SEO audit yet</h3><p className="muted">Press &quot;Run audit&quot;. After that it runs by itself every morning.</p></div>;
 const issues:any[]=a.issues||[];
 const groups=Object.values(issues.reduce((m:any,i:any)=>{(m[i.type]=m[i.type]||{...i,urls:[]}).urls.push(i.url);return m;},{})) as any[];
 groups.sort((x,y)=>['high','medium','low'].indexOf(x.severity)-['high','medium','low'].indexOf(y.severity));
 const indexed=(g.indexing||[]).filter((x:any)=>x.indexed).length;
 const fixes:any[]=data.fixes||[];
 return <>
  <div className="metric-grid">
   <Metric label="SEO health" value={a.score==null?'-':a.score+'/100'} detail={`${s.totalPages||0} pages checked · ${day(a.completedAt)}`} icon={Gauge}/>
   <Metric label="To fix" value={String(groups.length)} detail={`${issues.filter(x=>x.severity==='high').length} high priority`} icon={AlertCircle}/>
   <Metric label="Fixed" value={String(fixes.length)} detail={`${(s.fixes||[]).length} automatic in the last run`} icon={Wrench}/>
   <Metric label="Indexed on Google" value={g.connected?`${indexed}/${(g.indexing||[]).length}`:'-'} detail={g.connected?'Key pages checked':'Needs Search Console access'} icon={Search}/>
  </div>

  {!g.connected&&<div className="notice notice-error" style={{marginTop:16}}><AlertCircle size={17}/><span>{g.message||'Search Console is not connected, so indexing and rankings cannot be read yet.'}{g.fixUrl&&<> <a href={g.fixUrl} target="_blank" rel="noreferrer">Fix it here <ExternalLink size={12}/></a></>}</span></div>}

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Road to #1</h3><p className="muted">Target searches, where we are today and a realistic time to the top. These are estimates, not promises: Google decides, and reviews, links and your Business Profile matter as much as the website.</p></div><Target/></div>
   <div style={{overflowX:'auto'}}>
    <table style={{width:'100%',borderCollapse:'collapse',fontSize:13,minWidth:560}}>
     <thead><tr style={{textAlign:'left',color:'var(--lx-muted)'}}><th style={th}>Search</th><th style={th}>Area</th><th style={th}>Position now</th><th style={th}>Seen (28d)</th><th style={th}>Time to #1</th></tr></thead>
     <tbody>{(s.keywords||[]).map((k:any)=><tr key={k.keyword} style={{borderTop:'1px solid var(--lx-border)'}}>
      <td style={td}><b>{k.keyword}</b><br/><small className="muted">{k.page}</small></td>
      <td style={td}>{k.scope}</td>
      <td style={td}>{k.position==null?<span className="muted">{g.connected?'Not in results yet':'Unknown'}</span>:<b>#{k.position}</b>}</td>
      <td style={td}>{k.impressions||0}</td>
      <td style={td}>{k.eta}</td>
     </tr>)}</tbody>
    </table>
   </div>
  </section>

  <SeoAgentPanel/>

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Plan</h3><p className="muted">What still has to happen, and who does it.</p></div><ListChecks/></div>
   <div style={{display:'grid',gap:14,gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))'}}>
    {(data.roadmap||[]).map((p:any)=><div key={p.phase} style={{border:'1px solid var(--lx-border)',borderRadius:12,padding:14}}>
     <b>{p.phase}</b>
     <ul style={{listStyle:'none',padding:0,margin:'10px 0 0',display:'grid',gap:8}}>{p.items.map((i:any)=><li key={i.item} style={{display:'flex',gap:8,fontSize:13,lineHeight:1.45}}>
      {i.done?<CheckCircle2 size={16} color="#04CFA5" style={{flex:'none',marginTop:1}}/>:<Circle size={16} style={{flex:'none',marginTop:1,opacity:.5}}/>}
      <span>{i.item}<br/><small className="muted">{i.who}{i.done===null?' · not tracked automatically':''}</small></span>
     </li>)}</ul>
    </div>)}
   </div>
  </section>

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Running automatically</h3><p className="muted">The SEO bot runs every morning, after the daily blog post.</p></div><Bot/></div>
   <div className="schedule-list">{(s.autoTasks||[]).map((t:any)=><div className="schedule-row" key={t.task}><div><b>{t.task}</b><small>{t.detail}</small></div><span className={'status-pill '+(t.status==='on'?'status-live':'status-pending')}>{t.status}</span></div>)}</div>
  </section>

  <section className="panel" style={{marginTop:16,display:'grid',gap:12}}>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
    {([['issues',`Recommendations (${groups.length})`],['fixes',`What we fixed (${fixes.length})`],['indexing',`Indexing (${(g.indexing||[]).length})`]] as const).map(([k,l])=><button key={k} onClick={()=>setTab(k)} className={tab===k?'primary':'icon-btn'} style={tab===k?undefined:{width:'auto',padding:'0 12px'}}>{l}</button>)}
   </div>

   {tab==='issues'&&(groups.length?<div style={{display:'grid',gap:8}}>{groups.map((x:any)=><details key={x.type} style={{border:'1px solid var(--lx-border)',borderRadius:12,padding:'12px 14px'}}>
    <summary style={{cursor:'pointer',display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
     <span className={'status-pill '+(SEV[x.severity]?.cls||'status-pending')}>{SEV[x.severity]?.label||x.severity}</span>
     <b style={{flex:'1 1 200px'}}>{x.recommendation}</b>
     <small className="muted">{x.urls.length} page{x.urls.length>1?'s':''}{x.auto?' · auto-fixed for blog posts':''}</small>
    </summary>
    <ul style={{margin:'10px 0 0',paddingLeft:18,fontSize:13,lineHeight:1.6}}>{issues.filter(i=>i.type===x.type).map((i:any)=><li key={i.url}><a href={i.url} target="_blank" rel="noreferrer">{short(i.url)}</a> <span className="muted">· {i.detail}</span></li>)}</ul>
   </details>)}</div>:<div className="table-empty"><CheckCircle2 size={16}/> No problems found on any page.</div>)}

   {tab==='fixes'&&(fixes.length?<div className="schedule-list">{fixes.map((f:any,i:number)=><div className="schedule-row" key={i}><div><b>{f.what}</b><small><a href={f.url} target="_blank" rel="noreferrer">{short(f.url)}</a> · {day(f.date)}</small></div><span className={'status-pill '+(f.by==='Auto-fix bot'?'status-live':'status-pending')}>{f.by}</span></div>)}</div>:<div className="table-empty">Nothing fixed yet.</div>)}

   {tab==='indexing'&&(g.connected?<div className="schedule-list">{(g.indexing||[]).map((x:any)=><div className="schedule-row" key={x.url}><div><b><a href={x.url} target="_blank" rel="noreferrer">{short(x.url)}</a></b><small>{x.coverage||'-'}{x.lastCrawl?' · last crawled '+day(x.lastCrawl):''}</small></div><span className={'status-pill '+(x.indexed?'status-live':'status-pending')}>{x.indexed?'Indexed':'Not yet'}</span></div>)}<small className="muted">Sitemap: {g.sitemap||'-'}. Bing and Yandex get every page daily through IndexNow.</small></div>
    :<div className="table-empty"><Clock3 size={16}/> Google indexing status shows here once Search Console access is given. Bing and Yandex already get every page daily through IndexNow.</div>)}
  </section>
 </>;
}

const th:React.CSSProperties={padding:'8px 10px',fontWeight:600,fontSize:12};
const td:React.CSSProperties={padding:'10px',verticalAlign:'top'};
function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}
