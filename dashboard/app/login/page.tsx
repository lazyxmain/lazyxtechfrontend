'use client';
import {useEffect,useState,FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {rememberSignIn} from '../session';
import {ShieldCheck,LockKeyhole,Mail,Eye,EyeOff,ArrowRight,Sparkles} from 'lucide-react';

const API='/api';
export default function Login(){
 const router=useRouter();
 const [loading,setLoading]=useState(false);
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [showPassword,setShowPassword]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{let active=true;fetch(API+'/me',{credentials:'include',cache:'no-store'}).then(r=>{if(active&&r.ok){rememberSignIn(true);router.replace('/')}}).catch(()=>{});return()=>{active=false}},[router]);
 const submit=async(e:FormEvent)=>{e.preventDefault();setLoading(true);setError('');try{const r=await fetch(API+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({email,password})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Login failed');const session=await fetch(API+'/me',{credentials:'include',cache:'no-store'});if(!session.ok)throw new Error(session.status===401?'Login was accepted but the session cookie was not received. Please retry; if this repeats, the server cookie configuration needs attention.':'Login succeeded, but the session check is temporarily unavailable. Please retry.');rememberSignIn(true);router.replace('/')}catch(e:any){setError(e.message||'Unable to sign in')}finally{setLoading(false)}}
 return <main className="login-wrap login-split">
  <aside className="login-visual" aria-hidden="true">
   <div className="login-visual-brand">LazyX<span>Tech</span></div>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src="/login-visual.svg" alt="" className="login-visual-img"/>
   <div className="login-visual-copy"><h2>Your agency, on autopilot.</h2><p>SEO, weekly blog, leads and reports for www.lazyx.in in one place.</p>
    <ul><li>Weekly AI blog with images</li><li>Google Search Console insights</li><li>Daily lead and outreach reports</li></ul></div>
  </aside>
  <div className="login-side">
  <div className="login-glow login-glow-one"/><div className="login-glow login-glow-two"/>
  <section className="login-card">
   <div className="login-brand-row"><div className="login-brand-mark">LX</div><div className="login-brand-name">LazyX<span>Tech</span><small>COMMAND CENTER</small></div><div className="login-secure-tag"><ShieldCheck size={13}/> SECURE</div></div>
   <div className="login-welcome"><div className="login-icon"><LockKeyhole size={21}/></div><div className="login-kicker"><Sparkles size={12}/> PRIVATE WORKSPACE</div><h1>Welcome back.</h1><p className="muted">Sign in to manage your LazyXTech operations.</p></div>
   <form onSubmit={submit} className="login-form">
    <label className="login-label" htmlFor="login-email">Email address</label>
    <div className="login-input-wrap"><Mail size={17}/><input id="login-email" type="email" autoComplete="username" placeholder="Owner email" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
    <div className="login-password-label"><label className="login-label" htmlFor="login-password">Password</label></div>
    <div className="login-input-wrap"><LockKeyhole size={17}/><input id="login-password" type={showPassword?'text':'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="password-visibility" type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'} title={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>
    <button className="login-submit" type="submit" disabled={loading}>{loading?'Signing in…':<>Sign in <ArrowRight size={16}/></>}</button>
   </form>
   {error&&<div className="error" role="alert">{error}</div>}
   <div className="login-bottom"><div className="login-note"><ShieldCheck size={13}/> Owner-only access · Authorized account</div><div className="login-footer">LAZYXTECH <span>•</span> PRIVATE & SECURE</div></div>
  </section>
  <div className="login-copyright">© {new Date().getFullYear()} LazyXTech. All rights reserved.</div>
  </div>
 </main>
}
