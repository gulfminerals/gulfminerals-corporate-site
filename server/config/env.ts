import dotenv from 'dotenv';

dotenv.config();

export interface ServerConfig {
  nodeEnv: string;
  isProd: boolean;
  isVercel: boolean;
  port: number;
  siteUrl: string;
  groupSiteUrl: string;
  allowedOrigins: string[];
  emailProvider: 'resend' | 'smtp';
  resendApiKey: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  emailFrom: string;
  enquiryRecipient: string;
  rateLimitWindowMs: number;
  rateLimitMax: number;
  maxUploadSizeMb: number;
  logLevel: string;
}

function resolveSiteUrl(): string {
  const explicit = (process.env.SITE_URL || process.env.WEBSITE_URL || '').trim();
  if (explicit) return explicit.replace(/\/$/, '');

  const vercelProd = (process.env.VERCEL_PROJECT_PRODUCTION_URL || '').trim();
  if (vercelProd) return `https://${vercelProd.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;

  const vercelUrl = (process.env.VERCEL_URL || '').trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;

  return '';
}

function resolveEmailProvider(): 'resend' | 'smtp' {
  const raw = (process.env.EMAIL_PROVIDER || '').toLowerCase().trim();
  const hasSmtp = Boolean((process.env.SMTP_HOST || '').trim());
  const hasResend = Boolean((process.env.RESEND_API_KEY || '').trim());

  if (raw === 'resend') return 'resend';
  if (raw === 'smtp') return 'smtp';
  // Treat named SMTP providers (e.g. "Brevo", "Gmail", "Zoho") as SMTP when SMTP_HOST is set
  if (raw && hasSmtp) return 'smtp';

  // Auto-detect when EMAIL_PROVIDER is omitted: prefer complete SMTP config if present
  if (hasSmtp && (process.env.SMTP_USER || '').trim() && (process.env.SMTP_PASS || '').trim()) {
    return 'smtp';
  }
  if (hasResend) return 'resend';
  if (hasSmtp) return 'smtp';
  return 'resend';
}

function parseSmtpPort(): number {
  const parsed = Number(process.env.SMTP_PORT);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535 ? parsed : 587;
}

function resolveSmtpSecure(port: number): boolean {
  // Port 465 always requires implicit TLS (SMTPS)
  if (port === 465) return true;
  const raw = (process.env.SMTP_SECURE || '').toLowerCase().trim();
  if (raw === 'true' || raw === '1') return true;
  return false;
}

export function loadConfig(): ServerConfig {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isVercel = Boolean(process.env.VERCEL);
  const emailProvider = resolveEmailProvider();
  const smtpPort = parseSmtpPort();
  const smtpSecure = resolveSmtpSecure(smtpPort);
  const smtpUser = (process.env.SMTP_USER || '').trim();

  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  // Explicit EMAIL_FROM / FROM_EMAIL; for SMTP, fall back to SMTP_USER so common setups work out of the box
  const rawFrom = (process.env.EMAIL_FROM || process.env.FROM_EMAIL || '').trim();
  const emailFrom = rawFrom || (emailProvider === 'smtp' ? smtpUser : '');

  // Vercel Serverless Functions enforce a 4.5 MB request body limit
  const envMaxUpload = Number(process.env.MAX_UPLOAD_SIZE_MB);
  const maxUploadSizeMb =
    Number.isFinite(envMaxUpload) && envMaxUpload > 0
      ? envMaxUpload
      : isVercel
        ? 4
        : 10;

  return {
    nodeEnv,
    isProd: nodeEnv === 'production',
    isVercel,
    port: Number(process.env.PORT) || 3000,
    siteUrl: resolveSiteUrl(),
    groupSiteUrl: (process.env.GROUP_SITE_URL || 'https://terraaxisgroup.com').trim(),
    allowedOrigins,
    emailProvider,
    resendApiKey: (process.env.RESEND_API_KEY || '').trim(),
    smtpHost: (process.env.SMTP_HOST || '').trim(),
    smtpPort,
    smtpSecure,
    smtpUser,
    smtpPass: (process.env.SMTP_PASS || '').trim(),
    emailFrom,
    enquiryRecipient: (
      process.env.ENQUIRY_RECIPIENT ||
      process.env.ADMIN_EMAIL ||
      'terraaxis.net@gmail.com'
    ).trim(),
    rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 20,
    maxUploadSizeMb,
    logLevel: process.env.LOG_LEVEL || 'info',
  };
}
