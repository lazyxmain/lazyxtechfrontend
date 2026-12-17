# LazyXTechh

Three folders, one job each:

| Folder | What it is | Runs on |
| --- | --- | --- |
| `frontend/` | The public website, www.lazyx.in (Next.js). Blog posts are in `frontend/content/blog`. | Vercel (Root Directory: `frontend`) |
| `backend/` | API for the dashboard, cold email, blog, Instagram and LinkedIn jobs (Fastify + MongoDB). | Render (Root Directory: `backend`) |
| `dashboard/` | Private admin dashboard (Next.js). | Vercel (Root Directory: `dashboard`) |

`backend/automation/` holds the scripts that GitHub Actions run on a schedule:
`blog/` (daily blog post), `insta/` (carousel posts) and `instapost/` (reels).
They save their output into `frontend/` (blog posts, `public/insta`) so the website can serve it.

## Run locally

```bash
cd frontend && npm install && npm run dev     # website on :3000
cd backend && npm install && npm run dev      # API on :4000 (needs backend/.env)
cd dashboard && npm install && npm run dev    # dashboard (set NEXT_PUBLIC_API_URL)
```
