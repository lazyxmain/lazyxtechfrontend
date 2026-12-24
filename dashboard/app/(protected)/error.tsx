'use client';
import {useEffect} from 'react';
import {AlertCircle} from 'lucide-react';

/** One page failing must not block the rest: the menu stays usable and the error stays inside the page. */
export default function PageError({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 useEffect(()=>{console.error('[LazyXTech page error]',error)},[error]);
 return <div className="page"><section className="panel integration-empty" role="alert">
  <div className="empty-icon"><AlertCircle size={24}/></div>
  <h3>This page could not be shown</h3>
  <p className="muted">The other pages still work, so you can keep using the menu.</p>
  <button className="primary" onClick={reset}>Try again</button>
 </section></div>;
}
