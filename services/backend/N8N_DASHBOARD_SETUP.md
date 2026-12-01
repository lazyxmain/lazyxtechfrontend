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
