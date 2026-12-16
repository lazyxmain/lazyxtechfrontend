/** Calls our backend from GitHub Actions, proving the workflow with a GitHub OIDC token. */
const BACKEND = (process.env.BACKEND_URL || 'https://lazyxtech-backend.onrender.com').replace(/\/$/, '');
const log = (...a) => console.log('[backend]', ...a);

async function oidc() {
  const r = await fetch(`${process.env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=lazyxtech-api`, { headers: { Authorization: `bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` } });
  return (await r.json()).value;
}
export async function backend(pathname, body) {
  for (let i = 0; i < 12; i++) {
    try { const h = await fetch(`${BACKEND}/health`, { signal: AbortSignal.timeout(20000) }); if (h.ok) break; } catch {}
    log('waiting for backend to wake up...');
    await new Promise((r) => setTimeout(r, 10000));
  }
  const r = await fetch(`${BACKEND}${pathname}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await oidc()}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(400000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${pathname}: ${j.error || r.status}`);
  return j;
}

