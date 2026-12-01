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
  for(let attempt=0;attempt<1;attempt++){
   try{
    const response=await fetch('/api/me',{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(4000)});
    if(response.status===401){await logoutAndRedirect();return;}
    if(response.ok){setReady(true);return;}
   }catch{}
   if(attempt<0)await new Promise(resolve=>setTimeout(resolve,800));
  }
  // Do not leave the user stuck on the loading screen when the backend is unavailable.
  router.replace('/login');
 },[logoutAndRedirect]);

 useEffect(()=>{void verify()},[verify]);

 if(!ready)return <div className="loading-screen">Checking secure session…</div>;
 return <>{children}</>;
}