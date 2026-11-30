'use client';
import {useCallback,useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';

export default function AuthGuard({children}:{children:React.ReactNode}){
 const router=useRouter();
 const [ready,setReady]=useState(false);

 const logoutAndRedirect=useCallback(async()=>{
  try{await fetch('/api/auth/logout',{method:'POST',credentials:'include',cache:'no-store'})}catch{}
  router.replace('/login');
 },[router]);

 const verify=useCallback(async()=>{
  for(let attempt=0;attempt<3;attempt++){
   try{
    const response=await fetch('/api/me',{credentials:'include',cache:'no-store'});
    if(response.status===401){await logoutAndRedirect();return;}
    if(response.ok){setReady(true);return;}
   }catch{}
   if(attempt<2)await new Promise(resolve=>setTimeout(resolve,1000*(attempt+1)));
  }
  // Transient backend/proxy failures are retried silently instead of showing a false session error.
  setTimeout(()=>{void verify()},5000);
 },[logoutAndRedirect]);

 useEffect(()=>{void verify()},[verify]);

 if(!ready)return <div className="loading-screen">Checking secure session…</div>;
 return <>{children}</>;
}