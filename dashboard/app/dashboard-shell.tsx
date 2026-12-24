'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {Camera,Mail,MessageCircle,BarChart3,Search,ShieldCheck,FileText,Settings,Bot,Users,Bell,Gauge,Sun,Moon,LogOut,Menu,X,Activity,Zap,Clock3,Wifi,WifiOff} from 'lucide-react';
import {useState,useEffect} from 'react';
import {rememberSignIn,serverReady} from './session';
const nav=[['Overview','/'],['Team','/team'],['SEO','/seo'],['SEO Audit','/audit'],['Blog','/blog'],['Sales Agent','/sales'],['Cold Email','/cold-email'],['Instagram','/instagram'],['LinkedIn','/linkedin'],['Leads','/leads'],['Reports','/reports'],['Settings','/settings']];
const icons=[BarChart3,Bot,Search,ShieldCheck,FileText,MessageCircle,Mail,Camera,Users,Users,BarChart3,Settings];
export default function DashboardShell({children}:{children:React.ReactNode}){
 const path=usePathname();const router=useRouter();const [dark,setDark]=useState(false);const [open,setOpen]=useState(false);
 const [worker,setWorker]=useState<any>(null);const [ai,setAi]=useState<any>(null);const [signingOut,setSigningOut]=useState(false);
 useEffect(()=>{const d=localStorage.getItem('lx-theme')==='dark';setDark(d);document.documentElement.classList.toggle('dark',d);},[]);
 useEffect(()=>{
  let active=true,busy=false;
  const poll=async()=>{
   // The AI check can take 45 seconds: never start a second round on top of one that is still waiting.
   if(busy||document.hidden)return;busy=true;
   await serverReady();if(!active)return;
   const get=async(path:string,set:(v:any)=>void)=>{
    try{
     const r=await fetch(path,{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(75_000)});
     if(!active)return;
     if(r.status===401||r.status===403){rememberSignIn(false);router.replace('/login?reason=session-expired');return;}
     const j=r.ok?await r.json():null;if(active)set(j);
    }catch{if(active)set(null)}
   };
   await Promise.all([get('/api/automation/status',j=>setWorker(j?.worker||null)),get('/api/ai/status',setAi)]);
   busy=false;
  };
  void poll();const timer=setInterval(poll,60_000);
  return()=>{active=false;clearInterval(timer)};
 },[router]);
 const toggle=()=>{const d=!dark;setDark(d);localStorage.setItem('lx-theme',d?'dark':'light');document.documentElement.classList.toggle('dark',d)};
 const logout=async()=>{if(signingOut)return;setSigningOut(true);try{const r=await fetch('/api/auth/logout',{method:'POST',credentials:'include',cache:'no-store'});if(!r.ok)throw new Error('Sign out failed. Please try again.');rememberSignIn(false);router.replace('/login');}catch(e){window.alert(e instanceof Error?e.message:'Sign out failed');setSigningOut(false)}};
 const workerOnline=worker?.status==='online';
 return <div className="app-shell"><aside className={open?'sidebar mobile-open':'sidebar'}><div className="brand">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo-light.svg" alt="" /><span className="brand-text">LazyX<span>Tech</span></span><button className="mobile-close" onClick={()=>setOpen(false)}><X size={18}/></button></div><nav>{nav.map(([label,url],i)=>{const I=icons[i];return <Link onClick={()=>setOpen(false)} className={path===url?'active':''} href={url} key={url}><I size={17}/>{label}</Link>})}</nav><div className="sidebar-tip"><b>Auto blog is on</b>A new SEO article goes live on www.lazyx.in every morning.</div><div className="side-bottom"><div className="secure"><ShieldCheck size={15}/> Owner access only</div><button onClick={logout} className="logout" disabled={signingOut}><LogOut size={15}/>{signingOut?'Signing out…':'Sign out'}</button></div></aside><main className="content"><header className="topbar"><button className="menu-btn" onClick={()=>setOpen(true)}><Menu/></button><div className="topbar-brand"><div className="eyebrow">LAZYXTECH / PRIVATE</div><h1>SEO Command Center</h1></div><div className="top-status"><span className={workerOnline?'top-status-ok':'top-status-warn'}>{workerOnline?<Activity size={14}/>:<WifiOff size={14}/>} Worker {worker?.status||'unknown'}</span><span className={ai?.available?'top-status-ok':'top-status-warn'}><Bot size={14}/> AI {ai?.available?'ready':'offline'}</span><span className="top-clock"><Clock3 size={14}/><Clock/></span></div><div className="top-actions"><Link href="/settings" className="icon-btn" aria-label="Settings"><Settings size={18}/></Link><button className="icon-btn" onClick={toggle} aria-label="Toggle theme">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div></header>{children}</main></div>
}

/** On its own, so the one-second tick redraws only the time and not the whole dashboard. */
function Clock(){
 const [now,setNow]=useState('');
 useEffect(()=>{const f=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true});const tick=()=>setNow(f.format(new Date()));tick();const t=setInterval(tick,1000);return()=>clearInterval(t)},[]);
 return <>{now||'Loading India time…'}</>;
}
