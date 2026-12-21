# Deployment Guide — Gulf Minerals International Trading LLC

## 1. Environment Variables

Set these variables in your runtime platform (never commit real secrets to source control):

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | Runtime mode (`production`) | `development` |
| `PORT` | HTTP listen port | `8080` in Docker / `3000` locally |
| `SITE_URL` | Canonical origin (e.g. `https://gulfminerals.net`) | empty |
| `GROUP_SITE_URL` | Terra Axis Group website URL | `https://terraaxisgroup.com` |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins | empty (same-origin) |
| `EMAIL_PROVIDER` | `resend` (default) or `smtp` | `resend` |
| `RESEND_API_KEY` | Resend API key (when using `resend`) | empty |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | SMTP server credentials (when using `smtp`) | empty |
| `EMAIL_FROM` | Verified sender address on your domain | empty |
| `ENQUIRY_RECIPIENT` | Server-side destination inbox | `terraaxis.net@gmail.com` |
| `RATE_LIMIT_WINDOW_MS` | Per-IP rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Max submissions per window per IP | `20` |
| `MAX_UPLOAD_SIZE_MB` | Per-file upload limit | `10` |

## 2. Email Deliverability Setup

- **Sender domain (`EMAIL_FROM`)**: Use an address on Gulf Minerals' verified domain (for example `no-reply@gulfminerals.net`) configured with **SPF, DKIM, and DMARC** DNS records.
- **Resend (`EMAIL_PROVIDER=resend`)**: Verify the sending domain in Resend before switching `EMAIL_FROM` to it.
- **SMTP (`EMAIL_PROVIDER=smtp`)**: If using Gmail SMTP, an App Password is required. Gmail imposes daily sending limits and may reduce deliverability compared with a dedicated transactional provider.

## 3. Vercel Deployment (Recommended Serverless Setup)

This project is pre-configured for Vercel with `vercel.json` and `.vercelignore`:
- **Frontend**: Built with `npm run build:client` (`vite build`) and served from `dist/` with SPA fallback rewrites.
- **Backend API**: Served from the serverless Express entrypoint at [api/index.ts](api/index.ts), handling `/api/health`, `/api/ready`, `/api/contact`, `/api/quotation`, `/robots.txt`, and `/sitemap.xml` with `maxDuration: 30`.

### Required Vercel Environment Variables

Configure these in **Vercel Project Settings → Environment Variables**:

| Variable | Value / Notes |
|---|---|
| `EMAIL_PROVIDER` | `smtp` (or `resend`). If omitted, auto-detects from `SMTP_HOST` / `RESEND_API_KEY`. |
| `SMTP_HOST` | Your SMTP server host (e.g. `smtp.gmail.com`, `smtp.zoho.com`, `smtp.office365.com`). |
| `SMTP_PORT` | `465` (implicit TLS, auto-enabled) or `587` (STARTTLS, auto-enabled). |
| `SMTP_SECURE` | `true` for port `465`, `false` for port `587`. |
| `SMTP_USER` | SMTP username / email account. |
| `SMTP_PASS` | SMTP password or **App Password** (required for Gmail / M365 with 2FA). |
| `EMAIL_FROM` | Verified sender address (defaults to `SMTP_USER` when using SMTP). |
| `ENQUIRY_RECIPIENT` | Destination inbox(es) for enquiries, comma-separated (default: `terraaxis.net@gmail.com`). |
| `GROUP_SITE_URL` | `https://terraaxisgroup.com` |
| `SITE_URL` | Optional canonical URL (defaults automatically to `VERCEL_PROJECT_PRODUCTION_URL`). |

### Vercel Serverless Limits to Note

- **Attachment payload limit**: Vercel Serverless Functions enforce a **4.5 MB** request body limit. On Vercel, `MAX_UPLOAD_SIZE_MB` automatically defaults to `4` MB.
- **Post-deploy SMTP health check**: After deploying, visit:
  - `https://<your-domain>/api/health` — confirms the API is running.
  - `https://<your-domain>/api/ready` — confirms email credentials are configured.
  - `https://<your-domain>/api/ready?verify=1` — runs a live SMTP connection/auth check without exposing credentials.

## 4. Google Cloud Run

1. Build and push the container image from `Dockerfile`.
2. Deploy to Cloud Run listening on port `8080`.
3. Configure secrets/environment variables above.
4. Map your custom domain and enable managed HTTPS.

## 5. Docker on a Linux VPS

```bash
cp .env.example .env
# Edit .env with production credentials
docker compose up --build -d
```

Place `nginx.conf` (or Caddy/Traefik) in front with TLS termination (Let's Encrypt) and ensure `client_max_body_size 26M` is preserved for multipart enquiry attachments.

## 6. Generic Node.js Hosting

```bash
npm ci
npm run build
NODE_ENV=production PORT=8080 npm start
```

## 6. Multi-Instance Note

The built-in `IdempotencyStore` uses in-memory storage with a 24-hour TTL. For horizontally scaled multi-instance deployments, replace it with a shared store such as Redis.
