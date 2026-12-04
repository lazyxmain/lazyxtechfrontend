'use client';
import {useEffect,useState} from 'react';
import {Activity,Mail,Users,FileText,Gauge,Search,AlertCircle,ExternalLink,Workflow} from 'lucide-react';

type Row={day:string;leads:number;prospects:number;emailsSent:number;emailsFailed:number;blogPosts:number;instagram:number;seoScore:number|null};
type Report={days:number;from:string;to:string;
 period:{leads:number;prospects:number;emailsSent:number;emailsFailed:number;blogPosts:number;instagram:number};
 totals:{leads:number;prospects:number;emailsSent:number;replied:number;bounced:number;replyRate:number;blogPosts:number;instagram:number};
 seo:{score:number;previous:number|null;at:string;pages:number|null;avgResponseMs:number|null}|null;
 search:{clicks:number|null;impressions:number|null;ctr:number|null;position:number|null;topQueries:any[]}|null;
 rows:Row[];n8n:{total:number;items:any[]}};

const fmt=(n:any)=>n==null?'—':Number(n).toLocaleString('en-IN');
const dayLabel=(d:string)=>new Date(d+'T00:00:00+05:30').toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'Asia/Kolkata'});

export default function ReportsView(){
 const [days,setDays]=useState('30');const [data,setData]=useState<Report|null>(null);const [error,setError]=useState('');const [busy,setBusy]=useState(true);
 useEffect(()=>{let live=true;setBusy(true);setError('');
  fetch('/api/reports/overview?days='+days,{credentials:'include'}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Could not load reports');return j;})
   .then(j=>{if(live)setData(j)}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setBusy(false)});
  return ()=>{live=false};},[days]);

 if(error)return <div className="notice notice-error"><AlertCircle size={17}/>{error}</div>;
 if(!data)return <div className="panel loading-panel">Building report…</div>;
 const p=data.period,t=data.totals;
 const rows=[...data.rows].reverse();
 const active=rows.filter(r=>r.leads||r.prospects||r.emailsSent||r.emailsFailed||r.blogPosts||r.instagram||r.seoScore!=null);
 const max=Math.max(1,...data.rows.map(r=>r.emailsSent+r.prospects));

 return <>
  <div className="toolbar" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,marginBottom:12}}>
   <span className="muted small">{dayLabel(data.from)} – {dayLabel(data.to)} · India time{busy?' · updating…':''}</span>
   <select className="select-input" value={days} onChange={e=>setDays(e.target.value)}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>
  </div>

  <div className="metric-grid">
   <Metric label="Website enquiries" value={fmt(p.leads)} detail={`${fmt(t.leads)} all time`} icon={Users}/>
   <Metric label="Cold emails sent" value={fmt(p.emailsSent)} detail={`${fmt(t.replied)} replies · ${t.replyRate}% reply rate (all time)`} icon={Mail}/>
   <Metric label="Businesses found" value={fmt(p.prospects)} detail={`${fmt(t.prospects)} prospects in total`} icon={Activity}/>
   <Metric label="Content published" value={`${fmt(p.blogPosts)} + ${fmt(p.instagram)}`} detail={`Blog articles + Instagram posts (${fmt(t.blogPosts)} / ${fmt(t.instagram)} all time)`} icon={FileText}/>
  </div>

  <div className="two-col">
   <section className="panel">
    <div className="panel-heading"><div><h3>Website health</h3><p className="muted">Latest daily SEO audit of www.lazyx.in</p></div><Gauge/></div>
    {data.seo?<div className="report-details-grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
     <div><small>SEO score</small><b>{data.seo.score}/100{data.seo.previous!=null&&data.seo.previous!==data.seo.score?<span className="muted small"> ({data.seo.score>data.seo.previous?'+':''}{data.seo.score-data.seo.previous})</span>:null}</b></div>
     <div><small>Pages checked</small><b>{fmt(data.seo.pages)}</b></div>
     <div><small>Avg response</small><b>{data.seo.avgResponseMs!=null?data.seo.avgResponseMs+' ms':'—'}</b></div>
     <div><small>Checked</small><b style={{fontSize:13}}>{new Date(data.seo.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</b></div>
    </div>:<div className="table-empty">No SEO audit yet. Run one from SEO audit.</div>}
   </section>
   <section className="panel">
    <div className="panel-heading"><div><h3>Google search</h3><p className="muted">Search Console, same period</p></div><Search/></div>
    {data.search?<><div className="report-details-grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
     <div><small>Clicks</small><b>{fmt(data.search.clicks)}</b></div>
     <div><small>Impressions</small><b>{fmt(data.search.impressions)}</b></div>
     <div><small>CTR</small><b>{data.search.ctr==null?'—':(data.search.ctr*100).toFixed(1)+'%'}</b></div>
     <div><small>Avg position</small><b>{data.search.position==null?'—':Number(data.search.position).toFixed(1)}</b></div>
    </div>{data.search.topQueries.length>0&&<p className="muted small">Top searches: {data.search.topQueries.map((q:any)=>q.query).join(', ')}</p>}</>
    :<div className="table-empty">Search Console data is not available yet.</div>}
   </section>
  </div>

  <section className="panel">
   <div className="panel-heading"><div><h3>Daily activity</h3><p className="muted">Cold emails sent (green) and new businesses found (grey) per day</p></div><Activity/></div>
   <div style={{display:'flex',alignItems:'flex-end',gap:3,height:120,padding:'4px 0'}}>
    {data.rows.map(r=><div key={r.day} title={`${dayLabel(r.day)}: ${r.emailsSent} emails, ${r.prospects} found`} style={{flex:1,display:'flex',flexDirection:'column',justifyContent:'flex-end',height:'100%',minWidth:2}}>
     <div style={{height:`${r.prospects/max*100}%`,background:'var(--lx-border)',borderRadius:'3px 3px 0 0'}}/>
     <div style={{height:`${r.emailsSent/max*100}%`,background:'#04CFA5',borderRadius:r.prospects?0:'3px 3px 0 0'}}/>
    </div>)}
   </div>
   <div style={{display:'flex',justifyContent:'space-between'}} className="muted small"><span>{dayLabel(data.from)}</span><span>{dayLabel(data.to)}</span></div>
  </section>

  <section className="panel">
   <div className="panel-heading"><div><h3>Day by day</h3><p className="muted">Only days with activity are listed</p></div><FileText/></div>
   {active.length?<div className="leads-table-wrap"><table className="leads-table" style={{minWidth:640}}><thead><tr><th>Day</th><th>Enquiries</th><th>Businesses found</th><th>Emails sent</th><th>Emails failed</th><th>Blog</th><th>Instagram</th><th>SEO score</th></tr></thead>
    <tbody>{active.map(r=><tr key={r.day}><td><strong>{new Date(r.day+'T00:00:00+05:30').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Kolkata'})}</strong></td><td>{r.leads||'—'}</td><td>{r.prospects||'—'}</td><td>{r.emailsSent||'—'}</td><td>{r.emailsFailed||'—'}</td><td>{r.blogPosts||'—'}</td><td>{r.instagram||'—'}</td><td>{r.seoScore??'—'}</td></tr>)}</tbody></table></div>
   :<div className="table-empty">No activity in this period yet.</div>}
  </section>

  {data.n8n.items.length>0&&<section className="panel">
   <div className="panel-heading"><div><h3>n8n workflow reports</h3><p className="muted">Reports posted by n8n executions</p></div><Workflow/></div>
   <div className="schedule-list">{data.n8n.items.map((r:any)=><div className="schedule-row" key={r._id}><div><b>{r.workflowName||'n8n report'}</b><small>{new Date(r.reportDate||r.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}{r.summary?' · '+String(r.summary).slice(0,140):''}</small></div>{r.executionUrl?<a className="icon-btn" href={r.executionUrl} target="_blank" rel="noreferrer" aria-label="Open execution"><ExternalLink size={14}/></a>:<span className={'status-pill '+(r.status==='success'?'status-live':'status-pending')}>{r.status||'received'}</span>}</div>)}</div>
  </section>}
  <p className="data-foot">Numbers come straight from the database, Search Console and the blog repo. Nothing is estimated.</p>
 </>;
}

function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}
