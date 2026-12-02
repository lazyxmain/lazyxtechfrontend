'use client';
import {useEffect,useState} from 'react';
import {Mail,Send,Users,MessageSquareReply,Upload,AlertCircle,CheckCircle2,Search,FileText,Eye,Save} from 'lucide-react';

type Summary={configured?:boolean;dailyLimit?:number;today?:number;totalSent?:number;totalFailed?:number;replied?:number;readyToEmail?:number;replyRate?:number;days?:{day:string;sent:number}[];recent?:any[]};

async function post(path:string,body:any,method='POST'){
 const r=await fetch('/api'+path,{method,credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j;
}

/** "Business, email, city, industry, website, contact name" per line. A header row is skipped. */
function parseRows(text:string){
 return text.split(/\r?\n/).map(l=>l.split(/\t|,/).map(x=>x.trim())).filter(c=>c[0]&&!/^business/i.test(c[0]))
  .map(([businessName,email,city,industry,website,contactName])=>({businessName,email,city,industry,website,contactName}));
}

export default function ColdEmailView({data,onRefresh}:{data:Summary,onRefresh:()=>void}){
 const [csv,setCsv]=useState('');const [busy,setBusy]=useState(false);const [msg,setMsg]=useState<{ok:boolean,text:string}|null>(null);
 const days=data.days||[];const max=Math.max(1,...days.map(d=>d.sent));
 const limit=data.dailyLimit||20;const today=data.today||0;

 const importRows=async()=>{const rows=parseRows(csv);if(!rows.length)return;setBusy(true);setMsg(null);
  try{const r=await post('/prospects/import',{rows});setMsg({ok:true,text:`${r.added} added, ${r.updated} updated, ${r.skipped} skipped.`});setCsv('');onRefresh();}
  catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy(false)}};
 const [cat,setCat]=useState('');
 const findLeads=async()=>{setBusy(true);setMsg({ok:true,text:'Searching OpenStreetMap and checking websites. This takes 1-2 minutes…'});
  try{const r=await post('/outreach/find-leads',{category:cat||undefined,max:20});setMsg({ok:true,text:`${r.category}: ${r.found} businesses on the map, ${r.new} new added, ${r.checked} websites checked, ${r.withEmail} with an email, ${r.noWebsite} have no website. ${r.needHelp} need help and will be emailed, ${r.goodSite} already have a good site and are skipped.`});onRefresh();}
  catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy(false)}};
 const sendTest=async()=>{setBusy(true);setMsg(null);
  try{const r=await post('/outreach/run',{limit:1});setMsg({ok:true,text:r.sent?'1 email sent.':r.skipped||'No prospect with an email is ready.'});onRefresh();}
  catch(e:any){setMsg({ok:false,text:e.message})}finally{setBusy(false)}};

 return <>
  {!data.configured&&<div className="notice notice-error"><AlertCircle size={17}/>Sending is off. Add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM in Render env, then redeploy.</div>}
  {msg&&<div className={'notice '+(msg.ok?'notice-success':'notice-error')}>{msg.ok?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}{msg.text}</div>}
  <div className="metric-grid">
   <Metric label="Sent today" value={`${today} / ${limit}`} detail="Mon-Sat, 10:30 AM IST" icon={Send}/>
   <Metric label="Total sent" value={String(data.totalSent||0)} detail={`${data.totalFailed||0} failed`} icon={Mail}/>
   <Metric label="Replies" value={String(data.replied||0)} detail={`${data.replyRate||0}% reply rate`} icon={MessageSquareReply}/>
   <Metric label="Ready to email" value={String(data.readyToEmail||0)} detail="Prospects with an email, not contacted" icon={Users}/>
  </div>

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Emails sent, last 14 days</h3><p className="muted">Each prospect gets one email and one follow-up after 4 days. Mark replies in Leads, Prospects.</p></div><Send/></div>
   <div style={{display:'flex',alignItems:'flex-end',gap:6,height:140,padding:'8px 0'}}>
    {days.map(d=><div key={d.day} title={`${d.day}: ${d.sent}`} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:6,height:'100%',justifyContent:'flex-end'}}>
     <small style={{fontSize:10,color:'var(--lx-muted)'}}>{d.sent||''}</small>
     <div style={{width:'100%',maxWidth:26,height:`${Math.max(3,d.sent/max*100)}%`,borderRadius:6,background:d.sent?'#04CFA5':'var(--lx-border)'}}/>
     <small style={{fontSize:9,color:'var(--lx-muted)'}}>{d.day.slice(8)}</small>
    </div>)}
   </div>
  </section>

  <section className="panel" style={{marginTop:16,display:'grid',gap:10}}>
   <div className="panel-heading"><div><h3>Automatic lead finder</h3><p className="muted">Every morning before sending, new Bhopal businesses are pulled from OpenStreetMap (restaurants, hotels, clinics, schools, shops, offices, gyms). Their website is checked for HTTPS, mobile, speed, SEO and WhatsApp, and a public email is picked from the site. The problems found go into the email.</p></div><Search/></div>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
    <select className="select-input" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All types (only ones with website or email)</option>{['restaurants','hotels','healthcare','education','shops','services','fitness'].map(c=><option key={c} value={c}>{c}</option>)}</select>
    <button className="primary" onClick={findLeads} disabled={busy}><Search size={15}/>Find leads now</button>
   </div>
  </section>

  <TemplateEditor/>

  <div className="two-col" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginTop:16}}>
   <section className="panel" style={{display:'grid',gap:10}}>
    <div className="panel-heading"><div><h3>Add prospects</h3><p className="muted">One per line: business, email, city, industry, website, contact name. Paste from Google Sheets works too.</p></div><Upload/></div>
    <textarea className="text-input" style={{height:130,padding:10,resize:'vertical'}} value={csv} onChange={e=>setCsv(e.target.value)} placeholder={'Sharma Sweets, info@sharmasweets.in, Bhopal, restaurant, sharmasweets.in, Rahul'}/>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
     <button className="primary" onClick={importRows} disabled={busy||!csv.trim()}><Upload size={15}/>Import {parseRows(csv).length||''}</button>
     <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={sendTest} disabled={busy||!data.configured}><Send size={15}/> Send 1 now</button>
    </div>
    <small className="muted">Only add public business emails. Anyone who replies &quot;no&quot; should be marked opted out in Leads.</small>
   </section>
   <section className="panel">
    <div className="panel-heading"><div><h3>Recent emails</h3><p className="muted">Latest 30 sends</p></div><Mail/></div>
    {(data.recent||[]).length?<div className="schedule-list">{(data.recent||[]).map((r:any)=><div className="schedule-row" key={r._id}><div><b>{r.businessName}</b><small>{r.subject} · {r.email} · {new Date(r.createdAt).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div><span className={'status-pill '+(r.status==='sent'?'status-live':'status-pending')}>{r.status==='sent'?(r.step?'follow-up':'sent'):'failed'}</span></div>)}</div>:<div className="table-empty">No emails sent yet.</div>}
   </section>
  </div>
 </>;
}

function Metric({label,value,detail,icon:Icon}:{label:string,value:string,detail:string,icon:any}){
 return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}

type Tpl={mode:'ai'|'fixed',subject:string,body:string,followUpSubject:string,followUpBody:string};
function TemplateEditor(){
 const [t,setT]=useState<Tpl|null>(null);const [vars,setVars]=useState<string[]>([]);
 const [preview,setPreview]=useState<any>(null);const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('');
 useEffect(()=>{fetch('/api/outreach/template',{credentials:'include'}).then(r=>r.json()).then(j=>{if(j.template){setT(j.template);setVars(j.placeholders||[]);}}).catch(()=>{});},[]);
 if(!t)return null;
 const set=(k:keyof Tpl,v:string)=>setT({...t,[k]:v} as Tpl);
 const save=async()=>{setBusy(true);setMsg('');try{await post('/outreach/template',t,'PUT');setMsg('Template saved.');}catch(e:any){setMsg(e.message)}finally{setBusy(false)}};
 const doPreview=async()=>{setBusy(true);setMsg('');try{setPreview(await post('/outreach/preview',{template:t}));}catch(e:any){setMsg(e.message)}finally{setBusy(false)}};
 const area={height:170,padding:10,resize:'vertical' as const,lineHeight:1.5};
 return <section className="panel" style={{marginTop:16,display:'grid',gap:10}}>
  <div className="panel-heading"><div><h3>Email template</h3><p className="muted">Placeholders: {vars.map(v=>'{{'+v+'}}').join(' ')}. The signature and the &quot;reply no to stop&quot; line are added automatically.</p></div><FileText/></div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
   <label className="field-label">Who writes the first email?</label>
   <select className="select-input" value={t.mode} onChange={e=>set('mode',e.target.value)}><option value="ai">Gemini, using my template as the style guide (more personal)</option><option value="fixed">Exactly my template, placeholders filled</option></select>
  </div>
  <div className="two-col" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
   <div style={{display:'grid',gap:8}}>
    <label className="field-label">First email subject</label><input className="text-input" value={t.subject} onChange={e=>set('subject',e.target.value)}/>
    <label className="field-label">First email</label><textarea className="text-input" style={area} value={t.body} onChange={e=>set('body',e.target.value)}/>
   </div>
   <div style={{display:'grid',gap:8}}>
    <label className="field-label">Follow-up subject (after 4 days)</label><input className="text-input" value={t.followUpSubject} onChange={e=>set('followUpSubject',e.target.value)}/>
    <label className="field-label">Follow-up email</label><textarea className="text-input" style={area} value={t.followUpBody} onChange={e=>set('followUpBody',e.target.value)}/>
   </div>
  </div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
   <button className="primary" onClick={save} disabled={busy}><Save size={15}/>Save template</button>
   <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={doPreview} disabled={busy}><Eye size={15}/> Preview next email</button>
   {msg&&<small className="muted">{msg}</small>}
  </div>
  {preview&&<div style={{border:'1px solid var(--lx-border)',borderRadius:12,padding:16,display:'grid',gap:6}}>
   <small className="muted">To: {preview.businessName} · {preview.to}</small>
   {preview.problems?.length?<small className="muted">Problems found: {preview.problems.join('; ')}</small>:null}
   <b>{preview.subject}</b>
   <pre style={{whiteSpace:'pre-wrap',fontFamily:'inherit',fontSize:13,margin:0,lineHeight:1.55}}>{preview.body}</pre>
  </div>}
 </section>;
}
