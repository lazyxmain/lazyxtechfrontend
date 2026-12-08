'use client';

import {useEffect} from 'react';

export default function GlobalError({error,reset}:{error:Error & {digest?:string};reset:()=>void}){
 useEffect(()=>{console.error('[LazyXTech fatal dashboard error]',error)},[error]);
 const goToLogin=()=>{
  try{
   for(const storage of [window.localStorage,window.sessionStorage]){
    const keys:string[]=[];
    for(let i=0;i<storage.length;i++){
     const key=storage.key(i);
     if(key && /(token|auth|session|jwt)/i.test(key)) keys.push(key);
    }
    keys.forEach(key=>storage.removeItem(key));
   }
  }catch{}
  window.location.assign('/login?reason=client-error');
 };
 return <html lang="en"><body style={{margin:0,fontFamily:'system-ui,sans-serif',background:'#0b1020',color:'#fff'}}>
  <main role="alertdialog" aria-modal="true" style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,boxSizing:'border-box'}}>
   <section style={{width:'min(100%,480px)',padding:28,borderRadius:18,background:'#fff',color:'#111827',boxShadow:'0 24px 80px rgba(0,0,0,.32)'}}>
    <h1 style={{marginTop:0}}>LazyXTech dashboard error</h1>
    <p style={{lineHeight:1.6}}>An unexpected application error stopped this page. Retry the application or clear the saved authentication session and sign in again.</p>
    {error.digest&&<p style={{fontSize:12,color:'#6b7280'}}>Error reference: {error.digest}</p>}
    <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
     <button onClick={reset} style={{padding:'10px 16px',border:0,borderRadius:9,background:'#111827',color:'#fff',cursor:'pointer'}}>Try again</button>
     <button onClick={goToLogin} style={{padding:'10px 16px',border:'1px solid #d1d5db',borderRadius:9,background:'#fff',color:'#111827',cursor:'pointer'}}>Clear session &amp; log in</button>
    </div>
   </section>
  </main>
 </body></html>;
}
