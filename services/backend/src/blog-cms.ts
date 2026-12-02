import {env} from './config.js';

/**
 * Blog posts live as Markdown in the GitHub repo (content/blog). The dashboard edits them
 * through the GitHub contents API; each save is a commit, and Vercel redeploys the site.
 * Needs GITHUB_TOKEN on Render (fine-grained token, this repo only, Contents: read and write).
 */
const DIR='content/blog';
const api=(path:string)=>`https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`;

export const cmsConfigured=()=>Boolean(env.GITHUB_TOKEN);

async function gh(path:string,init:RequestInit={}){
 if(!env.GITHUB_TOKEN)throw new Error('Add GITHUB_TOKEN on Render to edit blog posts from the dashboard.');
 const r=await fetch(api(path),{...init,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+env.GITHUB_TOKEN,'X-GitHub-Api-Version':'2022-11-28','User-Agent':'lazyxtech-dashboard',...(init.headers||{})},signal:AbortSignal.timeout(20000)});
 const j:any=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error('GitHub: '+(j.message||r.status));
 return j;
}

export function parse(raw:string){
 const m=raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
 const data:Record<string,string>={};const order:string[]=[];
 if(!m)return {data,order,body:raw};
 for(const line of m[1].split(/\r?\n/)){
  const i=line.indexOf(':');if(i<1)continue;
  const k=line.slice(0,i).trim();let v=line.slice(i+1).trim();
  if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1).replace(/\\"/g,'"');
  data[k]=v;order.push(k);
 }
 return {data,order,body:m[2].replace(/^\n+/,'')};
}

function serialize(data:Record<string,string>,order:string[],body:string){
 const keys=[...new Set([...order,...Object.keys(data)])].filter(k=>data[k]!==undefined&&data[k]!=='');
 const q=(v:string)=>'"'+String(v).replace(/\r?\n/g,' ').replace(/"/g,'\\"')+'"';
 return '---\n'+keys.map(k=>`${k}: ${q(data[k])}`).join('\n')+'\n---\n\n'+body.trim()+'\n';
}

const b64=(s:string)=>Buffer.from(s,'utf8').toString('base64');
const fromB64=(s:string)=>Buffer.from(s,'base64').toString('utf8');
const safeFile=(f:string)=>{if(!/^[a-z0-9-]+\.md$/.test(f))throw new Error('Invalid post file name.');return f;};

export async function listPosts(){
 const files:any[]=await gh(DIR);
 const md=files.filter(f=>f.type==='file'&&f.name.endsWith('.md'));
 const posts=await Promise.all(md.map(async f=>{
  const j=await gh(`${DIR}/${f.name}`);const {data,body}=parse(fromB64(j.content));
  return {file:f.name,slug:data.slug||f.name.replace(/\.md$/,''),title:data.title,description:data.description,date:data.date,image:data.image,keywords:data.keywords||'',published:data.published!=='false',words:body.split(/\s+/).length};
 }));
 return posts.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}

export async function getPost(file:string){
 const j=await gh(`${DIR}/${safeFile(file)}`);
 const {data,body}=parse(fromB64(j.content));
 return {file,sha:j.sha,title:data.title||'',description:data.description||'',keywords:data.keywords||'',date:data.date||'',image:data.image||'',published:data.published!=='false',body};
}

export async function savePost(file:string,input:{sha?:string,title?:string,description?:string,keywords?:string,published?:boolean,body?:string}){
 safeFile(file);
 const cur=await gh(`${DIR}/${file}`);
 if(input.sha&&input.sha!==cur.sha)throw new Error('This post changed since you opened it (maybe the weekly job). Reload and try again.');
 const {data,order,body}=parse(fromB64(cur.content));
 if(typeof input.title==='string'&&input.title.trim())data.title=input.title.trim().slice(0,120);
 if(typeof input.description==='string')data.description=input.description.trim().slice(0,300);
 if(typeof input.keywords==='string')data.keywords=input.keywords.trim().slice(0,400);
 if(typeof input.published==='boolean'){if(input.published)delete data.published;else data.published='false';}
 const nextBody=typeof input.body==='string'&&input.body.trim()?input.body.slice(0,100000):body;
 const content=serialize(data,order.filter(k=>k in data),nextBody);
 const what=typeof input.published==='boolean'&&input.body===undefined?(input.published?'publish':'unpublish'):'edit';
 const r=await gh(`${DIR}/${file}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:`blog: ${what} "${data.title}" (dashboard)`,content:b64(content),sha:cur.sha,branch:'main'})});
 return {ok:true,sha:r.content?.sha,commit:r.commit?.html_url};
}
