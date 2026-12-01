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

- Method: POST
- URL: `https://<your-render-backend>/api/automation/leads`
- Content-Type: `application/json`
- JSON body fields supported: `company_name`, `website`, `lead_score` (0–100), `audit_summary`, `audit`, `recommended_services`, `industry`, `city`, `email`, `phone`, `contact_name`, `source_url`, `opportunities`, `notes`.

Only qualified businesses should be sent by the workflow. Existing business + city records are updated instead of duplicated. Email delivery is not triggered by these ingestion endpoints.

Dashboard views:
- `/reports`: received report history and latest report summary.
- `/leads`: Website Leads and AI Prospecting tabs.

Do not send the dashboard login password, JWT, or session cookie to n8n. Keep the automation key private in Render and n8n credentials.
