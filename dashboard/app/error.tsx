'use client';

import {useEffect} from 'react';
import {useRouter} from 'next/navigation';

export default function DashboardError({error,reset}:{error:Error & {digest?:string};reset:()=>void}){
 const router=useRouter();
 useEffect(()=>{console.error('[LazyXTech dashboard error]',error)},[error]);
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
  router.replace('/login?reason=client-error');
 };
 return <div role="alertdialog" aria-modal="true" aria-labelledby="dashboard-error-title" style={{position:'fixed',inset:0,zIndex:10000,display:'grid',placeItems:'center',padding:24,background:'rgba(8,12,20,.76)'}}>
  <section style={{width:'min(100%,480px)',padding:28,borderRadius:18,background:'var(--panel,#fff)',color:'var(--foreground,#111)',boxShadow:'0 24px 80px rgba(0,0,0,.32)'}}>
   <div aria-hidden="true" style={{width:42,height:42,borderRadius:12,display:'grid',placeItems:'center',background:'#fee2e2',color:'#b91c1c',fontSize:22}}>!</div>
   <h2 id="dashboard-error-title" style={{margin:'16px 0 8px'}}>Something went wrong</h2>
   <p style={{margin:'0 0 18px',lineHeight:1.6}}>The dashboard encountered an unexpected error. You can retry this page or return to sign in. Your saved website data has not been deleted.</p>
   {error.digest&&<p style={{fontSize:12,opacity:.65,margin:'0 0 18px'}}>Error reference: {error.digest}</p>}
   <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
    <button className="primary" onClick={reset}>Try again</button>
    <button className="secondary" onClick={goToLogin}>Clear session &amp; log in</button>
   </div>
  </section>
 </div>;
}
