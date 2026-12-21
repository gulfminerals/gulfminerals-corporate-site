import { Resend } from 'resend';
import nodemailer, { type Transporter } from 'nodemailer';
import type { ServerConfig } from '../config/env.js';
import type { ValidatedAttachment } from '../utils/fileGuard.js';
import type { RenderedEmail } from '../templates/emailTemplates.js';

export interface OutboundEmail extends RenderedEmail {
  to: string;
  replyTo?: string;
  attachments?: ValidatedAttachment[];
}

export interface EmailErrorInfo {
  code: string;
  responseCode?: number;
  retryable: boolean;
}

const PERMANENT_SMTP_CODES = new Set(['EAUTH', 'EENVELOPE', 'EMESSAGE']);
const PERMANENT_SMTP_RESPONSES = new Set([500, 501, 502, 503, 504, 534, 535, 550, 551, 552, 553, 554]);

export function isEmailProviderConfigured(config: ServerConfig): boolean {
  if (!config.emailFrom || !config.enquiryRecipient) return false;
  if (config.emailProvider === 'resend') {
    return Boolean(config.resendApiKey);
  }
  return Boolean(config.smtpHost && config.smtpUser && config.smtpPass);
}

export function classifyEmailError(err: unknown): EmailErrorInfo {
  if (!err || typeof err !== 'object') {
    return { code: 'UNKNOWN_ERROR', retryable: true };
  }

  const candidate = err as { code?: unknown; responseCode?: unknown; message?: unknown };
  const message = typeof candidate.message === 'string' ? candidate.message : '';
  const code =
    typeof candidate.code === 'string' && candidate.code.trim()
      ? candidate.code.trim()
      : message === 'EMAIL_NOT_CONFIGURED'
        ? 'EMAIL_NOT_CONFIGURED'
        : 'SEND_FAILED';
  const responseCode =
    typeof candidate.responseCode === 'number' ? candidate.responseCode : undefined;

  if (code === 'EMAIL_NOT_CONFIGURED') {
    return { code, responseCode, retryable: false };
  }
  if (PERMANENT_SMTP_CODES.has(code)) {
    return { code, responseCode, retryable: false };
  }
  if (responseCode !== undefined && PERMANENT_SMTP_RESPONSES.has(responseCode)) {
    return { code, responseCode, retryable: false };
  }

  return { code, responseCode, retryable: true };
}

function formatFromHeader(from: string): string {
  const trimmed = from.trim();
  if (!trimmed || trimmed.includes('<')) return trimmed;
  return `Gulf Minerals <${trimmed}>`;
}

export function parseRecipients(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

// Reuse transporter across warm serverless invocations keyed by config fingerprint
const transporterCache = new Map<string, Transporter>();

function getSmtpTransporter(config: ServerConfig): Transporter {
  const cacheKey = `${config.smtpHost}:${config.smtpPort}:${config.smtpSecure}:${config.smtpUser}`;
  const existing = transporterCache.get(cacheKey);
  if (existing) return existing;

  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    requireTLS: !config.smtpSecure && config.smtpPort === 587,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass,
    },
    pool: false, // Safer in serverless where idle sockets are frozen between invocations
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 12_000,
  });

  transporterCache.set(cacheKey, transporter);
  return transporter;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class EmailService {
  constructor(private readonly config: ServerConfig) {}

  async verifyConnection(): Promise<{ ok: boolean; code?: string; responseCode?: number }> {
    if (!isEmailProviderConfigured(this.config)) {
      return { ok: false, code: 'EMAIL_NOT_CONFIGURED' };
    }
    if (this.config.emailProvider === 'resend') {
      return { ok: true };
    }
    try {
      const transporter = getSmtpTransporter(this.config);
      await transporter.verify();
      return { ok: true };
    } catch (err) {
      const info = classifyEmailError(err);
      return { ok: false, code: info.code, responseCode: info.responseCode };
    }
  }

  async sendSingle(msg: OutboundEmail): Promise<void> {
    if (!isEmailProviderConfigured(this.config)) {
      throw new Error('EMAIL_NOT_CONFIGURED');
    }

    const fromHeader = formatFromHeader(this.config.emailFrom);
    const recipients = parseRecipients(msg.to);

    if (this.config.emailProvider === 'resend') {
      const resend = new Resend(this.config.resendApiKey);
      const { error } = await resend.emails.send({
        from: fromHeader,
        to: recipients,
        replyTo: msg.replyTo,
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
        attachments: msg.attachments?.map((a) => ({
          filename: a.safeName,
          content: a.buffer,
        })),
      });
      if (error) {
        throw new Error(error.message || 'RESEND_SEND_FAILED');
      }
      return;
    }

    const transporter = getSmtpTransporter(this.config);

    await transporter.sendMail({
      from: fromHeader,
      to: recipients,
      replyTo: msg.replyTo,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      attachments: msg.attachments?.map((a) => ({
        filename: a.safeName,
        content: a.buffer,
        contentType: a.contentType,
      })),
    });
  }

  /**
   * Sends the internal notification email with retry and exponential backoff.
   * Skips retries for permanent configuration/auth errors to fail fast within serverless limits.
   */
  async sendWithRetry(msg: OutboundEmail, maxAttempts = this.config.isVercel ? 2 : 3): Promise<void> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await this.sendSingle(msg);
        return;
      } catch (err) {
        lastError = err;
        const info = classifyEmailError(err);
        if (!info.retryable) {
          throw err;
        }
        if (attempt < maxAttempts) {
          await sleep(250 * Math.pow(2, attempt - 1));
        }
      }
    }
    throw lastError;
  }
}
