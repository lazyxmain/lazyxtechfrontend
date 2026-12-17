'use client';

import {useCallback,useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';

type GuardState='checking'|'ready'|'unavailable';

function clearLegacyAuthStorage(){
  try {
    for (const storage of [window.localStorage,window.sessionStorage]) {
      const keys:string[]=[];
      for(let i=0;i<storage.length;i++){
        const key=storage.key(i);
        if(key && /(token|auth|session|jwt)/i.test(key)) keys.push(key);
      }
      keys.forEach(key=>storage.removeItem(key));
    }
  } catch {
    // Storage can be unavailable in privacy-restricted browser contexts.
  }
}

export default function AuthGuard({children}:{children:React.ReactNode}){
 const router=useRouter();
 const [state,setState]=useState<GuardState>('checking');
 const [message,setMessage]=useState('Checking your secure session…');

 const expireSession=useCallback(async()=>{
  clearLegacyAuthStorage();
  try {
    await fetch('/api/auth/logout',{method:'POST',credentials:'include',cache:'no-store'});
  } catch {
    // The login route remains the safe destination even if logout cannot reach the API.
  }
  router.replace('/login?reason=session-expired');
 },[router]);

 const verify=useCallback(async()=>{
  setState('checking');
  setMessage('Checking your secure session…');
  try {
    const response=await fetch('/api/me',{credentials:'include',cache:'no-store'});
    if(response.status===401 || response.status===403){
      await expireSession();
      return;
    }
    if(response.ok){
      setState('ready');
      return;
    }
    setMessage(response.status>=500
      ? 'The dashboard server is temporarily unavailable. Your session has not been cleared.'
      : 'We could not verify your session. Please try again.');
    setState('unavailable');
  } catch {
    setMessage('Could not reach the dashboard server. Check your connection and try again.');
    setState('unavailable');
  }
 },[expireSession]);

 useEffect(()=>{void verify()},[verify]);

 if(state==='checking') return <div className="loading-screen" role="status">Checking secure session…</div>;
 if(state==='unavailable') return <div role="alertdialog" aria-modal="true" aria-labelledby="session-error-title" style={{position:'fixed',inset:0,zIndex:9999,display:'grid',placeItems:'center',padding:24,background:'rgba(8,12,20,.72)'}}>
  <section style={{width:'min(100%,440px)',padding:28,borderRadius:18,background:'var(--panel,#fff)',color:'var(--foreground,#111)',boxShadow:'0 24px 80px rgba(0,0,0,.3)'}}>
   <h2 id="session-error-title" style={{margin:'0 0 10px'}}>Dashboard connection issue</h2>
   <p style={{margin:'0 0 22px',lineHeight:1.6}}>{message}</p>
   <button className="primary" onClick={()=>void verify()}>Try again</button>
   <button className="secondary" style={{marginLeft:10}} onClick={()=>void expireSession()}>Go to login</button>
  </section>
 </div>;
 return <>{children}</>;
}
