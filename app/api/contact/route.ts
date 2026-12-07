import { NextResponse } from 'next/server';
import { createHash } from 'crypto';

const API=(process.env.NEXT_PUBLIC_API_URL||'https://lazyxtech-backend.onrender.com').replace(/\/$/,'');

const sha=(v:string)=>createHash('sha256').update(v.trim().toLowerCase()).digest('hex');

/** Meta Conversions API: server-side copy of the browser Lead event (same event_id, so Meta de-duplicates). */
async function sendMetaLead(request:Request,body:any){
  const pixel=process.env.NEXT_PUBLIC_META_PIXEL_ID, token=process.env.META_CAPI_TOKEN;
  if(!pixel||!token||!body?.event_id)return;
  const user_data:Record<string,unknown>={
    client_ip_address:(request.headers.get('x-forwarded-for')||'').split(',')[0].trim()||undefined,
    client_user_agent:request.headers.get('user-agent')||undefined,
  };
  if(body.email)user_data.em=[sha(String(body.email))];
  const phone=String(body.phone||'').replace(/\D/g,'');
  if(phone)user_data.ph=[sha(phone.length===10?'91'+phone:phone)];
  if(body.name)user_data.fn=[sha(String(body.name).split(' ')[0])];
  const cookie=request.headers.get('cookie')||'';
  const fbp=/(?:^|;\s*)_fbp=([^;]+)/.exec(cookie)?.[1], fbc=/(?:^|;\s*)_fbc=([^;]+)/.exec(cookie)?.[1];
  if(fbp)user_data.fbp=fbp; if(fbc)user_data.fbc=fbc;
  const payload:Record<string,unknown>={data:[{
    event_name:'Lead',event_time:Math.floor(Date.now()/1000),event_id:String(body.event_id),
    action_source:'website',event_source_url:request.headers.get('referer')||'https://www.lazyx.in/',
    user_data,custom_data:{content_name:body.project_type||undefined,lead_source:body.source||'website'},
  }]};
  if(process.env.META_TEST_EVENT_CODE)payload.test_event_code=process.env.META_TEST_EVENT_CODE;
  await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(5000),
  }).catch(()=>{});
}

export async function POST(request:Request){
  try{
    const body=await request.json();
    const {event_id,...lead}=body||{};
    const response=await fetch(API+'/api/leads',{
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(lead),
      cache:'no-store',
      signal:AbortSignal.timeout(15000)
    });
    const payload=await response.json().catch(()=>({}));
    if(!response.ok)return NextResponse.json({error:payload.error||'Unable to send your inquiry right now.'},{status:response.status});
    await sendMetaLead(request,body);
    return NextResponse.json({ok:true});
  }catch{
    return NextResponse.json({error:'Our enquiry service is temporarily unavailable. Please use the email or WhatsApp option instead.'},{status:503});
  }
}
