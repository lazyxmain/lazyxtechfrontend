/**
 * LazyXTech Gmail sender (Google Apps Script). Free, sends from the agency Gmail over HTTPS,
 * because Render's free plan blocks SMTP.
 *
 * Setup (5 minutes, logged in as lazyxcustomer@gmail.com):
 * 1. Open https://script.google.com -> New project. Paste this whole file. Save.
 * 2. Change SECRET below to a long random password (same value goes in Render as GMAIL_WEBHOOK_SECRET).
 * 3. Deploy -> New deployment -> type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
 * 4. Allow the Gmail permission. Copy the Web app URL (ends with /exec) into Render as GMAIL_WEBHOOK_URL.
 * Free Gmail can send about 100 emails a day this way; we send 20.
 *
 * It also relays Gemini requests (action "gemini"), because Google blocks Gemini calls from
 * Render's region. The backend passes the API key with each request; nothing is stored here.
 * Updating: paste this file, keep your SECRET, then Deploy -> Manage deployments -> pencil ->
 * Version: New version -> Deploy. The URL stays the same. The first time, allow the new
 * "connect to an external service" permission.
 */
const SECRET = 'CHANGE-ME-to-a-long-random-password';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.secret || d.secret !== SECRET) return out({ error: 'unauthorized' });
    if (d.action === 'gemini') return gemini(d);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.to || '')) return out({ error: 'bad recipient' });
    const options = { name: d.name || 'LazyXTech' };
    if (d.replyTo) options.replyTo = d.replyTo;
    GmailApp.sendEmail(d.to, String(d.subject || '').slice(0, 200), String(d.body || ''), options);
    return out({ sent: true, remaining: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return out({ error: String(err) });
  }
}

function gemini(d) {
  if (!/^[a-z0-9.\-]+$/i.test(d.model || '') || !d.key) return out({ error: 'bad gemini request' });
  const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + d.model + ':generateContent', {
    method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': d.key },
    payload: JSON.stringify(d.payload || {}), muteHttpExceptions: true,
  });
  let body = {};
  try { body = JSON.parse(r.getContentText()); } catch (e) { body = { error: { message: r.getContentText().slice(0, 300) } }; }
  return out({ status: r.getResponseCode(), body: body });
}

function doGet() {
  return out({ ok: true, remaining: MailApp.getRemainingDailyQuota() });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
