const BACKEND=(process.env.NEXT_PUBLIC_API_URL||'https://lazyxtech-backend.onrender.com').replace(/\/$/,'');
export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function POST(request:Request){
  const headers=new Headers();
  for(const key of ['content-type','accept','x-automation-key','authorization']){
    const value=request.headers.get(key);
    if(value) headers.set(key,value);
  }
  const body=await request.arrayBuffer();
  try{
    const response=await fetch(BACKEND+'/api/automation/reports',{
      method:'POST',
      headers,
      body,
      cache:'no-store',
      signal:AbortSignal.timeout(15000)
    });
    const responseHeaders=new Headers();
    const contentType=response.headers.get('content-type');
    if(contentType) responseHeaders.set('content-type',contentType);
    responseHeaders.set('cache-control','no-store');
    return new Response(await response.arrayBuffer(),{status:response.status,headers:responseHeaders});
  }catch{
    return Response.json({error:'Automation report backend is unavailable. Please retry the n8n execution.'},{status:502,headers:{'cache-control':'no-store'}});
  }
}

export async function GET(){
  return Response.json({error:'Method not allowed. Use POST /api/automation/reports with the X-Automation-Key header.'},{status:405,headers:{allow:'POST','cache-control':'no-store'}});
}
