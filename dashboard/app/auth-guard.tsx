'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {hasSignedIn,rememberSignIn} from './session';

/** Render's free server sleeps when idle and needs up to a minute to wake. */
const SLOW_AFTER=4000,GIVE_UP_AFTER=90_000,RETRY_EVERY=5000;

export default function AuthGuard({children}:{children:React.ReactNode}){
 const router=useRouter();
 const [open,setOpen]=useState(false);
 const [server,setServer]=useState<'ok'|'waking'|'down'>('ok');
 const run=useRef(0);

 const verify=useCallback(async()=>{
  const id=++run.current;const current=()=>run.current===id;
  const started=Date.now();
  setServer('ok');
  const slow=setTimeout(()=>{if(current())setServer('waking');},SLOW_AFTER);
  try{
   while(current()&&Date.now()-started<GIVE_UP_AFTER){
    try{
     const r=await fetch('/api/me',{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(75_000)});
     if(!current())return;
     if(r.ok){rememberSignIn(true);setOpen(true);setServer('ok');return;}
     if(r.status===401||r.status===403){rememberSignIn(false);router.replace('/login?reason=session-expired');return;}
    }catch{}
    if(!current())return;
    setServer('waking');
    await new Promise(done=>setTimeout(done,RETRY_EVERY));
   }
   if(current())setServer('down');
  }finally{clearTimeout(slow);}
 },[router]);

 useEffect(()=>{
  // Signed in here before: show the dashboard now and check the session in the background.
  if(hasSignedIn())setOpen(true);
  void verify();
  return()=>{run.current++;};
 },[verify]);

 const text=server==='down'
  ?'The server is not answering. Your sign-in is safe.'
  :'The server is waking up. This can take up to a minute, and the numbers load by themselves.';
 const again=server==='down'&&<button className="secondary" onClick={()=>void verify()}>Try again</button>;
 if(!open)return <div className="loading-screen" role="status"><div style={{display:'grid',gap:12,justifyItems:'center',padding:20,textAlign:'center'}}>{server==='ok'?'Checking your sign-in…':text}{again}</div></div>;
 return <>{server!=='ok'&&<div className="server-banner" role="status">{text}{again}</div>}{children}</>;
}
