import {createPublicKey,verify} from 'node:crypto';

/**
 * Verifies a GitHub Actions OIDC token, so a workflow in our own repo can call the API
 * without any shared secret stored in GitHub.
 */
const ISSUER='https://token.actions.githubusercontent.com';
export const OIDC_AUDIENCE='lazyxtech-api';
const ALLOWED_REPO='lazyxmain/lazyxtechfrontend';
let jwksCache:{at:number,keys:any[]}|null=null;

async function jwks(){
 if(jwksCache&&Date.now()-jwksCache.at<3600_000)return jwksCache.keys;
 const r=await fetch(ISSUER+'/.well-known/jwks',{signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw new Error('Could not load GitHub OIDC keys');
 const body:any=await r.json();jwksCache={at:Date.now(),keys:body.keys||[]};return jwksCache.keys;
}
const b64=(s:string)=>Buffer.from(s.replace(/-/g,'+').replace(/_/g,'/'),'base64');

export async function verifyGithubOidc(token:string,workflowFile:string){
 const parts=token.split('.');if(parts.length!==3)throw new Error('Malformed token');
 const header=JSON.parse(b64(parts[0]).toString('utf8'));const claims=JSON.parse(b64(parts[1]).toString('utf8'));
 if(header.alg!=='RS256')throw new Error('Unexpected algorithm');
 const jwk=(await jwks()).find((k:any)=>k.kid===header.kid);if(!jwk)throw new Error('Unknown signing key');
 const ok=verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),createPublicKey({key:jwk,format:'jwk'}),b64(parts[2]));
 if(!ok)throw new Error('Bad signature');
 const now=Math.floor(Date.now()/1000);
 if(claims.iss!==ISSUER)throw new Error('Wrong issuer');
 if(claims.aud!==OIDC_AUDIENCE)throw new Error('Wrong audience');
 if(typeof claims.exp!=='number'||claims.exp<now)throw new Error('Token expired');
 if(claims.repository!==ALLOWED_REPO)throw new Error('Repository not allowed');
 if(!String(claims.job_workflow_ref||claims.workflow_ref||'').includes('/.github/workflows/'+workflowFile+'@'))throw new Error('Workflow not allowed');
 return claims;
}
