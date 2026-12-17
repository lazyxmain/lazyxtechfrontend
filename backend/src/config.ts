import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  MONGO_URI: z.string().optional(),
  MONGODB_URI: z.string().optional(),
  MONGODB_DB_NAME: z.string().default('lazyx_db'),
  MONGODB_COLLECTION_PREFIX: z.string().default('lazytech'),
  ADMIN_JWT_SECRET: z.string().optional(),
  USER_JWT_SECRET: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  CORS_ORIGIN: z.string().url(),
  ALLOWED_EMAIL: z.string().email().default('lazyxcustomer@gmail.com'),
  SITE_URL: z.string().url(),
  OLLAMA_BASE_URL: z.string().url().default('http://localhost:11434'),
  OLLAMA_MODEL: z.string().default('qwen2.5:7b'),
  OWNER_PASSWORD: z.string().default(''),
  OWNER_PASSWORD_HASH: z.string().default(''),
  GOOGLE_SERVICE_ACCOUNT_JSON: z.string().default(''),
  GSC_PROPERTY_URL: z.string().default('https://www.lazyx.in/'),
  ENABLE_INLINE_WORKER: z.coerce.boolean().default(false),
  PAGESPEED_API_KEY: z.string().default(''),
  GROQ_API_KEY: z.string().default(''),
  GROQ_MODEL: z.string().default('openai/gpt-oss-120b'),
  N8N_AUTOMATION_KEY: z.string().default(''),
  GEMINI_API_KEY: z.string().default(''),
  GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  SMTP_FROM: z.string().default(''),
  OUTREACH_DAILY_LIMIT: z.coerce.number().default(20),
  OUTREACH_SENDER_NAME: z.string().default('LazyXTech'),
  // Display name on cold emails: brand only, never a personal name.
  OUTREACH_FROM_NAME: z.string().default('LazyXTech'),
  GITHUB_TOKEN: z.string().default(''),
  GMAIL_WEBHOOK_URL: z.string().default(''),
  IG_ACCESS_TOKEN: z.string().default(''),
  IG_USER_ID: z.string().default(''),
  PIXABAY_API_KEY: z.string().default(''),
  GMAIL_WEBHOOK_SECRET: z.string().default(''),
  LINKEDIN_CLIENT_ID: z.string().default(''),
  LINKEDIN_CLIENT_SECRET: z.string().default(''),
  LINKEDIN_ORG_ID: z.string().default(''),
  LINKEDIN_VERSION: z.string().default(''),
  BACKEND_PUBLIC_URL: z.string().default(''),
  DASHBOARD_URL: z.string().default(''),
  GITHUB_REPO: z.string().default('lazyxmain/lazyxtechfrontend')
});

const parsed = schema.parse(process.env);

export const env = {
  ...parsed,
  MONGODB_URI: parsed.MONGODB_URI || parsed.MONGO_URI || '',
  JWT_SECRET: parsed.JWT_SECRET || parsed.ADMIN_JWT_SECRET || parsed.USER_JWT_SECRET || ''
};

if (!env.MONGODB_URI) throw new Error('MONGO_URI or MONGODB_URI is required');
if (!env.JWT_SECRET.trim()) {
  throw new Error('JWT_SECRET, ADMIN_JWT_SECRET or USER_JWT_SECRET is required');
}
