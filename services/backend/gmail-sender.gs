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
 */
const SECRET = 'CHANGE-ME-to-a-long-random-password';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.secret || d.secret !== SECRET) return out({ error: 'unauthorized' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.to || '')) return out({ error: 'bad recipient' });
    const options = { name: d.name || 'LazyXTech' };
    if (d.replyTo) options.replyTo = d.replyTo;
    GmailApp.sendEmail(d.to, String(d.subject || '').slice(0, 200), String(d.body || ''), options);
    return out({ sent: true, remaining: MailApp.getRemainingDailyQuota() });
  } catch (err) {
    return out({ error: String(err) });
  }
}

function doGet() {
  return out({ ok: true, remaining: MailApp.getRemainingDailyQuota() });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
