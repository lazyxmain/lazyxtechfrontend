import Fastify from 'fastify'; import cors from '@fastify/cors'; import cookie from '@fastify/cookie'; import jwt from '@fastify/jwt'; import {createHash,scryptSync,timingSafeEqual} from 'node:crypto'; import {env} from './config.js'; import {verifyGithubOidc} from './github-oidc.js'; import {connectDb} from './db.js'; import {User,Lead,Notification,Website,SEOAudit} from './models.js'; import {crawl} from './seo.js'; import {runSeoAudit,fixHistory,roadmap} from './seo-engine.js'; import {getSearchConsoleSummary,searchConsoleConfigured,diagnoseSearchConsole,submitSitemap,resolveProperty} from './search-console.js'; import {Blog,AutomationSchedule,Competitor,Prospect,ActivityLog,AutomationReport,OutreachLog} from './models.js'; import {generateArticle,geminiGenerate} from './ai.js'; import {runOutreach,outreachSummary,outreachLog,reviewDraft,markProspect,getTemplate,saveTemplate,previewEmail,PLACEHOLDERS,testSend} from './outreach.js'; import {findLeads,CATEGORIES} from './leadfinder.js'; import {runSalesAgent,salesList,updateSalesLead} from './sales-agent.js'; import {getSettings as getOutreachSettings,saveSettings as saveOutreachSettings,pipeline,syncInbox,suppress,outreachReport} from './outreach-pipeline.js'; import {listPosts,getPost,savePost,cmsConfigured,nextPostPlan} from './blog-cms.js'; import {reportsOverview} from './reports.js'; import {authUrl as liAuthUrl,handleCallback as liCallback,publishPost as liPublish,linkedinSummary,dailyLeads as liLeads,linkedinConfigured} from './linkedin.js'; import {LinkedInLead} from './models.js'; import {publish as igPublish,createContent as igContent,getPublicFeed as igPublicFeed,instaSummary,refreshToken as igRefresh,igConfigured,checkAccount as igCheck,stockVideos,recentInsights,bestPostTimes} from './instagram.js'; import {tts as elevenTts,elevenConfigured} from './elevenlabs.js';
import {runSeoAgent,seoAgentView,setListing,markGmbPost} from './seo-agent.js';
import {teamOverview} from './team.js';
const app=Fastify({logger:true});
await app.register(cors,{origin:env.CORS_ORIGIN,credentials:true}); await app.register(cookie); await app.register(jwt,{secret:env.JWT_SECRET,sign:{expiresIn:'60d'},cookie:{cookieName:'lx_session',signed:false}});
app.get('/',async()=>({ok:true,service:'LazyXTech API',health:'/health'}));
app.get('/health',async()=>({ok:true,service:'lazyxtech-backend',time:new Date().toISOString()}));
app.decorate('auth',async function(req:any,reply:any){try{await req.jwtVerify()}catch{reply.clearCookie('lx_session',{path:'/',sameSite:env.NODE_ENV==='production'?'none':'lax',secure:env.NODE_ENV==='production',httpOnly:true});return reply.code(401).send({error:'Unauthorized'})}});

app.post('/api/auth/login',async(req:any,reply)=>{const body=req.body as any;const email=String(body.email||'').trim().toLowerCase();const password=String(body.password||'');if(email!==env.ALLOWED_EMAIL.toLowerCase())return reply.code(401).send({error:'Invalid email or password'});if(!env.OWNER_PASSWORD&&!env.OWNER_PASSWORD_HASH)return reply.code(503).send({error:'Password login is not configured'});try{let valid=false;if(env.OWNER_PASSWORD){const expected=createHash('sha256').update(env.OWNER_PASSWORD).digest();const actual=createHash('sha256').update(password).digest();valid=timingSafeEqual(expected,actual);}else{const [saltHex,hashHex]=env.OWNER_PASSWORD_HASH.split(':');if(!saltHex||!hashHex)throw new Error('Invalid password hash format');const expected=Buffer.from(hashHex,'hex');const actual=scryptSync(password,Buffer.from(saltHex,'hex'),expected.length,{N:16384,r:8,p:1});valid=expected.length>0&&expected.length===actual.length&&timingSafeEqual(expected,actual);}if(!valid)return reply.code(401).send({error:'Invalid email or password'});}catch{return reply.code(503).send({error:'Password login configuration is invalid'});}const user=await User.findOneAndUpdate({email:env.ALLOWED_EMAIL},{$set:{verified:true,role:'owner'},$setOnInsert:{email:env.ALLOWED_EMAIL}},{upsert:true,new:true});const token=app.jwt.sign({sub:user.id,email:user.email,role:'owner'});reply.setCookie('lx_session',token,{httpOnly:true,sameSite:env.NODE_ENV==='production'?'none':'lax',secure:env.NODE_ENV==='production',path:'/',maxAge:60*60*24*60});return {ok:true};});
app.post('/api/auth/logout',async(_,reply)=>{reply.header('Cache-Control','no-store');reply.clearCookie('lx_session',{path:'/',sameSite:env.NODE_ENV==='production'?'none':'lax',secure:env.NODE_ENV==='production',httpOnly:true});return {ok:true}});
app.get('/api/me',{preHandler:(app as any).auth},async(req:any)=>({user:req.user}));
app.get('/api/overview',{preHandler:(app as any).auth},async()=>({generatedAt:new Date().toISOString(),source:'backend',note:'Connect Google Search Console to populate verified search metrics.'}));
app.get('/api/pagespeed',{preHandler:(app as any).auth},async(_,reply)=>{if(!env.PAGESPEED_API_KEY)return reply.code(503).send({error:'Add a free Google PageSpeed API key in Render as PAGESPEED_API_KEY to run Lighthouse checks.'});const url=env.SITE_URL;const r=await fetch('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url='+encodeURIComponent(url)+'&key='+encodeURIComponent(env.PAGESPEED_API_KEY)+'&category=performance&category=seo&category=accessibility&category=best-practices');if(!r.ok)return {error:'PageSpeed request failed',status:r.status};const j:any=await r.json();const audits=j.lighthouseResult?.audits||{};return {url,generatedAt:new Date().toISOString(),performance:j.lighthouseResult?.categories?.performance?.score!=null?Math.round(j.lighthouseResult.categories.performance.score*100):null,seo:j.lighthouseResult?.categories?.seo?.score!=null?Math.round(j.lighthouseResult.categories.seo.score*100):null,accessibility:j.lighthouseResult?.categories?.accessibility?.score!=null?Math.round(j.lighthouseResult.categories.accessibility.score*100):null,bestPractices:j.lighthouseResult?.categories?.['best-practices']?.score!=null?Math.round(j.lighthouseResult.categories['best-practices'].score*100):null,coreWebVitals:{lcp:audits['largest-contentful-paint']?.displayValue||null,cls:audits['cumulative-layout-shift']?.displayValue||null,inp:audits['interaction-to-next-paint']?.displayValue||null}}});
app.addHook('onResponse',async(req:any,reply:any)=>{
 if(req.method==='POST'&&String(req.url).startsWith('/api/automation/')&&reply.statusCode<400&&!String(req.url).includes('/reports'))
  await AutomationSchedule.updateOne({key:'worker-heartbeat'},{$set:{lastRunAt:new Date(),lastStatus:'success',lastError:null,label:'GitHub Actions automations (blog, cold email, SEO, Instagram)'}},{upsert:true}).catch(()=>{});
});
app.get('/api/audits/latest',{preHandler:(app as any).auth},async()=>SEOAudit.findOne().sort({createdAt:-1}).lean());
app.post('/api/audits/run',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await runSeoAudit('dashboard');}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.get('/api/seo/overview',{preHandler:(app as any).auth},async()=>{const latest:any=await SEOAudit.findOne().sort({createdAt:-1}).lean();return {latest,fixes:await fixHistory(),roadmap:roadmap(latest)};});
app.get('/api/seo/agent',{preHandler:(app as any).auth},async()=>seoAgentView());
app.post('/api/seo/agent/run',{preHandler:(app as any).auth},async()=>{await runSeoAgent();return seoAgentView();});
app.put('/api/seo/listings/:key',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await setListing(String(req.params.key),req.body);}catch(e:any){return reply.code(400).send({error:String(e?.message||e)});}});
app.put('/api/seo/gmb/:key',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await markGmbPost(String(req.params.key),Boolean(req.body?.posted));}catch(e:any){return reply.code(400).send({error:String(e?.message||e)});}});
app.post('/api/leads',async(req:any,reply)=>{
 const body=req.body as any;
 const name=String(body?.name||'').trim();
 const email=String(body?.email||'').trim().toLowerCase();
 const service=String(body?.project_type||body?.service||'').trim();
 const message=String(body?.description||body?.message||'').trim();
 if(!name||!email||!service||!message)return reply.code(400).send({error:'Please fill in name, email, project type and project description.'});
 const lead=await Lead.create({name,email,phone:String(body?.phone||'').trim()||undefined,company:String(body?.company||'').trim()||undefined,budget:String(body?.budget||'').trim()||undefined,service,message,sourcePage:String(body?.sourcePage||'website-contact').trim(),status:'new'});
 await Notification.create({type:'lead_received',title:'New project enquiry',message:name+' · '+service,metadata:{leadId:lead._id,email,service}});
 return reply.code(201).send({ok:true,id:lead._id});
});

app.get('/api/competitors',{preHandler:(app as any).auth},async()=>({items:await Competitor.find().sort({createdAt:-1}).lean()}));
app.post('/api/competitors',{preHandler:(app as any).auth},async(req:any,reply)=>{
 const raw=String(req.body?.domain||'').trim();let url:URL;
 try{url=new URL(raw.includes('://')?raw:'https://'+raw);if(!['http:','https:'].includes(url.protocol))throw new Error();}catch{return reply.code(400).send({error:'Enter a valid public website domain.'});}
 if(url.hostname==='localhost'||/^127\\./.test(url.hostname)||/^10\\./.test(url.hostname)||/^192\\.168\\./.test(url.hostname)||/^172\\.(1[6-9]|2[0-9]|3[01])\\./.test(url.hostname))return reply.code(400).send({error:'Private network addresses cannot be monitored.'});
 if(await Competitor.countDocuments()>=5)return reply.code(400).send({error:'The free watchlist supports up to five competitors.'});
 const domain=url.hostname.toLowerCase();const existing=await Competitor.findOne({domain});if(existing)return {ok:true,item:existing};
 const item=await Competitor.create({domain,url:url.origin,status:'tracking'});await Notification.create({type:'competitor_added',title:'Competitor added to watchlist',message:domain});return reply.code(201).send({ok:true,item});
});
app.post('/api/competitors/:id/check',{preHandler:(app as any).auth},async(req:any,reply)=>{
 const item=await Competitor.findById(req.params.id);if(!item)return reply.code(404).send({error:'Competitor not found'});
 try{const result=await crawl(String(item.url||''));item.title=result.title;item.description=result.description;item.status=result.status>=200&&result.status<400?'reachable':'issue';item.lastCheckedAt=new Date();item.lastError=undefined;await item.save();return item;}catch(error:any){item.status='error';item.lastCheckedAt=new Date();item.lastError=String(error?.message||error);await item.save();return reply.code(502).send({error:'Competitor check failed.'});}
});

app.get('/api/leads',{preHandler:(app as any).auth},async(req:any)=>{const page=Math.max(1,Number(req.query?.page||1));const limit=Math.min(100,Math.max(1,Number(req.query?.limit||25)));const [items,total]=await Promise.all([Lead.find().sort({createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),Lead.countDocuments()]);return {items,total,page,limit,pages:Math.ceil(total/limit)}});
app.get('/api/notifications',{preHandler:(app as any).auth},async()=>Notification.find().sort({createdAt:-1}).limit(100).lean());

const automationAuth=async(req:any,reply:any)=>{const supplied=String(req.headers['x-automation-key']||'');if(!env.N8N_AUTOMATION_KEY||supplied.length!==env.N8N_AUTOMATION_KEY.length||supplied!==env.N8N_AUTOMATION_KEY)return reply.code(401).send({error:'Invalid automation credentials.'});};
const prospectAuth=async(req:any,reply:any)=>{const supplied=String(req.headers['x-automation-key']||'');const expected=env.N8N_AUTOMATION_KEY;if(expected&&supplied){const a=Buffer.from(supplied),b=Buffer.from(expected);if(a.length===b.length&&timingSafeEqual(a,b)){req.automationAuthenticated=true;return;}}try{await req.jwtVerify();}catch{return reply.code(401).send({error:'Unauthorized'});}};
app.post('/api/automation/reports',{preHandler:automationAuth},async(req:any,reply)=>{const body=req.body||{};const payload=body.report&&typeof body.report==='object'?body.report:body;const summary=String(body.summary||payload.summary||payload.audit_summary||payload.report_summary||'').slice(0,12000);const report=await AutomationReport.create({workflowName:String(body.workflowName||body.workflow_name||'LazyXTech Daily Lead Discovery & Website Audit').slice(0,160),reportDate:body.reportDate||body.report_date||body.date?new Date(body.reportDate||body.report_date||body.date):new Date(),status:String(body.status||body.execution_status||'success').slice(0,40),summary,payload,executionId:String(body.executionId||body.execution_id||'').slice(0,120),executionUrl:String(body.executionUrl||body.execution_url||'').slice(0,1000)});await Notification.create({type:'automation_report',title:'New n8n daily report received',message:report.workflowName,metadata:{reportId:report._id,status:report.status}});return reply.code(201).send({ok:true,id:report._id});});
app.get('/api/reports/overview',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await reportsOverview(Number(req.query?.days||30));}catch(e:any){app.log.error(e);return reply.code(500).send({error:String(e?.message||e)});}});
app.get('/api/team/overview',{preHandler:(app as any).auth},async(_req:any,reply)=>{try{return await teamOverview();}catch(e:any){app.log.error(e);return reply.code(500).send({error:String(e?.message||e)});}});
app.get('/api/automation/reports',{preHandler:(app as any).auth},async(req:any)=>{const limit=Math.min(100,Math.max(1,Number(req.query?.limit||30)));const [items,total]=await Promise.all([AutomationReport.find().sort({reportDate:-1,createdAt:-1}).limit(limit).lean(),AutomationReport.countDocuments()]);return {items,total};});

app.get('/api/search-console/summary',{preHandler:(app as any).auth},async(req:any,reply)=>{
 try{const days=Math.max(1,Math.min(90,Number(req.query?.days||28)));return await getSearchConsoleSummary(days);}
 catch(error:any){app.log.error(error);return {connected:false,property:env.GSC_PROPERTY_URL,metrics:{clicks:null,impressions:null,ctr:null,position:null},queries:[],pages:[],...(()=>{const d=diagnoseSearchConsole(error);return {message:d.message,fixUrl:d.fixUrl,problem:d.code,serviceAccount:d.serviceAccount};})()};}
});
// Daily SEO workflow: checks Google access and submits the sitemap. Returns only a status code, no account details (public repo logs).
app.post('/api/automation/seo-daily',async(req:any,reply)=>{
 try{await verifyGithubOidc(String(req.headers.authorization||'').replace(/^Bearer\s+/i,''),'seo-daily.yml');}catch(e:any){return reply.code(401).send({error:'Unauthorized'});}
 try{const a:any=await runSeoAudit('daily');const agent=await runSeoAgent();const g=a.summary?.google||{};return {agent:{errors:agent.errors.length,gaps:agent.gaps.length,keywordsRanking:agent.ranking,topicAdded:Boolean(agent.topicAdded)},indexed:`${(g.indexing||[]).filter((x:any)=>x.indexed).length}/${(g.indexing||[]).length}`,score:a.score,issues:a.issues?.length||0,pages:a.summary?.totalPages,fixes:a.summary?.fixes?.length||0,gsc:g.connected?'ok':(g.problem||'not_connected'),sitemap:g.sitemap||''};}
 catch(e:any){return reply.code(502).send({error:String(e?.message||e).slice(0,200)});}
});
app.get('/api/automation/status',{preHandler:(app as any).auth},async()=>{
 const records=await AutomationSchedule.find().sort({key:1}).lean();
 const heartbeat:any=records.find((x:any)=>x.key==='worker-heartbeat');
 const recent=Boolean(heartbeat?.lastRunAt&&Date.now()-new Date(heartbeat.lastRunAt).getTime()<26*60*60*1000);const online=recent&&heartbeat?.lastStatus!=='error';
 const schedules=records.filter((x:any)=>x.key!=='worker-heartbeat').map((x:any)=>({key:x.key,label:x.label,cron:x.cron,enabled:x.enabled,lastStartedAt:x.lastStartedAt,lastRunAt:x.lastRunAt,lastStatus:x.lastStatus,lastError:x.lastError}));const currentTask=schedules.find((x:any)=>x.lastStatus==='running')||null;const nextOccurrence=(expression:string)=>{const [minute,hour,dayOfMonth,,dayOfWeek]=expression.split(' ');const now=new Date();const candidate=new Date(now);candidate.setUTCHours(Number(hour),Number(minute),0,0);if(dayOfWeek==='1'){let delta=(8-candidate.getUTCDay())%7;if(delta===0||candidate<=now)delta=delta||7;candidate.setUTCDate(candidate.getUTCDate()+delta);}else if(dayOfMonth==='*'){if(candidate<=now)candidate.setUTCDate(candidate.getUTCDate()+1);}else if(dayOfMonth.startsWith('*/')){const step=Number(dayOfMonth.slice(2));let day=candidate.getUTCDate();let delta=(step-((day-1)%step))%step;candidate.setUTCDate(day+delta);if(candidate<=now)candidate.setUTCDate(candidate.getUTCDate()+step);if(candidate.getUTCMonth()!==now.getUTCMonth()){candidate.setUTCMonth(now.getUTCMonth()+1);candidate.setUTCDate(1);}}return candidate;};const nextTask=schedules.filter((x:any)=>x.enabled!==false).map((x:any)=>({...x,nextRunAt:nextOccurrence(x.cron)})).sort((a:any,b:any)=>a.nextRunAt.getTime()-b.nextRunAt.getTime())[0]||null;return {worker:{status:online?'online':heartbeat?.lastStatus==='error'?'error':'offline',lastHeartbeat:heartbeat?.lastRunAt||null,lastError:heartbeat?.lastError||null},currentTask,nextTask,schedules};
});
let aiCache:{at:number,value:any}|null=null;
app.get('/api/ai/status',{preHandler:(app as any).auth},async()=>{
 if(env.GEMINI_API_KEY){
  if(aiCache&&Date.now()-aiCache.at<15*60_000)return aiCache.value;
  try{const {model}=await geminiGenerate('Reply with the word OK.',{maxOutputTokens:20,timeoutMs:45000});aiCache={at:Date.now(),value:{available:true,provider:'Google Gemini',model,message:'Gemini is answering. Blog, Instagram and email writing are on.'}};}
  catch(e:any){const m=String(e?.message||e);aiCache={at:Date.now(),value:{available:false,provider:'Google Gemini',model:env.GEMINI_MODEL,message:/location is not supported|Apps Script|bad recipient/i.test(m)?'Google blocks Gemini from the Render server. Update the Gmail sender Apps Script to the new version (it relays Gemini), then this turns green.':m.slice(0,240)}};}
  return aiCache.value;
 }
 if(env.GROQ_API_KEY){
  try{
   const r=await fetch('https://api.groq.com/openai/v1/models',{headers:{Authorization:'Bearer '+env.GROQ_API_KEY},signal:AbortSignal.timeout(5000)});
   if(r.ok)return {available:true,provider:'Groq API (free tier)',model:env.GROQ_MODEL,message:'Groq API key is accepted. AI drafts are available within your model rate limits.'};
   const j:any=await r.json().catch(()=>({}));
   return {available:false,provider:'Groq API',model:env.GROQ_MODEL,message:j.error?.message||'Groq API key is configured but the API rejected it. Check the key, model access and free-tier limits.'};
  }catch{return {available:false,provider:'Groq API',model:env.GROQ_MODEL,message:'Groq API could not be reached from the backend.'};}
 }
 try{
  const response=await fetch((env.OLLAMA_BASE_URL.endsWith('/')?env.OLLAMA_BASE_URL.slice(0,-1):env.OLLAMA_BASE_URL)+'/api/tags',{signal:AbortSignal.timeout(2500)});
  if(!response.ok)throw new Error('Ollama unavailable');
  const body:any=await response.json();
  const models=(body.models||[]).map((x:any)=>x.name);
  return {available:true,provider:'Ollama (self-hosted)',model:models.includes(env.OLLAMA_MODEL)?env.OLLAMA_MODEL:(models[0]||env.OLLAMA_MODEL),models,message:'Self-hosted AI provider is reachable.'};
 }catch{return {available:false,provider:'No AI provider connected',model:env.OLLAMA_MODEL,message:'Add GROQ_API_KEY in Render, or connect a reachable Ollama server.'};}
});
app.get('/api/integrations/status',{preHandler:(app as any).auth},async()=>({integrations:[
 {key:'search-console',name:'Google Search Console',description:'Verified clicks, impressions, CTR, average position and queries.',configured:searchConsoleConfigured()},
 {key:'groq',name:'Groq API (free tier)',description:'Hosted AI for SEO blog drafts. Add GROQ_API_KEY in Render.',configured:Boolean(env.GROQ_API_KEY)},
 {key:'ollama',name:'Ollama (self-hosted)',description:'Alternative self-hosted model for AI-assisted drafts.',configured:Boolean(env.OLLAMA_BASE_URL&&env.OLLAMA_MODEL)},
 {key:'pagespeed',name:'Google PageSpeed Insights',description:'Performance and Core Web Vitals API.',configured:Boolean(env.PAGESPEED_API_KEY)},
 {key:'website',name:'Website monitoring target',description:env.SITE_URL,configured:true}
]}));
app.post('/api/ai/blog-draft',{preHandler:(app as any).auth},async(req:any,reply)=>{
 const topic=String(req.body?.topic||'').trim().slice(0,180);if(!topic)return reply.code(400).send({error:'A blog topic is required.'});
 try{const generated=await generateArticle(topic);const content=generated.content;const title=content.split(String.fromCharCode(10)).find((line:string)=>line.startsWith('# '))?.replace(/^# +/,'')||topic;const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)+'-'+Date.now().toString().slice(-6);const draft=await Blog.create({slug,title,excerpt:'AI-assisted draft. Review accuracy and SEO before publishing.',content,status:'draft',seo:{source:generated.provider.toLowerCase(),model:generated.model,topic}});await Notification.create({type:'content_draft',title:'AI blog draft ready for review',message:title,metadata:{blogId:draft._id,slug,provider:generated.provider}});return reply.code(201).send({ok:true,id:draft._id,title:draft.title,slug:draft.slug,status:draft.status,provider:generated.provider});}
 catch(error:any){app.log.error(error);return reply.code(503).send({error:String(error?.message||'AI draft generation is unavailable').slice(0,300)});}
});
app.get('/api/blogs',{preHandler:(app as any).auth},async()=>Blog.find().sort({createdAt:-1}).limit(50).lean());
app.get('/api/public/blogs',async()=>Blog.find({status:{$in:['approved','published']}}).select('slug title excerpt publishedAt createdAt seo').sort({publishedAt:-1,createdAt:-1}).limit(100).lean());
app.get('/api/public/blogs/:slug',async(req:any,reply)=>{const blog=await Blog.findOne({slug:req.params.slug,status:{$in:['approved','published']}}).select('slug title excerpt content publishedAt createdAt seo').lean();if(!blog)return reply.code(404).send({error:'Article not found'});return blog;});

app.post('/api/blogs/:id/approve',{preHandler:(app as any).auth},async(req:any,reply)=>{const blog=await Blog.findById(req.params.id);if(!blog)return reply.code(404).send({error:'Blog draft not found'});if(blog.status==='published')return reply.code(409).send({error:'Published posts cannot be changed to approved'});blog.status='approved';await blog.save();await Notification.create({type:'content_approved',title:'Blog draft approved',message:blog.title,metadata:{blogId:blog._id}});return {ok:true,id:blog._id,status:blog.status};});

const prospectIndustries=['restaurant','salon','cafe','retail_pos','hotel','clinic','real_estate','gym'];
const prospectStatuses=['new','qualified','drafted','contacted','replied','interested','meeting','won','lost','do_not_contact'];
app.get('/api/prospects',{preHandler:(app as any).auth},async(req:any)=>{
 const page=Math.max(1,Number(req.query?.page||1)),limit=Math.min(100,Math.max(1,Number(req.query?.limit||25)));
 const filter:any={};if(req.query?.status)filter.status=req.query.status;if(req.query?.industry)filter.industry=req.query.industry;if(req.query?.city)filter.city=String(req.query.city).slice(0,100);
 if(req.query?.q)filter.$or=['businessName','city','website','publicEmail'].map(k=>({[k]:{$regex:String(req.query.q).slice(0,80),$options:'i'}}));
 const [items,total]=await Promise.all([Prospect.find(filter).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),Prospect.countDocuments(filter)]);
 return {items,total,page,limit,pages:Math.ceil(total/limit)};
});
app.post('/api/prospects',{preHandler:prospectAuth},async(req:any,reply)=>{
 const b=req.body||{},businessName=String(b.businessName||b.company_name||b.company||b.name||'').trim().slice(0,160),industry=String(b.industry||b.category||'other').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,60),city=String(b.city||b.location||'Unknown').trim().slice(0,100);
 if(!businessName)return reply.code(400).send({error:'Business name is required.'});
 let website='';if(b.website){try{const u=new URL(String(b.website).startsWith('http')?String(b.website):'https://'+String(b.website));if(!['http:','https:'].includes(u.protocol)||u.username||u.password||['localhost','127.0.0.1','0.0.0.0'].includes(u.hostname)||u.hostname.endsWith('.local'))throw new Error();website=u.origin;}catch{return reply.code(400).send({error:'Enter a valid public business website.'});}}
 const email=String(b.publicEmail||b.public_email||b.email||'').trim().toLowerCase();if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return reply.code(400).send({error:'Enter a valid public business email.'});
 const score=Number(b.leadScore??b.lead_score??0);if(!Number.isFinite(score)||score<0||score>100)return reply.code(400).send({error:'Lead score must be between 0 and 100.'});
 const sourceType=req.automationAuthenticated?'n8n':String(b.sourceType||'manual');
  const auditStatus = b.auditStatus || b.audit_status || ((b.audit || b.audit_summary) ? 'completed' : 'not_started');
  const audit = b.audit || {
    summary: String(b.audit_summary || '').slice(0, 8000),
    details: b.audit_details || null
  };
  const values:any = {
    businessName,
    industry,
    city,
    state: String(b.state || 'Madhya Pradesh').slice(0, 100),
    website,
    contactName: String(b.contactName || b.contact_name || '').trim().slice(0, 160),
    publicEmail: email,
    publicPhone: String(b.publicPhone || b.public_phone || b.phone || '').trim().slice(0, 80),
    contactSource: String(b.contactSource || '').trim().slice(0, 120),
    sourceUrl: String(b.sourceUrl || b.source_url || '').trim().slice(0, 1000),
    sourceType,
    opportunities: Array.isArray(b.opportunities)
      ? b.opportunities.slice(0, 12).map((x:any) => String(x).slice(0, 180))
      : [],
    recommendedServices: Array.isArray(b.recommendedServices || b.recommended_services)
      ? (b.recommendedServices || b.recommended_services).slice(0, 8).map((x:any) => String(x).slice(0, 120))
      : [],
    notes: String(b.notes || '').slice(0, 2000),
    leadScore: score,
    auditStatus,
    audit
  };
 try{let item:any;if(req.automationAuthenticated){item=await Prospect.findOneAndUpdate({businessName,city},{$set:values}, {upsert:true,new:true,setDefaultsOnInsert:true,runValidators:true});}else{item=await Prospect.create(values);}
 await ActivityLog.create({action:req.automationAuthenticated?'n8n_prospect_received':'prospect_created',entity:'prospect',entityId:item._id,metadata:{industry,city,sourceType:item.sourceType,leadScore:score}});
 return reply.code(req.automationAuthenticated?200:201).send({ok:true,item,id:item._id});
 }catch(e:any){if(e?.code===11000)return reply.code(409).send({error:'This business is already in your prospect CRM.'});throw e;}
});
app.patch('/api/prospects/:id',{preHandler:(app as any).auth},async(req:any,reply)=>{
 const allowed=['status','emailStatus','leadScore','notes','nextFollowUpAt','opportunities','recommendedServices','auditStatus'];
 const patch:any={};for(const key of allowed)if(req.body?.[key]!==undefined)patch[key]=req.body[key];
 if(patch.status&&!prospectStatuses.includes(patch.status))return reply.code(400).send({error:'Invalid prospect status.'});
 if(patch.leadScore!==undefined&&(!Number.isFinite(Number(patch.leadScore))||Number(patch.leadScore)<0||Number(patch.leadScore)>100))return reply.code(400).send({error:'Lead score must be between 0 and 100.'});
 if(patch.emailStatus==='sent')return reply.code(400).send({error:'Email status cannot be marked sent without a verified outbound delivery integration.'});
 const item=await Prospect.findByIdAndUpdate(req.params.id,{$set:patch},{new:true,runValidators:true});if(!item)return reply.code(404).send({error:'Prospect not found.'});
 await ActivityLog.create({action:'prospect_updated',entity:'prospect',entityId:item._id,metadata:{fields:Object.keys(patch)}});
 return {ok:true,item};
});
app.get('/api/prospects/summary',{preHandler:(app as any).auth},async()=>{
 const [total,byStatus,byIndustry,byCity]=await Promise.all([Prospect.countDocuments(),Prospect.aggregate([{$group:{_id:'$status',count:{$sum:1}}}]),Prospect.aggregate([{$group:{_id:'$industry',count:{$sum:1}}}]),Prospect.aggregate([{$group:{_id:'$city',count:{$sum:1}}}])]);
 return {total,byStatus,byIndustry,byCity};
});


// Daily cold email: a GitHub Action (cold-email.yml) wakes Render and triggers the run with an OIDC token.
app.post('/api/automation/cold-email-run',async(req:any,reply)=>{
 const auth=String(req.headers.authorization||'');
 try{await verifyGithubOidc(auth.replace(/^Bearer\s+/i,''),'cold-email.yml');}catch(e:any){return reply.code(401).send({error:'Unauthorized: '+(e?.message||'invalid token')});}
 if(req.body?.report)return outreachReport();
 const limit=Number(req.body?.limit)>0?Math.min(20,Number(req.body.limit)):undefined;
 try{return await runOutreach({dryRun:Boolean(req.body?.dryRun),limit,scheduled:Boolean(req.body?.scheduled)});}catch(e:any){return reply.code(503).send({error:String(e?.message||e)});}
});
// Sales agent: daily list of weak-site businesses with WhatsApp / Instagram drafts (sent by hand).
app.post('/api/automation/sales-agent',async(req:any,reply)=>{
 try{await verifyGithubOidc(String(req.headers.authorization||'').replace(/^Bearer\s+/i,''),'cold-email.yml');}catch{return reply.code(401).send({error:'Unauthorized'});}
 try{return await runSalesAgent();}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}
});
app.get('/api/sales/summary',{preHandler:(app as any).auth},async(req:any)=>salesList(req.query?.view));
app.post('/api/sales/run',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await runSalesAgent({city:req.body?.city});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/sales/leads/:id',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await updateSalesLead(req.params.id,req.body||{});}catch(e:any){return reply.code(400).send({error:String(e?.message||e)});}});
// Cold email controls and pipeline (dashboard).
app.get('/api/outreach/settings',{preHandler:(app as any).auth},async()=>getOutreachSettings());
app.put('/api/outreach/settings',{preHandler:(app as any).auth},async(req:any)=>saveOutreachSettings(req.body||{}));
app.get('/api/outreach/pipeline',{preHandler:(app as any).auth},async(req:any)=>pipeline({stage:req.query?.stage,page:req.query?.page}));
app.post('/api/outreach/drafts/:id/:action',{preHandler:(app as any).auth},async(req:any,reply)=>{const a=req.params.action;if(!['approve','skip','edit'].includes(a))return reply.code(400).send({error:'Unknown action'});try{return await reviewDraft(req.params.id,a,req.body||{});}catch(e:any){return reply.code(400).send({error:String(e?.message||e)});}});
app.post('/api/outreach/drafts/approve-all',{preHandler:(app as any).auth},async()=>{const ds=await OutreachLog.find({status:'pending'}).select('_id').lean();for(const d of ds)await reviewDraft(String(d._id),'approve');return {ok:true,approved:ds.length};});
app.post('/api/outreach/prospects/:id/mark',{preHandler:(app as any).auth},async(req:any,reply)=>{const o=String(req.body?.outcome||'');if(!['replied','interested','meeting','converted','not_interested','unsubscribe'].includes(o))return reply.code(400).send({error:'Unknown outcome'});try{return await markProspect(req.params.id,o as any);}catch(e:any){return reply.code(404).send({error:String(e?.message||e)});}});
app.post('/api/outreach/inbox-sync',{preHandler:(app as any).auth},async()=>syncInbox());
app.post('/api/outreach/suppress',{preHandler:(app as any).auth},async(req:any,reply)=>{const v=String(req.body?.value||'').trim().toLowerCase();if(!v||!/[@.]/.test(v))return reply.code(400).send({error:'Enter an email or a domain.'});await suppress(v,'blocked from dashboard',v.includes('@')?'email':'domain');await Prospect.updateMany(v.includes('@')?{publicEmail:v}:{publicEmail:{$regex:'@'+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$'}},{$set:{status:'do_not_contact',emailStatus:'opted_out'}});return {ok:true};});
app.get('/api/outreach/template',{preHandler:(app as any).auth},async()=>({template:await getTemplate(),placeholders:PLACEHOLDERS}));
app.put('/api/outreach/template',{preHandler:(app as any).auth},async(req:any)=>({ok:true,template:await saveTemplate(req.body||{})}));
app.post('/api/outreach/preview',{preHandler:(app as any).auth},async(req:any)=>previewEmail(req.body?.prospectId,req.body?.template));
app.get('/api/outreach/log',{preHandler:(app as any).auth},async(req:any)=>outreachLog({page:req.query?.page,status:req.query?.status,q:req.query?.q}));
app.post('/api/outreach/find-leads',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await findLeads({category:req.body?.category,max:Math.min(30,Number(req.body?.max||20))});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.get('/api/outreach/categories',{preHandler:(app as any).auth},async()=>({items:CATEGORIES.map(c=>({key:c.key,industry:c.industry}))}));
// Daily: the GitHub Action finds new Bhopal leads before sending.
app.post('/api/automation/find-leads',async(req:any,reply)=>{
 const auth=String(req.headers.authorization||'');
 try{await verifyGithubOidc(auth.replace(/^Bearer\s+/i,''),'cold-email.yml');}catch(e:any){return reply.code(401).send({error:'Unauthorized: '+(e?.message||'invalid token')});}
 try{return await findLeads({max:40});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}
});
// Backup trigger for the daily cold email: GitHub cron often fires 8-9 hours late, so the
// agency Apps Script (gmail-sender.gs, hourly trigger) also calls this. Same secret as the
// Gmail webhook. Works in the background; the daily cap makes repeat calls safe.
let coldKickRunning=false;
app.post('/api/automation/cold-email-kick',async(req:any,reply)=>{
 const given=Buffer.from(String(req.body?.secret||''));const want=Buffer.from(env.GMAIL_WEBHOOK_SECRET||'');
 if(!want.length||given.length!==want.length||!timingSafeEqual(given,want))return reply.code(401).send({error:'Unauthorized'});
 if(coldKickRunning)return {ok:true,running:true};
 coldKickRunning=true;
 (async()=>{try{await findLeads({max:40}).catch((e:any)=>app.log.warn({err:String(e?.message||e)},'kick find-leads failed'));const r=await runOutreach({scheduled:true});app.log.info({r},'cold-email-kick done');}catch(e:any){app.log.error({err:String(e?.message||e)},'cold-email-kick failed');}finally{coldKickRunning=false;}})();
 return reply.code(202).send({ok:true,started:true});
});
app.get('/api/cms/posts',{preHandler:(app as any).auth},async(_,reply)=>{if(!cmsConfigured())return {configured:false,posts:[]};try{const posts=await listPosts();return {configured:true,posts,next:await nextPostPlan(posts).catch(()=>null)};}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.get('/api/cms/posts/:file',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await getPost(req.params.file);}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.put('/api/cms/posts/:file',{preHandler:(app as any).auth},async(req:any,reply)=>{try{const r=await savePost(req.params.file,req.body||{});await ActivityLog.create({action:'blog_edited',entity:'blog',metadata:{file:req.params.file}}).catch(()=>{});return r;}catch(e:any){return reply.code(/changed since/.test(String(e?.message))?409:502).send({error:String(e?.message||e)});}});
app.post('/api/outreach/test',{preHandler:(app as any).auth},async(req:any)=>testSend(req.body||{}));
// Health check for sending: the workflow can send one test email, only to our own inbox.
app.post('/api/automation/test-send',async(req:any,reply)=>{
 const auth=String(req.headers.authorization||'');
 try{await verifyGithubOidc(auth.replace(/^Bearer\s+/i,''),'cold-email.yml');}catch(e:any){return reply.code(401).send({error:'Unauthorized: '+(e?.message||'invalid token')});}
 const r:any=await testSend({to:env.SMTP_USER,name:'Tarun',businessName:'LazyXTech test',category:'restaurant',website:req.body?.website||'',send:true});
 let blog:any={configured:cmsConfigured()};if(blog.configured){try{const posts=await listPosts();blog={configured:true,posts:posts.length,published:posts.filter(p=>p.published).length};}catch(e:any){blog.error=String(e?.message||e);}}
 return {sent:r.sent,error:r.error,accepted:r.accepted,rejected:r.rejected,response:r.response,subject:r.subject,need:r.need,blog};
});
// Instagram: the GitHub Action (instagram.yml) gets the words, renders media, then asks us to publish.
const igAuth=async(req:any,reply:any)=>{const tok=String(req.headers.authorization||'').replace(/^Bearer\s+/i,'');try{await verifyGithubOidc(tok,'instagram.yml');}catch{try{await verifyGithubOidc(tok,'instapost.yml');}catch(e:any){return reply.code(401).send({error:'Unauthorized: '+(e?.message||'invalid token')});}}};
app.post('/api/automation/insta-content',{preHandler:igAuth},async(req:any,reply)=>{try{const kind=req.body?.kind==='reel'?'reel':'post';if(req.body?.promptOnly)return {configured:igConfigured(),...(await igContent(kind,true))};return {configured:igConfigured(),content:await igContent(kind)};}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/automation/insta-publish',{preHandler:igAuth},async(req:any,reply)=>{try{return await igPublish(req.body||{});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/automation/stock-video',{preHandler:igAuth},async(req:any,reply)=>{try{return await stockVideos(String(req.body?.query||''));}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/automation/insta-insights',{preHandler:igAuth},async(req:any,reply)=>{try{return await recentInsights(Number(req.body?.days)||7,Array.isArray(req.body?.competitors)?req.body.competitors:[]);}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/automation/insta-best-time',{preHandler:igAuth},async(req:any,reply)=>{try{return await bestPostTimes();}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/automation/insta-check',{preHandler:igAuth},async()=>igCheck());
app.post('/api/automation/tts',{preHandler:igAuth},async(req:any,reply)=>{if(!elevenConfigured())return reply.code(503).send({error:'ELEVENLABS_API_KEY not set'});try{return await elevenTts(req.body||{});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});

// Public, read-only Instagram feed for the marketing website. The access token never leaves Render.
app.get('/api/public/instagram',async(_req:any,reply:any)=>{
 try{
  const feed=await igPublicFeed();
  reply.header('Cache-Control','public, s-maxage=1800, stale-while-revalidate=3600');
  return feed;
 }catch(e:any){
  app.log.warn({err:String(e?.message||e)},'public Instagram feed unavailable');
  reply.header('Cache-Control','public, s-maxage=300, stale-while-revalidate=600');
  return reply.code(200).send({configured:true,username:'lazyxtech1',posts:[],error:'Instagram feed is temporarily unavailable.'});
 }
});
app.get('/api/instagram/check',{preHandler:(app as any).auth},async()=>igCheck());
app.get('/api/instagram/summary',{preHandler:(app as any).auth},async()=>instaSummary());
app.post('/api/instagram/refresh-token',{preHandler:(app as any).auth},async()=>igRefresh());
// LinkedIn company page: official API only. DMs are drafted for manual sending, never automated.
const dashUrl=()=>(env.DASHBOARD_URL||env.CORS_ORIGIN).replace(/\/$/,'');
const liAuth=async(req:any,reply:any)=>{const tok=String(req.headers.authorization||'').replace(/^Bearer\s+/i,'');try{await verifyGithubOidc(tok,'linkedin.yml');}catch(e:any){return reply.code(401).send({error:'Unauthorized: '+(e?.message||'invalid token')});}};
app.get('/api/linkedin/connect-url',{preHandler:(app as any).auth},async(req:any,reply)=>{if(!linkedinConfigured())return reply.code(400).send({error:'Add LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET and LINKEDIN_ORG_ID in Render env first.'});return {url:liAuthUrl(app.jwt.sign({purpose:'linkedin-oauth'},{expiresIn:'15m'}))};});
app.get('/api/linkedin/callback',async(req:any,reply)=>{const q=req.query||{};const back=(m:string)=>reply.redirect(dashUrl()+'/linkedin?'+m);
 if(q.error)return back('error='+encodeURIComponent(String(q.error_description||q.error)));
 try{const st:any=app.jwt.verify(String(q.state||''));if(st?.purpose!=='linkedin-oauth')throw new Error('bad state');}catch{return back('error='+encodeURIComponent('Link expired, click Connect again.'));}
 try{await liCallback(String(q.code||''));return back('connected=1');}catch(e:any){return back('error='+encodeURIComponent(String(e?.message||e).slice(0,300)));}});
app.get('/api/linkedin/summary',{preHandler:(app as any).auth},async()=>linkedinSummary());
app.post('/api/linkedin/post-now',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await liPublish({force:true,text:req.body?.text||undefined});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/linkedin/leads/run',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await liLeads({city:req.body?.city});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/linkedin/leads/:id/status',{preHandler:(app as any).auth},async(req:any,reply)=>{const status=String(req.body?.status||'');if(!['new','sent','replied','skipped'].includes(status))return reply.code(400).send({error:'Bad status'});await LinkedInLead.updateOne({_id:req.params.id},{$set:{status}});return {ok:true};});
app.post('/api/automation/linkedin-publish',{preHandler:liAuth},async(req:any,reply)=>{try{return await liPublish({imageUrl:req.body?.imageUrl,dryRun:!!req.body?.dryRun,force:!!req.body?.force});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.post('/api/automation/linkedin-leads',{preHandler:liAuth},async(req:any,reply)=>{try{return await liLeads({});}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}});
app.get('/api/outreach/summary',{preHandler:(app as any).auth},async()=>outreachSummary());
app.post('/api/outreach/run',{preHandler:(app as any).auth},async(req:any,reply)=>{try{return await runOutreach({limit:Math.min(5,Number(req.body?.limit||1))});}catch(e:any){return reply.code(503).send({error:String(e?.message||e)});}});
// Bulk add prospects from the dashboard (CSV pasted as rows: business, email, city, industry, website, contact name).
app.post('/api/prospects/import',{preHandler:(app as any).auth},async(req:any,reply)=>{
 const rows:any[]=Array.isArray(req.body?.rows)?req.body.rows.slice(0,500):[];
 if(!rows.length)return reply.code(400).send({error:'No rows to import.'});
 let added=0,updated=0,skipped=0;
 for(const r of rows){
  const businessName=String(r.businessName||'').trim().slice(0,160);const email=String(r.email||'').trim().toLowerCase();
  if(!businessName||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))){skipped++;continue;}
  const city=String(r.city||'Bhopal').trim().slice(0,100)||'Bhopal';
  const industry=String(r.industry||'other').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,60)||'other';
  let website='';if(r.website){try{website=new URL(String(r.website).startsWith('http')?String(r.website):'https://'+String(r.website)).origin;}catch{}}
  const res=await Prospect.updateOne({businessName,city},{$set:{industry,website,publicEmail:email,contactName:String(r.contactName||'').slice(0,160),sourceType:'import'},$setOnInsert:{status:'new',leadScore:60}},{upsert:true});
  if(res.upsertedCount)added++;else updated++;
 }
 await ActivityLog.create({action:'prospects_imported',entity:'prospect',metadata:{added,updated,skipped}});
 return {ok:true,added,updated,skipped};
});

// Weekly blog: the GitHub Action proves who it is with an OIDC token, and the Gemini key stays on Render.
app.post('/api/automation/blog-article',async(req:any,reply)=>{
 const auth=String(req.headers.authorization||'');
 try{await verifyGithubOidc(auth.replace(/^Bearer\s+/i,''),'weekly-blog.yml');}catch(e:any){return reply.code(401).send({error:'Unauthorized: '+(e?.message||'invalid token')});}
 if(!env.GEMINI_API_KEY)return reply.code(503).send({error:'GEMINI_API_KEY is not set on Render.'});
 const prompt=String(req.body?.prompt||'').slice(0,20000);if(!prompt)return reply.code(400).send({error:'prompt is required'});
 let text='',model='';try{({text,model}=await geminiGenerate(prompt,{json:true,temperature:0.7}));}catch(e:any){return reply.code(502).send({error:String(e?.message||e)});}
 await Notification.create({type:'content_published',title:'Weekly blog article generated',message:'Gemini article sent to the weekly blog workflow.'}).catch(()=>{});
 return {text,model};
});

await connectDb();
// Keep the monitored website in sync with SITE_URL (fixes old lazyxtech.com records).
await Website.updateMany({url:{$ne:env.SITE_URL}},{$set:{active:false}});
await Website.updateOne({url:env.SITE_URL},{$set:{active:true,name:'LazyXTech'}},{upsert:true});
if(env.ENABLE_INLINE_WORKER){await import('./worker.js');app.log.info('Inline SEO worker enabled.');}
await app.listen({port:env.PORT,host:'0.0.0.0'});

// Render's free plan sleeps after 15 minutes without outside traffic, and waking takes up to a minute
// (the dashboard looked frozen). GitHub's 10-minute cron really fires only a few times a day, so the
// server also visits its own public address. Off 1:30-4:30 AM IST to stay inside the 750 free hours a month.
const publicUrl=(process.env.RENDER_EXTERNAL_URL||'').replace(/\/$/,'');
if(publicUrl)setInterval(()=>{
 const istMinutes=(Math.floor(Date.now()/60_000)+330)%1440;
 if(istMinutes>=90&&istMinutes<270)return;
 fetch(publicUrl+'/health',{signal:AbortSignal.timeout(30_000)}).catch(()=>{});
},10*60_000).unref();
