'use client';
import {useState} from 'react';
import Link from 'next/link';
import {AlertCircle,ArrowRight,Camera,Code2,ExternalLink,Mail,Search,Users} from 'lucide-react';

type Metric={label:string;value:string|number|null;detail?:string};
type Run={label:string;status:string;conclusion:string|null;at:string;url:string};
type Agent={key:string;name:string;role:string;schedule:string;link:string;status:'working'|'attention'|'done'|'waiting';today:Metric[];week:Metric[];issues:string[];lastRun:Run|null};
type Event={at:string;agent:string;text:string;url?:string;ok?:boolean};
type Team={generatedAt?:string;agents?:Agent[];events?:Event[];unavailable?:string[]};

const ICONS:Record<string,any>={sales:Mail,bda:Users,marketing:Camera,seo:Search,tech:Code2};
const STATUS:Record<Agent['status'],[string,string]>={
 working:['Working now','status-live'],done:['Worked today','status-live'],waiting:['Waiting for next run','status-pending'],attention:['Needs attention','status-error']};
const show=(v:Metric['value'])=>v==null?'—':typeof v==='number'?v.toLocaleString('en-IN'):v;
const clock=(d:string)=>new Date(d).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
const dayClock=(d:string)=>new Date(d).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const runText=(r:Run)=>r.status!=='completed'?'running now':r.conclusion==='success'?'finished':r.conclusion==='failure'||r.conclusion==='timed_out'?'failed':r.conclusion||'finished';

export default function TeamView({data}:{data:Team}){
 const [who,setWho]=useState('');
 const agents=data.agents||[];
 const events=(data.events||[]).filter(e=>!who||e.agent===who);
 const nameOf=(key:string)=>agents.find(a=>a.key===key)?.name||key;
 if(!agents.length)return <div className="panel"><div className="table-empty">Team data has not loaded yet. Press refresh in a moment.</div></div>;
 return <>
  {!!data.unavailable?.length&&<div className="notice notice-error"><AlertCircle size={17}/>Could not read right now: {data.unavailable.join(', ')}. Those numbers show as —.</div>}
  <div className="team-grid">{agents.map(a=>{const Icon=ICONS[a.key]||Users;const [label,cls]=STATUS[a.status]||STATUS.waiting;return <section className="panel team-card" key={a.key}>
   <div className="team-head"><span className="team-icon"><Icon size={18}/></span><div><h3>{a.name}</h3><p className="muted">{a.role}</p></div><span className={'status-pill '+cls}>{label}</span></div>
   {a.issues.map(i=><div className="team-issue" key={i}><AlertCircle size={14}/>{i}</div>)}
   <div className="team-body"><Metrics title="Today" items={a.today}/><Metrics title="Last 7 days" items={a.week}/></div>
   <div className="team-foot"><span>{a.lastRun?<>Last run: <a href={a.lastRun.url} target="_blank" rel="noopener noreferrer">{a.lastRun.label}</a> {runText(a.lastRun)}, {dayClock(a.lastRun.at)}</>:'No run in the last 7 days'}<br/>Schedule: {a.schedule}</span><Link href={a.link}>Details <ArrowRight size={13}/></Link></div>
  </section>;})}</div>
  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>What the team did today</h3><p className="muted">Newest first, India time</p></div>
    <select className="select-input" aria-label="Show work from" value={who} onChange={e=>setWho(e.target.value)}><option value="">Everyone</option>{agents.map(a=><option key={a.key} value={a.key}>{a.name}</option>)}</select></div>
   {events.length?<ul className="team-feed">{events.map((e,i)=><li key={e.at+i}><time>{clock(e.at)}</time><b>{nameOf(e.agent)}</b><span className={e.ok===false?'team-bad':undefined}>{e.text}{e.url&&<> <a href={e.url} target="_blank" rel="noopener noreferrer" aria-label="Open"><ExternalLink size={12}/></a></>}</span></li>)}</ul>
    :<div className="table-empty">{who?`Nothing from ${nameOf(who)} yet today.`:'Nothing yet today. Work shows here as it happens.'}</div>}
  </section>
 </>;
}

function Metrics({title,items}:{title:string;items:Metric[]}){
 return <div className="team-metrics"><small className="field-label">{title}</small><dl>{items.map(m=><div key={m.label}><dt>{m.label}{m.detail&&<small>{m.detail}</small>}</dt><dd>{show(m.value)}</dd></div>)}</dl></div>;
}
