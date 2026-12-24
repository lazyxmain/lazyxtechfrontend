'use client';
import {useEffect,useState} from 'react';
import OutreachPipeline from './outreach-pipeline-view';
import {Mail,Send,Users,MessageSquareReply,Upload,AlertCircle,CheckCircle2,Search,FileText,Eye,Save,ChevronDown,ChevronRight,MapPin,Phone,Globe,Building2} from 'lucide-react';

type Summary={health?:{attempts:number,bounced:number,rate:number,bouncedToday:number,cap:number,level:string,stoppedToday:boolean};replies?:any[];maxLimit?:number;configured?:boolean;dailyLimit?:number;today?:number;totalSent?:number;totalFailed?:number;replied?:number;readyToEmail?:number;replyRate?:number;days?:{day:string;sent:number}[];recent?:any[]};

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
 const limit=data.dailyLimit??20;const h=data.health;const today=data.today||0;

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
  {!data.configured&&<div className="notice notice-error"><AlertCircle size={17}/>Sending is off. Set up the free Gmail sender (backend/gmail-sender.gs) and add GMAIL_WEBHOOK_URL and GMAIL_WEBHOOK_SECRET in Render env.</div>}
  {msg&&<div className={'notice '+(msg.ok?'notice-success':'notice-error')}>{msg.ok?<CheckCircle2 size={17}/>:<AlertCircle size={17}/>}{msg.text}</div>}
  <div className="metric-grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(165px,1fr))'}}>
   <Metric label="Sent today" value={`${today} / ${limit}`} detail={h?.stoppedToday?'Stopped for today: 3 bounces':limit<(data.maxLimit||0)?`Lowered from ${data.maxLimit} until bounces drop`:'Mon-Sat, 9 AM to 7 PM IST'} icon={Send}/>
   <Metric label="Total sent" value={String(data.totalSent||0)} detail={`${data.totalFailed||0} failed`} icon={Mail}/>
   {h&&<Metric label="Bounce rate" value={h.rate+'%'} detail={`${h.bounced} of ${h.attempts} in 10 days. Goal: under 2%`} icon={AlertCircle}/>}
   <Metric label="Replies" value={String(data.replied||0)} detail={`${data.replyRate||0}% reply rate`} icon={MessageSquareReply}/>
   <Metric label="Ready to email" value={String(data.readyToEmail||0)} detail="Checked again on their website before sending" icon={Users}/>
  </div>

  <Replies items={data.replies||[]}/>

  <OutreachPipeline/>

  <section className="panel" style={{marginTop:16}}>
   <div className="panel-heading"><div><h3>Emails sent, last 14 days</h3><p className="muted">Each prospect gets one email and up to two follow-ups (after 3 and 5 more days). Replies, unsubscribes and bounces are picked up from Gmail automatically.</p></div><Send/></div>
   <div style={{display:'flex',alignItems:'flex-end',gap:6,height:140,padding:'8px 0'}}>
    {days.map(d=><div key={d.day} title={`${d.day}: ${d.sent}`} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:6,height:'100%',justifyContent:'flex-end'}}>
     <small style={{fontSize:10,color:'var(--lx-muted)'}}>{d.sent||''}</small>
     <div style={{width:'100%',maxWidth:26,height:`${Math.max(3,d.sent/max*100)}%`,borderRadius:6,background:d.sent?'#04CFA5':'var(--lx-border)'}}/>
     <small style={{fontSize:9,color:'var(--lx-muted)'}}>{d.day.slice(8)}</small>
    </div>)}
   </div>
  </section>

  <section className="panel" style={{marginTop:16,display:'grid',gap:10}}>
   <div className="panel-heading"><div><h3>Automatic lead finder</h3><p className="muted">Every morning before sending, new businesses are pulled from OpenStreetMap, one city a day (Bhopal, Indore, Pune, Jaipur and more): salons, restaurants, hotels, clinics, schools, shops, offices and gyms. Their website is checked for HTTPS, mobile, speed, SEO and WhatsApp, and a public email is picked from the site. The problems found go into the email.</p></div><Search/></div>
   <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
    <select className="select-input" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All types (only ones with website or email)</option>{['salons','restaurants','hotels','healthcare','education','shops','services','fitness'].map(c=><option key={c} value={c}>{c}</option>)}</select>
    <button className="primary" onClick={findLeads} disabled={busy}><Search size={15}/>Find leads now</button>
   </div>
  </section>

  <TestEmail configured={!!data.configured}/>

  <TemplateEditor/>

  <div style={{display:'grid',gap:16,marginTop:16}}>
   <section className="panel" style={{display:'grid',gap:10}}>
    <div className="panel-heading"><div><h3>Add prospects</h3><p className="muted">One per line: business, email, city, industry, website, contact name. Paste from Google Sheets works too.</p></div><Upload/></div>
    <textarea className="text-input" style={{height:130,padding:10,resize:'vertical'}} value={csv} onChange={e=>setCsv(e.target.value)} placeholder={'Sharma Sweets, info@sharmasweets.in, Bhopal, restaurant, sharmasweets.in, Rahul'}/>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
     <button className="primary" onClick={importRows} disabled={busy||!csv.trim()}><Upload size={15}/>Import {parseRows(csv).length||''}</button>
     <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={sendTest} disabled={busy||!data.configured}><Send size={15}/> Send 1 to next prospect</button>
    </div>
    <small className="muted">Only add public business emails. Anyone who replies &quot;no&quot; should be marked opted out in Leads.</small>
   </section>
  </div>

  <EmailLog/>
 </>;
}

/** Everyone who answered, newest first, with the list of fixes the email promised. */
function Replies({items}:{items:any[]}){
 const [copied,setCopied]=useState('');
 const kind:Record<string,string>={reply:'Replied',no:'Said no',auto:'Auto reply'};
 return <section className="panel" style={{marginTop:16,display:'grid',gap:10}}>
  <div className="panel-heading"><div><h3>Replies</h3><p className="muted">Read from Gmail before every run. If someone says yes, copy the list of fixes and send it to them.</p></div><MessageSquareReply/></div>
  {!items.length?<div className="table-empty">No replies yet.</div>:items.map((x:any)=><div key={x._id} style={{border:'1px solid var(--lx-border)',borderRadius:12,padding:'12px 14px',display:'grid',gap:6}}>
   <div style={{display:'flex',gap:8,justifyContent:'space-between',flexWrap:'wrap'}}><b>{x.businessName}</b><span className={'status-pill '+(x.lastReply?.kind==='reply'?'status-live':'status-pending')}>{kind[x.lastReply?.kind]||'Replied'}</span></div>
   <small className="muted">{[x.industry,x.city,x.lastReply?.from,x.lastReply?.at&&new Date(x.lastReply.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})].filter(Boolean).join(' · ')}</small>
   <span style={{fontSize:13,overflowWrap:'anywhere'}}>{x.lastReply?.snippet}</span>
   {x.lastReply?.kind==='reply'&&<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
    <a className="icon-btn" style={{width:'auto',padding:'0 12px'}} href={'mailto:'+(x.lastReply?.from||x.publicEmail)}><Mail size={15}/> Reply</a>
    {x.opportunities?.length>0&&<button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>{navigator.clipboard.writeText(`What we found on ${x.website||'your website'}:\n`+x.opportunities.map((o:string,i:number)=>`${i+1}. ${o}`).join('\n'));setCopied(x._id);}}><FileText size={15}/> {copied===x._id?'Copied':'Copy list of fixes'}</button>}
   </div>}
  </div>)}
 </section>;
}

/** Every email we sent: who it went to, their business details, and the full email. */
function EmailLog(){
 const [page,setPage]=useState(1);const [status,setStatus]=useState('');const [q,setQ]=useState('');const [query,setQuery]=useState('');
 const [data,setData]=useState<{total:number,size:number,items:any[]}|null>(null);const [open,setOpen]=useState<string|null>(null);const [err,setErr]=useState('');
 useEffect(()=>{const u=new URLSearchParams({page:String(page)});if(status)u.set('status',status);if(query)u.set('q',query);
  fetch('/api/outreach/log?'+u,{credentials:'include'}).then(r=>r.json()).then(j=>{if(j.items){setData(j);setErr('');}else setErr(j.error||'Could not load the log');}).catch(e=>setErr(String(e)));},[page,status,query]);
 const pages=data?Math.max(1,Math.ceil(data.total/data.size)):1;
 const when=(d:string)=>d?new Date(d).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
 const row={display:'flex',gap:8,alignItems:'flex-start',fontSize:13} as const;
 return <section className="panel" style={{marginTop:16,display:'grid',gap:12}}>
  <div className="panel-heading"><div><h3>Email log</h3><p className="muted">Every email sent: the business, where it is, how to reach them, what we found on their website, and the exact email that went out. Click a row for details.</p></div><Mail/></div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
   <input className="text-input" style={{flex:'1 1 220px'}} placeholder="Search business, email or subject" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){setPage(1);setQuery(q.trim());}}}/>
   <select className="select-input" value={status} onChange={e=>{setPage(1);setStatus(e.target.value);}}><option value="">All</option><option value="sent">Sent</option><option value="failed">Failed</option></select>
   <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>{setPage(1);setQuery(q.trim());}}><Search size={15}/> Search</button>
  </div>
  {err&&<div className="notice notice-error" style={{margin:0}}><AlertCircle size={17}/>{err}</div>}
  {data&&!data.items.length&&<div className="table-empty">No emails yet.</div>}
  {data&&data.items.length>0&&<div style={{display:'grid',gap:8}}>
   {data.items.map((it:any)=>{const b=it.business||{};const isOpen=open===String(it.id);return <div key={it.id} style={{border:'1px solid var(--lx-border)',borderRadius:12,overflow:'hidden'}}>
    <button onClick={()=>setOpen(isOpen?null:String(it.id))} style={{all:'unset',cursor:'pointer',display:'grid',gridTemplateColumns:'18px 1fr auto',gap:10,alignItems:'center',padding:'12px 14px',width:'100%',boxSizing:'border-box'}}>
     {isOpen?<ChevronDown size={16}/>:<ChevronRight size={16}/>}
     <div style={{minWidth:0}}>
      <b style={{display:'block'}}>{b.name||it.email}</b>
      <small className="muted" style={{display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{[b.industry,b.city,it.email,when(it.sentAt)].filter(Boolean).join(' · ')}</small>
      <small style={{display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{it.subject}</small>
     </div>
     <span className={'status-pill '+(it.status==='sent'?'status-live':'status-pending')}>{it.status==='sent'?(it.followUp?'follow-up':'sent'):'failed'}</span>
    </button>
    {isOpen&&<div style={{borderTop:'1px solid var(--lx-border)',padding:14,gap:14,marginTop:0}} className="two-col">
     <div style={{display:'grid',gap:8,alignContent:'start'}}>
      <div style={row}><Building2 size={15}/><span><b>{b.name}</b>{b.contact?` · ${b.contact}`:''}<br/><span className="muted">{b.industry||'business'}{b.score!=null?` · need score ${b.score}`:''}</span></span></div>
      <div style={row}><MapPin size={15}/><span>{[b.address,b.city,b.state].filter(Boolean).join(', ')||'Address not listed'}{b.mapUrl&&<> · <a href={b.mapUrl} target="_blank" rel="noreferrer">map</a></>}</span></div>
      <div style={row}><Mail size={15}/><a href={'mailto:'+it.email}>{it.email}</a></div>
      <div style={row}><Phone size={15}/>{b.phone?<a href={'tel:'+String(b.phone).replace(/[^+\d]/g,'')}>{b.phone}</a>:<span className="muted">No phone listed</span>}</div>
      <div style={row}><Globe size={15}/>{b.website?<a href={b.website} target="_blank" rel="noreferrer">{String(b.website).replace(/^https?:\/\//,'')}</a>:<span className="muted">No website</span>}</div>
      {b.problems?.length>0&&<div><small className="field-label">What we found</small><ul style={{margin:'4px 0 0',paddingLeft:18,fontSize:13,lineHeight:1.5}}>{b.problems.map((p:string)=><li key={p}>{p}</li>)}</ul></div>}
      <small className="muted">Status: {b.status||'-'} · email {b.emailStatus||'-'}{b.nextFollowUpAt?` · follow-up on ${when(b.nextFollowUpAt)}`:''}</small>
      {it.error&&<div className="notice notice-error" style={{margin:0}}><AlertCircle size={17}/>{it.error}</div>}
     </div>
     <div style={{border:'1px solid var(--lx-border)',borderRadius:10,padding:14,display:'grid',gap:6,alignContent:'start'}}>
      <small className="muted">From: LazyXTech · To: {it.email} · {when(it.sentAt)}</small>
      <b>{it.subject}</b>
      <pre style={{whiteSpace:'pre-wrap',fontFamily:'inherit',fontSize:13,margin:0,lineHeight:1.55}}>{it.body||'(email text not saved for this entry)'}</pre>
     </div>
    </div>}
   </div>;})}
  </div>}
  {data&&data.total>data.size&&<div style={{display:'flex',gap:8,alignItems:'center',justifyContent:'flex-end'}}>
   <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button>
   <small className="muted">Page {page} of {pages} · {data.total} emails</small>
   <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button>
  </div>}
 </section>;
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
   <select className="select-input" value={t.mode} onChange={e=>set('mode',e.target.value)}><option value="ai">Automatic: picked by each business&apos;s need and type, polished by Gemini (recommended)</option><option value="fixed">Exactly my template below, placeholders filled</option></select>
  </div>
  <div className="two-col" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
   <div style={{display:'grid',gap:8}}>
    <label className="field-label">First email subject</label><input className="text-input" value={t.subject} onChange={e=>set('subject',e.target.value)}/>
    <label className="field-label">First email</label><textarea className="text-input" style={area} value={t.body} onChange={e=>set('body',e.target.value)}/>
   </div>
   <div style={{display:'grid',gap:8}}>
    <label className="field-label">Follow-up subject (after 3 days)</label><input className="text-input" value={t.followUpSubject} onChange={e=>set('followUpSubject',e.target.value)}/>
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

const CATS:[string,string][]=[['salon','Salon / beauty / spa'],['restaurant','Restaurant / cafe'],['hotel','Hotel / guest house'],['healthcare','Clinic / doctor / hospital'],['education','School / coaching / college'],['retail','Shop / showroom'],['services','Office / services'],['fitness','Gym / fitness'],['other','Other']];
function TestEmail({configured}:{configured:boolean}){
 const [f,setF]=useState({to:'',name:'',businessName:'',category:'restaurant',website:''});
 const [busy,setBusy]=useState(false);const [res,setRes]=useState<any>(null);const [askName,setAskName]=useState(false);
 const set=(k:string,v:string)=>{setF({...f,[k]:v});if(k==='name')setAskName(false);};
 const run=async(send:boolean)=>{
  if(!f.name.trim()){setAskName(true);return;}
  setBusy(true);setRes(null);
  try{const r=await fetch('/api/outreach/test',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,send})});const j=await r.json();if(j.needName)setAskName(true);setRes(j);}
  catch(e:any){setRes({error:e.message})}finally{setBusy(false)}};
 return <section className="panel" style={{marginTop:16,display:'grid',gap:10}}>
  <div className="panel-heading"><div><h3>Send a test email</h3><p className="muted">Choose the business type. The email is written automatically for that type, and if you add their website it is checked and the real problems go in the email.</p></div><Send/></div>
  <div className="two-col" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
   <div style={{display:'grid',gap:6}}><label className="field-label">Send to (email)</label><input className="text-input" type="email" value={f.to} onChange={e=>set('to',e.target.value)} placeholder="you@example.com"/></div>
   <div style={{display:'grid',gap:6}}><label className="field-label">Business type</label><select className="select-input" value={f.category} onChange={e=>set('category',e.target.value)}>{CATS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
   <div style={{display:'grid',gap:6}}><label className="field-label">Business name</label><input className="text-input" value={f.businessName} onChange={e=>set('businessName',e.target.value)} placeholder="Sharma Sweets"/></div>
   <div style={{display:'grid',gap:6}}><label className="field-label">Person&apos;s name</label><input className="text-input" value={f.name} onChange={e=>set('name',e.target.value)} placeholder="Rahul, or Dr. Sharma" style={askName?{borderColor:'#e5484d'}:undefined}/>{askName&&<small style={{color:'#e5484d'}}>Who are you emailing? Write their name, or &quot;team&quot; if you don&apos;t know it.</small>}</div>
   <div style={{display:'grid',gap:6,gridColumn:'1 / -1'}}><label className="field-label">Their website (optional)</label><input className="text-input" value={f.website} onChange={e=>set('website',e.target.value)} placeholder="sharmasweets.in"/></div>
  </div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
   <button className="icon-btn" style={{width:'auto',padding:'0 12px'}} onClick={()=>run(false)} disabled={busy}><Eye size={15}/> Preview</button>
   <button className="primary" onClick={()=>run(true)} disabled={busy||!configured||!f.to}><Send size={15}/>{busy?'Working…':'Send test email'}</button>
  </div>
  {res&&<div style={{border:'1px solid var(--lx-border)',borderRadius:12,padding:16,display:'grid',gap:6}}>
   {res.error&&<div className="notice notice-error" style={{margin:0}}><AlertCircle size={17}/>{res.error}</div>}
   {res.sent&&<div className="notice notice-success" style={{margin:0}}><CheckCircle2 size={17}/>Sent to {res.to}. Gmail accepted it ({res.response}). Check the inbox, and the Spam folder for the first test.</div>}
   {res.problems?.length?<small className="muted">Website problems found: {res.problems.join('; ')}</small>:null}
   {res.subject&&<><b>{res.subject}</b><pre style={{whiteSpace:'pre-wrap',fontFamily:'inherit',fontSize:13,margin:0,lineHeight:1.55}}>{res.body}</pre></>}
  </div>}
 </section>;
}
