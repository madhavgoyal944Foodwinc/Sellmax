# GrowthMark — Production Deployment Guide

## Prerequisites
- Vercel account (free tier works)
- PostgreSQL database (Supabase free tier recommended — 500MB free)
- Cloudinary account (free — 25GB free)
- Resend account (free — 3,000 emails/month free)
- Cashfree merchant account (sandbox → production)
- Upstash Redis (free — 10,000 requests/day free)

---

## Step 1 — Database (Supabase)

1. Create project at https://supabase.com
2. Go to Settings → Database → Connection string → URI
3. Copy the **Transaction pooler** URL (port 6543, for serverless)
4. Set as `DATABASE_URL` in Vercel env vars — append `?pgbouncer=true&connection_limit=1`

```
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
```

5. Run migrations:
```bash
DATABASE_URL="<your-prod-url>" npx prisma migrate deploy
```

6. Seed the admin user (set ADMIN_EMAIL and ADMIN_PASSWORD first):
```bash
DATABASE_URL="<your-prod-url>" ADMIN_EMAIL="you@growthmark.in" ADMIN_PASSWORD="<strong-password>" npx tsx prisma/seed.ts
```

---

## Step 2 — Vercel Setup

1. Connect your GitHub repo to Vercel
2. Set **Build Command**: `prisma generate && next build`
3. Set **Root Directory**: `platform` (if monorepo)

### Environment Variables (Vercel Dashboard → Settings → Env Vars)

```
DATABASE_URL=              # Supabase pooler URL (see Step 1)
NEXTAUTH_URL=              https://app.growthmark.in
NEXTAUTH_SECRET=           # openssl rand -base64 32
CASHFREE_APP_ID=           # From Cashfree Dashboard → API Keys
CASHFREE_SECRET_KEY=       # From Cashfree Dashboard → API Keys
CASHFREE_ENVIRONMENT=      PRODUCTION
NEXT_PUBLIC_CASHFREE_APP_ID= # Same as CASHFREE_APP_ID
CASHFREE_PLAN_STARTER=     # From Cashfree → Subscriptions → Plans
CASHFREE_PLAN_GROWTH=      # From Cashfree → Subscriptions → Plans
CASHFREE_PLAN_PROFESSIONAL= # From Cashfree → Subscriptions → Plans
CLOUDINARY_CLOUD_NAME=     # cloudinary.com → Dashboard
CLOUDINARY_API_KEY=        # cloudinary.com → Settings → API Keys
CLOUDINARY_API_SECRET=     # cloudinary.com → Settings → API Keys
RESEND_API_KEY=            # resend.com → API Keys
EMAIL_FROM=                GrowthMark <noreply@growthmark.in>
ANTHROPIC_API_KEY=         # console.anthropic.com → API Keys
META_APP_ID=               # developers.facebook.com → Your App
META_APP_SECRET=           # developers.facebook.com → Your App → Settings
META_ACCESS_TOKEN=         # Long-lived page access token
META_WEBHOOK_VERIFY_TOKEN= # Any secret string you choose
UPSTASH_REDIS_REST_URL=    # console.upstash.com → Database → REST API
UPSTASH_REDIS_REST_TOKEN=  # console.upstash.com → Database → REST API
CRON_SECRET=               # openssl rand -hex 32
NEXT_PUBLIC_APP_URL=       https://app.growthmark.in
NEXT_PUBLIC_SITE_BASE_URL= https://growthmark.in
NEXT_PUBLIC_PLATFORM_DOMAIN= growthmark.in
NEXT_PUBLIC_APP_VERSION=   1.0.0
ADMIN_EMAIL=               your-admin@growthmark.in
```

---

## Step 3 — DNS (Cloudflare / your registrar)

Add these DNS records for `growthmark.in`:

| Type  | Name              | Value                        | Proxy |
|-------|-------------------|------------------------------|-------|
| A     | @                 | 76.76.21.21 (Vercel)         | ✅    |
| CNAME | www               | cname.vercel-dns.com         | ✅    |
| CNAME | app               | cname.vercel-dns.com         | ✅    |
| CNAME | *                 | cname.vercel-dns.com         | ✅    |

The wildcard `*` CNAME enables `slug.growthmark.in` subdomain routing for all client sites.

Then in Vercel → Your Project → Domains:
- Add `app.growthmark.in`
- Add `*.growthmark.in` (wildcard)
- Add `growthmark.in`

---

## Step 4 — Cashfree Setup

### API Keys
1. Log in at merchant.cashfree.com
2. Go to Developers → API Keys → Production keys
3. Copy `App ID` and `Secret Key` to Vercel env vars

### Subscription Plans (for billing)
1. Go to Products → Subscriptions → Plans
2. Create 3 plans:
   - **Starter**: ₹999/month, interval = monthly
   - **Growth**: ₹2,999/month, interval = monthly
   - **Professional**: ₹5,999/month, interval = monthly
3. Copy each plan ID to `CASHFREE_PLAN_STARTER`, `_GROWTH`, `_PROFESSIONAL`

### Webhooks
Register 3 webhook endpoints in Cashfree → Developers → Webhooks:

| URL | Events |
|-----|--------|
| `https://app.growthmark.in/api/webhooks/cashfree` | SUBSCRIPTION_ACTIVATED, SUBSCRIPTION_PAYMENT_SUCCESS, SUBSCRIPTION_PAYMENT_FAILED, SUBSCRIPTION_CANCELLED |
| `https://app.growthmark.in/api/webhooks/cashfree-orders` | PAYMENT_SUCCESS_WEBHOOK, PAYMENT_FAILED_WEBHOOK |
| `https://app.growthmark.in/api/webhooks/cashfree-bookings` | PAYMENT_SUCCESS_WEBHOOK, PAYMENT_FAILED_WEBHOOK |

---

## Step 5 — Resend (Email)

1. Sign up at resend.com
2. Add and verify your domain `growthmark.in`
3. Create API key and add to `RESEND_API_KEY`
4. Update `EMAIL_FROM` with your verified sender

---

## Step 6 — Cloudinary (Image uploads)

1. Sign up at cloudinary.com
2. Go to Dashboard → copy Cloud Name, API Key, API Secret
3. Add to Vercel env vars

---

## Step 7 — Upstash Redis (Rate limiting)

1. Sign up at console.upstash.com
2. Create a Redis database → choose Mumbai region (ap-south-1)
3. Copy REST URL and REST Token

---

## Step 8 — Vercel Cron Jobs

Cron jobs are auto-registered via `vercel.json`. After deploy, verify at:
Vercel Dashboard → Your Project → Deployments → Cron Jobs

Crons running:
- `0 9 * * *` → Lead follow-up reminders (9 AM IST daily)
- `0 8 * * 1` → Weekly digest (Monday 8 AM)
- `0 7 1 * *` → Monthly report (1st of month)
- `0 10 * * *` → Low-stock alerts (10 AM daily)
- `0 */6 * * *` → Sync campaign stats (every 6 hours)

---

## Step 9 — Post-Deploy Verification

Hit these URLs after deploy:

- `https://app.growthmark.in/api/health` → `{"status":"ok"}`
- `https://app.growthmark.in/login` → Login page loads
- `https://app.growthmark.in/register` → Register page loads
- `https://app.growthmark.in/sitemap.xml` → Sitemap renders
- `https://app.growthmark.in/robots.txt` → Robots file renders

---

## First Login

After seeding, log in at `https://app.growthmark.in/login` with:
- Email: the `ADMIN_EMAIL` you set
- Password: the `ADMIN_PASSWORD` you set

Go to `/admin` to manage clients.

---

## Monitoring

- Vercel provides automatic deployment logs and function logs
- `/api/health` endpoint can be used with UptimeRobot (free) for uptime monitoring
- Set up UptimeRobot at uptimerobot.com to ping `/api/health` every 5 minutes
# trigger deploy
 
