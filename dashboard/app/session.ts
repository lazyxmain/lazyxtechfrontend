/** Remembers that this browser has signed in before, so the dashboard can open at once while the
 * session is checked in the background. It is only a hint: the API still checks every request. */
const KEY='lx-signed-in';
export function hasSignedIn(){try{return localStorage.getItem(KEY)==='1';}catch{return false;}}

/** Pages wait for this before loading data. While the server wakes up only the session check is in
 * flight, so a pile of waiting requests cannot hold up the menu. */
let markReady=()=>{};
const ready=new Promise<void>(done=>{markReady=done;});
export function serverReady(){return ready;}

/** Called with true once the server has confirmed the session. */
export function rememberSignIn(yes:boolean){if(yes)markReady();try{if(yes)localStorage.setItem(KEY,'1');else localStorage.removeItem(KEY);}catch{}}
