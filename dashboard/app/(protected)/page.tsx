'use client';
import {useCallback,useEffect,useState} from 'react';
import Link from 'next/link';
import {serverReady} from '../session';
import {Activity,AlertCircle,ArrowUpRight,CheckCircle2,Clock3,FileSearch,Gauge,RefreshCw,Search,ShieldCheck,Zap} from 'lucide-react';
const API='/api';
const fmt=(v:any)=>v==null?'—':Number(v).toLocaleString('en-IN',{maximumFractionDigits:2});
function greeting(){const h=Number(new Intl.DateTimeFormat('en-IN',{hour:'numeric',hour12:false,timeZone:'Asia/Kolkata'}).format(new Date()));return h<12?'Good morning':h<17?'Good afternoon':'Good evening';}
export default function Home(){
 const [gsc,setGsc]=useState<any>(null);const [audit,setAudit]=useState<any>(null);const [automation,setAutomation]=useState<any>(null);const [loading,setLoading]=useState(true);
 // Each card fills in as soon as its own data arrives; one slow or failed source does not hold up the others.
 const load=useCallback(async(signal?:AbortSignal)=>{
  setLoading(true);
  await serverReady();if(signal?.aborted)return;
  const get=(path:string,set:(v:any)=>void)=>fetch(API+path,{credentials:'include',signal}).then(r=>r.ok?r.json():null).then(v=>{if(!signal?.aborted)set(v)}).catch(()=>{});
  void get('/search-console/summary?days=28',setGsc);
  void get('/automation/status',setAutomation);
  void get('/audits/latest',setAudit).finally(()=>{if(!signal?.aborted)setLoading(false)});
 },[]);
 const [greet,setGreet]=useState('Welcome back');
 useEffect(()=>{const c=new AbortController();void load(c.signal);setGreet(greeting());return()=>c.abort()},[load]);
 const schedules=automation?.schedules||[];
 return <div className="page">
 <section className="hero-card">
  <div>
   <p className="eyebrow">LAZYXTECH COMMAND CENTER</p>
   <h2>{greet}, Tarun 👋</h2>
   <p>Website health, Google search, weekly blog and leads for www.lazyx.in, all in one place.</p>
   <div className="hero-actions">
    <a className="main" href="https://www.lazyx.in" target="_blank" rel="noopener noreferrer">Open website <ArrowUpRight size={14}/></a>
    <Link href="/team">Team</Link>
    <Link href="/blog">Blog posts</Link>
    <Link href="/leads">Leads</Link>
    <button className="icon-btn" onClick={()=>void load()} aria-label="Refresh dashboard" style={{background:'rgba(255,255,255,.06)',borderColor:'rgba(255,255,255,.16)',color:'#fff'}}><RefreshCw size={15}/></button>
   </div>
  </div>
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img src="/overview-visual.svg" alt=""/>
 </section>
 <div className="metric-grid">
 <Metric label="Technical SEO score" value={audit?.score==null?'—':audit.score+'/100'} detail={audit?.completedAt?'Latest recorded audit':'Run your first audit'} icon={Gauge}/>
 <Metric label="Organic clicks" value={gsc?.connected?fmt(gsc.metrics?.clicks):'—'} detail={gsc?.connected?'Google Search Console · 28 days':'Connect Search Console'} icon={Activity}/>
 <Metric label="Impressions" value={gsc?.connected?fmt(gsc.metrics?.impressions):'—'} detail={gsc?.connected?'Google Search Console · 28 days':'Verified data only'} icon={Search}/>
 <Metric label="Worker status" value={automation?.worker?.status==='online'?'Online':'Unknown'} detail={automation?.worker?.lastHeartbeat?'Heartbeat received':'Waiting for worker heartbeat'} icon={Zap}/>
 </div>
 <div className="two-col">
 <section className="panel"><div className="panel-heading"><div><h3>Google Search Console</h3><p className="muted">Organic search performance</p></div><Search/></div>
 {gsc?.connected?<div className="overview-stats"><div><small>Click-through rate</small><b>{(gsc.metrics.ctr*100).toFixed(2)}%</b></div><div><small>Average position</small><b>{Number(gsc.metrics.position).toFixed(1)}</b></div></div>:!gsc?<div className="table-empty">{loading?'Loading Google data…':'Google data could not be loaded. Press refresh to try again.'}</div>:<div className="empty"><AlertCircle/><strong>Search Console is not connected</strong><span>Open Settings to configure the Google service account and verified property.</span></div>}
 </section>
 <section className="panel"><div className="panel-heading"><div><h3>Monitoring health</h3><p className="muted">Background worker and scheduled jobs</p></div><ShieldCheck/></div>
 <div className="health"><div><ShieldCheck/><span>Worker heartbeat</span><b>{automation?.worker?.status==='online'?'Online':'Unknown'}</b></div>{schedules.slice(0,3).map((job:any)=><div key={job.key}><Clock3/><span>{job.label||job.key}</span><b>{job.lastStatus||'Waiting'}</b></div>)}</div>
 </section>
 </div>
 <section className="panel overview-audit"><div className="panel-heading"><div><h3>Latest technical audit</h3><p className="muted">Deterministic checks, not generated placeholder scores</p></div><FileSearch/></div>
 {audit?<div className="overview-stats"><div><small>SEO score</small><b>{audit.score}/100</b></div><div><small>Issues detected</small><b>{audit.issues?.length||0}</b></div><div><small>Last completed</small><b>{new Date(audit.completedAt||audit.createdAt).toLocaleString()}</b></div></div>:<div className="table-empty">{loading?'Loading monitoring data…':'No audit has been recorded yet. Open Technical Audit and run your first crawl.'}</div>}
 </section>
 </div>;
}
function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>}
