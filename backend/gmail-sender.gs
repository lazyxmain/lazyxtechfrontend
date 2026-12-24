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
 * Render's region, and reads replies and bounces (action "inbox", read-only) for the dashboard. The backend passes the API key with each request; nothing is stored here.
 * Updating: paste this file, keep your SECRET, then Deploy -> Manage deployments -> pencil ->
 * Version: New version -> Deploy. The URL stays the same. The first time, allow the new
 * "connect to an external service" permission.
 *
 * Daily send on time: GitHub's scheduler often runs hours late. Run installDailyTrigger once
 * (choose it in the function menu at the top, click Run, allow). After that, every hour from
 * 10 AM to 2 PM IST, Monday to Saturday, it asks the backend to send today's emails. The
 * backend's daily limit means repeats never send twice.
 */
const SECRET = 'CHANGE-ME-to-a-long-random-password';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.secret || d.secret !== SECRET) return out({ error: 'unauthorized' });
    if (d.action === 'gemini') return gemini(d);
    if (d.action === 'inbox') return inbox(d);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.to || '')) return out({ error: 'bad recipient' });
    const options = { name: d.name || 'LazyXTech' };
    if (d.replyTo) options.replyTo = d.replyTo;
    // Follow-ups go into the same conversation as the first email.
    if (d.reply) {
      const t = GmailApp.search('in:sent to:' + d.to, 0, 1)[0];
      if (t) {
        const m = t.getMessages();
        const last = m[m.length - 1];
        // replyAll on our own message goes to its recipient; make sure it is only this person.
        if (last.getTo().toLowerCase().indexOf(d.to.toLowerCase()) >= 0 && !last.getCc()) {
          last.replyAll(String(d.body || ''), options);
          return out({ sent: true, threaded: true, remaining: MailApp.getRemainingDailyQuota() });
        }
      }
    }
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

/** Replies and bounces from the last few days, so the dashboard can track them. Read-only. */
function inbox(d) {
  const days = Math.min(30, Number(d.days) || 14);
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  const replies = [];
  GmailApp.search('in:inbox newer_than:' + days + 'd -from:me -from:mailer-daemon -from:postmaster', 0, 100).forEach(function (t) {
    t.getMessages().forEach(function (m) {
      const from = m.getFrom();
      if (from.toLowerCase().indexOf(me) >= 0) return;
      replies.push({ from: from, subject: m.getSubject(), snippet: m.getPlainBody().replace(/\s+/g, ' ').slice(0, 300), date: m.getDate().toISOString() });
    });
  });
  const bounces = [];
  GmailApp.search('from:(mailer-daemon OR postmaster) newer_than:' + days + 'd', 0, 50).forEach(function (t) {
    t.getMessages().forEach(function (m) {
      const body = m.getPlainBody();
      const hdr = m.getHeader ? m.getHeader('X-Failed-Recipients') : '';
      const named = (body.match(/delivered to\s+(\S+@\S+?)\s+because/i) || [])[1];
      const any = (body.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).filter(function (x) { x = x.toLowerCase(); return x !== me && x.indexOf('mailer-daemon') < 0 && x.indexOf('postmaster') < 0 && x.indexOf('google.com') < 0; })[0];
      const hit = hdr || named || any || '';
      if (hit) bounces.push({ to: String(hit).trim(), reason: body.replace(/\s+/g, ' ').slice(0, 200), date: m.getDate().toISOString() });
    });
  });
  return out({ replies: replies, bounces: bounces });
}

const BACKEND_URL = 'https://lazyxtech-backend.onrender.com';

/** Run this ONCE by hand. It sets up the hourly trigger below (and removes old copies). */
function installDailyTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'dailyColdEmail') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('dailyColdEmail').timeBased().everyHours(1).create();
  dailyColdEmail(true);
}

/** Hourly: Mon-Sat, 10:00-14:59 IST, wake the backend and start today's cold email run. */
function dailyColdEmail(force) {
  const now = new Date();
  const day = Utilities.formatDate(now, 'Asia/Kolkata', 'u'); // 1 = Monday ... 7 = Sunday
  const hour = Number(Utilities.formatDate(now, 'Asia/Kolkata', 'H'));
  if (force !== true && (day === '7' || hour < 10 || hour > 14)) return;
  try { UrlFetchApp.fetch(BACKEND_URL + '/health', { muteHttpExceptions: true }); } catch (e) {} // wakes Render
  for (var i = 0; i < 3; i++) {
    try {
      const r = UrlFetchApp.fetch(BACKEND_URL + '/api/automation/cold-email-kick', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        payload: JSON.stringify({ secret: SECRET }),
      });
      Logger.log(r.getResponseCode() + ' ' + r.getContentText());
      if (r.getResponseCode() < 300) return;
    } catch (e) { Logger.log(String(e)); }
    Utilities.sleep(15000);
  }
}

function doGet() {
  return out({ ok: true, remaining: MailApp.getRemainingDailyQuota() });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
