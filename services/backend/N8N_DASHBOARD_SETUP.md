# n8n dashboard integration

Set `N8N_AUTOMATION_KEY` as a private environment variable on the Render backend. Use the exact same value in n8n credentials or a header-authenticated HTTP Request node.

Send the header:

`X-Automation-Key: <the shared secret>`

## Daily report

- Method: POST
- URL: `https://<your-render-backend>/api/automation/reports`
- Content-Type: `application/json`
- JSON body: the report object. Optional fields: `workflowName`, `reportDate`, `status`, `summary`, `executionId`, `executionUrl`. Any additional report fields are stored in `payload`.

## AI prospects

Use the existing prospects API (same endpoint used by the dashboard):
- Method: POST
- URL: `https://<your-lazyxapi-render-host>/api/prospects`
- Content-Type: `application/json`
- Header: `X-Automation-Key: <the shared secret>`

Fields accepted include `company_name`, `website`, `lead_score` (0–100), `audit_summary`, `audit`, `recommended_services`, `industry`, `city`, `email`, `phone`, `contact_name`, `source_url`, `opportunities`, and `notes`. Existing business + city records are updated instead of duplicated. The endpoint is shared with dashboard prospect creation; no separate n8n leads endpoint is needed.

Do not send the dashboard login password, JWT, or session cookie to n8n. Keep the automation key private in Render and n8n credentials.

## From n8n lead to cold email (automatic)

Prospects that n8n sends to `/api/prospects` land in the same collection the cold email automation reads,
so no extra n8n workflow is needed. Every run (Mon-Sat, about 10 AM IST, `cold-email.yml`):

1. Reads replies, unsubscribes and bounces from the agency Gmail (Apps Script `inbox` action).
2. Picks eligible prospects: lead score at or above the minimum, a public business email, not yet emailed,
   not suppressed, not a government/directory/no-reply address, and an email domain that accepts mail (MX check).
3. Orders them by lead score, completed audit, number of findings and recommended services.
4. Writes a personal email from the business name, audit findings (or `audit_summary`) and industry.
5. Sends through the existing Gmail sender, or queues drafts for approval if "I approve each email first" is on.

Controls live on the dashboard Cold Email page: emergency pause, emails per day, minimum score,
which lead sources to use, approval mode, and a block list. To get the best emails from n8n, send
`opportunities` (an array of specific problems found on the site) and `recommended_services`.
