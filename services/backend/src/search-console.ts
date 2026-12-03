import {google} from 'googleapis';
import {env} from './config.js';
import {Keyword} from './models.js';

export function searchConsoleConfigured(){return Boolean(env.GOOGLE_SERVICE_ACCOUNT_JSON&&env.GSC_PROPERTY_URL);}

function creds(){try{return JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);}catch{throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON must contain valid service-account JSON.');}}
function gscClient(write=false){
 const auth=new google.auth.GoogleAuth({credentials:creds(),scopes:[write?'https://www.googleapis.com/auth/webmasters':'https://www.googleapis.com/auth/webmasters.readonly']});
 return google.searchconsole({version:'v1',auth});
}

/**
 * The property can be a URL-prefix one (https://www.lazyx.in/) or a Domain one (sc-domain:lazyx.in).
 * We ask Google which properties this service account can see and pick the one for our site,
 * so a mismatch in GSC_PROPERTY_URL no longer breaks the dashboard.
 */
let resolved:{url:string,permission:string}|null=null;
export async function resolveProperty(){
 if(resolved)return resolved;
 const r=await gscClient().sites.list({});
 const sites=(r.data.siteEntry||[]).map(x=>({url:String(x.siteUrl||''),permission:String(x.permissionLevel||'')})).filter(x=>x.permission!=='siteUnverifiedUser');
 const host=new URL(env.SITE_URL||'https://www.lazyx.in').hostname.replace(/^www\./,'');
 const pick=sites.find(x=>x.url===env.GSC_PROPERTY_URL)||sites.find(x=>x.url===`sc-domain:${host}`)||sites.find(x=>x.url.includes(host));
 if(!pick)throw Object.assign(new Error('no_property'),{code:'no_property',sites:sites.map(x=>x.url)});
 resolved=pick;return pick;
}

/** Turns a Google API error into the exact thing to click. */
export function diagnoseSearchConsole(e:any){
 let c:any={};try{c=creds();}catch{}
 const project=c.project_id||'',sa=c.client_email||'';
 const msg=String(e?.errors?.[0]?.message||e?.response?.data?.error?.message||e?.message||e);
 if(/has not been used|is disabled|SERVICE_DISABLED|accessNotConfigured/i.test(msg))
  return {code:'api_disabled',message:`The Search Console API is switched off in Google Cloud project "${project}". Open ${'https://console.cloud.google.com/apis/library/searchconsole.googleapis.com?project='+encodeURIComponent(project)}, click Enable, wait 2 minutes and refresh.`,fixUrl:'https://console.cloud.google.com/apis/library/searchconsole.googleapis.com?project='+encodeURIComponent(project),serviceAccount:sa};
 if(e?.code==='no_property'||/sufficient permission|not a verified|User does not have/i.test(msg))
  return {code:'no_access',message:`Google has not given our service account access to lazyx.in yet. In Search Console open Settings, Users and permissions, Add user, paste ${sa||'the service account email'} and choose Owner (Owner also lets us submit the sitemap automatically).`,fixUrl:'https://search.google.com/search-console/users',serviceAccount:sa};
 if(/invalid_grant|invalid JWT|private key|account not found|deleted/i.test(msg))
  return {code:'bad_key',message:'The service-account key in GOOGLE_SERVICE_ACCOUNT_JSON on Render is invalid or was deleted. Create a new JSON key for the service account and paste it into Render.',fixUrl:'https://console.cloud.google.com/iam-admin/serviceaccounts?project='+encodeURIComponent(project),serviceAccount:sa};
 return {code:'other',message:'Google Search Console said: '+msg.slice(0,300),fixUrl:'',serviceAccount:sa};
}

/** Submits the sitemap (needs Owner or Full access); quietly does nothing if not allowed. */
export async function submitSitemap(){
 const prop=await resolveProperty();
 const sitemap=`${(env.SITE_URL||'https://www.lazyx.in').replace(/\/$/,'')}/sitemap.xml`;
 await gscClient(true).sitemaps.submit({siteUrl:prop.url,feedpath:sitemap});
 return {property:prop.url,sitemap};
}
export async function getSearchConsoleSummary(days:number){
 if(!searchConsoleConfigured())return {connected:false,property:env.GSC_PROPERTY_URL,metrics:{clicks:null,impressions:null,ctr:null,position:null},queries:[],pages:[],message:'Google Search Console service account is not configured.'};
 const client=gscClient();
 const siteUrl=(await resolveProperty()).url;
 const end=new Date();end.setDate(end.getDate()-2);
 const start=new Date(end);start.setDate(start.getDate()-Math.max(1,Math.min(days,90))+1);
 const fmt=(d:Date)=>d.toISOString().slice(0,10);
 const dateRange={startDate:fmt(start),endDate:fmt(end)};
 const [totals,queries,pages]=await Promise.all([
  client.searchanalytics.query({siteUrl,requestBody:{...dateRange,rowLimit:1}}),
  client.searchanalytics.query({siteUrl,requestBody:{...dateRange,dimensions:['query'],rowLimit:50}}),
  client.searchanalytics.query({siteUrl,requestBody:{...dateRange,dimensions:['page'],rowLimit:10}})
 ]);
 const row=totals.data.rows?.[0];
 const badBrandTerms=['lazyx','lazy x','lazy apparel','lazy brand','lazy cloth','lazy clothing','lazytech'];
 const techTerms=['software','web development','website','app development','mobile app','custom software','web application','saas','react','next.js','node.js','wordpress','shopify','ecommerce','e-commerce','api development','ui ux','frontend','backend','full stack','digital transformation','seo','search engine optimization','it company','information technology'];
 const isRelevant=(query:string)=>{const q=query.toLowerCase().trim();if(!q||badBrandTerms.some(term=>q.includes(term)))return false;return techTerms.some(term=>q.includes(term));};
 const queryRows=(queries.data.rows||[]).map(x=>({query:x.keys?.[0]||'',clicks:x.clicks??0,impressions:x.impressions??0,ctr:x.ctr??0,position:x.position??null})).filter(x=>isRelevant(x.query));
 const opportunities=queryRows.filter(x=>x.position!=null&&x.position>=4&&x.position<=20&&x.impressions>=5).sort((a,b)=>b.impressions-a.impressions).slice(0,10);
 const keywordTargets=await Keyword.find({active:true}).sort({createdAt:-1}).limit(100).select('keyword source intent').lean();
 const keywordTargetsFiltered=keywordTargets.filter((x:any)=>isRelevant(String(x.keyword||''))).slice(0,25);
 const keywordUniverseCount=await Keyword.countDocuments({active:true,keyword:{$not:/lazyx|lazy\\s*x|lazy apparel|lazy brand|lazy cloth|lazy clothing|lazytech/i}});
 return {connected:true,property:siteUrl,range:dateRange,metrics:{clicks:row?.clicks??0,impressions:row?.impressions??0,ctr:row?.ctr??0,position:row?.position??null},opportunities,keywordTargets:keywordTargetsFiltered,keywordUniverseCount,queries:queryRows.sort((a,b)=>b.clicks-a.clicks).slice(0,10),pages:(pages.data.rows||[]).map(x=>({page:x.keys?.[0]||'',clicks:x.clicks??0,impressions:x.impressions??0,ctr:x.ctr??0,position:x.position??null}))};
}
