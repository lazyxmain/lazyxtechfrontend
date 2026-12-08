import {env} from './config.js';

const promptFor=(topic:string,keywords:string[]=[])=>
 'Write an original, accurate, genuinely useful SEO article for LazyXTech, a Bhopal-based web/software development agency. The company offers Next.js, React, Node.js, WordPress, Shopify, custom web applications, REST APIs, e-commerce development and SEO services. Topic: '+topic+'. '+
 'Target Indian businesses and decision-makers, especially Bhopal and Madhya Pradesh where relevant. Use the supplied search terms naturally as semantic/topic signals, not as a keyword list. Never keyword-stuff, repeat exact phrases unnaturally, invent statistics, invent citations, or claim rankings are guaranteed. '+
 'Return Markdown with exactly one H1 title, a strong introduction, useful H2/H3 sections, practical examples, a clear service-oriented CTA for LazyXTech, an FAQ with 3 to 5 questions, and a conclusion. Include internal-link suggestions as plain paths such as /services/web-development and /contact where relevant. Target keywords: '+keywords.slice(0,20).join(', ');

export async function generateArticle(topic:string,keywords:string[]=[]){
 if(env.GROQ_API_KEY){
  const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Authorization':'Bearer '+env.GROQ_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:env.GROQ_MODEL,messages:[{role:'system',content:'You are an expert SEO content strategist and technical writer for a web/software development agency. Prioritize search intent, topical authority, helpfulness and natural language.'},{role:'user',content:promptFor(topic,keywords)}],temperature:0.65,max_completion_tokens:6000}),signal:AbortSignal.timeout(180000)});
  const result:any=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error?.message||'Groq request failed. Check GROQ_API_KEY, model access and free-tier limits.');
  const raw=result.choices?.[0]?.message?.content;
  const content=(typeof raw==='string'?raw:Array.isArray(raw)?raw.map((part:any)=>part.text||'').join('\n'):'').trim();
  if(!content)throw new Error('Groq returned an empty article.');
  return {content,provider:'Groq',model:env.GROQ_MODEL};
 }
 const base=env.OLLAMA_BASE_URL.endsWith('/')?env.OLLAMA_BASE_URL.slice(0,-1):env.OLLAMA_BASE_URL;
 const response=await fetch(base+'/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:env.OLLAMA_MODEL,stream:false,prompt:promptFor(topic,keywords)}),signal:AbortSignal.timeout(180000)});
 const result:any=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||'AI is unavailable. Add GROQ_API_KEY in Render, or configure a reachable Ollama server.');
 const content=String(result.response||'').trim();
 if(!content)throw new Error('Ollama returned an empty article.');
 return {content,provider:'Ollama',model:env.OLLAMA_MODEL};
}

/**
 * Google refuses Gemini calls from Render's region ("User location is not supported").
 * Once that happens we send the same request through our Google Apps Script web app
 * (services/backend/gmail-sender.gs, the one that already sends mail), which runs on
 * Google's own servers. The key is passed per request and never stored there.
 */
let viaAppsScript=false;
async function callGemini(model:string,payload:any,timeoutMs:number):Promise<{r:{ok:boolean,status:number},j:any}>{
 const url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent';
 const proxy=()=>Boolean(env.GMAIL_WEBHOOK_URL&&env.GMAIL_WEBHOOK_SECRET);
 if(!viaAppsScript){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},body:JSON.stringify(payload),signal:AbortSignal.timeout(timeoutMs)});
  const j:any=await r.json().catch(()=>({}));
  if(!(/location is not supported/i.test(String(j?.error?.message||''))&&proxy()))return {r,j};
  viaAppsScript=true;
 }
 const r=await fetch(env.GMAIL_WEBHOOK_URL,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain'},body:JSON.stringify({secret:env.GMAIL_WEBHOOK_SECRET,action:'gemini',model,key:env.GEMINI_API_KEY,payload}),signal:AbortSignal.timeout(timeoutMs)});
 const raw=await r.text();let w:any={};try{w=JSON.parse(raw);}catch{return {r:{ok:false,status:502},j:{error:{message:'Apps Script did not return JSON: '+raw.slice(0,120)}}};}
 if(w.error&&!w.status)return {r:{ok:false,status:502},j:{error:{message:'Apps Script: '+w.error+(/bad recipient/.test(w.error)?' (update the Apps Script to the new version with Gemini support)':'')}}};
 return {r:{ok:w.status>=200&&w.status<300,status:w.status},j:w.body||{}};
}

/**
 * Gemini call with model fallback: Google retires model names for new keys, so if the
 * configured one is refused we try the current free models before giving up.
 */
export async function geminiGenerate(prompt:string,opts:{json?:boolean,temperature?:number,maxOutputTokens?:number,timeoutMs?:number}={}){
 if(!env.GEMINI_API_KEY)throw new Error('GEMINI_API_KEY is not set on Render.');
 const models=[...new Set([env.GEMINI_MODEL,'gemini-3.5-flash-lite','gemini-3.5-flash','gemini-3-flash'].filter(Boolean))];
 let lastError='';const errors:string[]=[];
 for(const model of models){
  const payload={contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:opts.temperature??0.7,maxOutputTokens:opts.maxOutputTokens??8192,...(opts.json?{responseMimeType:'application/json'}:{})}};
  const {r,j}=await callGemini(model,payload,opts.timeoutMs??180000);
  if(r.ok){const text=(j.candidates?.[0]?.content?.parts||[]).map((x:any)=>x.text||'').join('');if(text)return {text,model};lastError=model+': empty response ('+(j.candidates?.[0]?.finishReason||'no text')+')';errors.push(lastError);continue;}
  lastError=model+': '+(j.error?.message||r.status);errors.push(lastError);
  // Only fall through for "model not available" style errors; auth/quota errors won't improve.
  // Busy/overloaded (503, "high demand") also tries the next model.
  if(![400,404,500,503].includes(r.status)&&!/not (found|available|supported)|no longer|high demand|overloaded|unavailable|try again later/i.test(lastError))break;
 }
 throw new Error('Gemini: '+(errors.join(' | ')||lastError));
}
