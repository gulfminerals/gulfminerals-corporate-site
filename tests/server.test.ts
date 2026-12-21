import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import { generateEnquiryReference } from '../server/utils/reference';
import { IdempotencyStore } from '../server/utils/idempotency';
import { matchesMagicBytes } from '../server/utils/fileGuard';
import { escapeHtml } from '../server/utils/escapeHtml';
import { createApiRouter } from '../server/routes/api';
import { EmailService, classifyEmailError, type OutboundEmail } from '../server/services/emailService';
import { loadConfig, type ServerConfig } from '../server/config/env';

const baseConfig: ServerConfig = {
  nodeEnv: 'test',
  isProd: false,
  isVercel: false,
  port: 0,
  siteUrl: 'https://gulfminerals.net',
  groupSiteUrl: 'https://terraaxisgroup.com',
  allowedOrigins: [],
  emailProvider: 'resend',
  resendApiKey: 'test-key',
  smtpHost: '',
  smtpPort: 587,
  smtpSecure: false,
  smtpUser: '',
  smtpPass: '',
  emailFrom: 'no-reply@gulfminerals.net',
  enquiryRecipient: 'internal-test@example.com',
  rateLimitWindowMs: 60_000,
  rateLimitMax: 50,
  maxUploadSizeMb: 10,
  logLevel: 'silent',
};

test('reference format uses unambiguous alphabet and Muscat stamp', () => {
  const ref = generateEnquiryReference('RFQ', new Date('2026-12-19T22:00:00Z'));
  assert.match(ref, /^GMI-RFQ-20261220-[2-9A-HJ-NP-Z]{6}$/);

  const enq = generateEnquiryReference('ENQ', new Date('2026-12-19T12:00:00Z'));
  assert.match(enq, /^GMI-ENQ-20261219-[2-9A-HJ-NP-Z]{6}$/);
});

test('idempotency store caches and returns original value', () => {
  const store = new IdempotencyStore<{ ok: boolean; reference: string }>(5000);
  store.set('k1', { ok: true, reference: 'GMI-ENQ-20261219-ABCDEF' });
  assert.deepEqual(store.get('k1'), { ok: true, reference: 'GMI-ENQ-20261219-ABCDEF' });
  assert.equal(store.get('missing'), undefined);
});

test('magic bytes guard accepts genuine PDF and rejects spoofed PDF', () => {
  const realPdf = Buffer.from('%PDF-1.7\nhello world');
  const fakePdf = Buffer.from('MZ\x90\x00not a pdf file');
  assert.equal(matchesMagicBytes('.pdf', realPdf), true);
  assert.equal(matchesMagicBytes('.pdf', fakePdf), false);
});

test('escapeHtml neutralises HTML injection', () => {
  assert.equal(escapeHtml('<script>"test"&\'x\'</script>'), '&lt;script&gt;&quot;test&quot;&amp;&#39;x&#39;&lt;/script&gt;');
});

class MockEmailService extends EmailService {
  public sent: OutboundEmail[] = [];
  constructor(private readonly mode: 'ok' | 'fail-internal' | 'fail-ack') {
    super(baseConfig);
  }
  async sendSingle(msg: OutboundEmail): Promise<void> {
    if (this.mode === 'fail-internal') {
      throw new Error('SMTP_DOWN');
    }
    if (this.mode === 'fail-ack' && msg.to !== baseConfig.enquiryRecipient) {
      throw new Error('ACK_BOUNCED');
    }
    this.sent.push(msg);
  }
}

async function startTestApp(emailService: EmailService) {
  const app = express();
  app.use('/api', createApiRouter(baseConfig, emailService));
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

test('health and ready endpoints respond correctly', async () => {
  const mock = new MockEmailService('ok');
  const srv = await startTestApp(mock);
  try {
    const h = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(h.status, 200);
    const r = await fetch(`${srv.baseUrl}/api/ready`);
    assert.equal(r.status, 200);
    const rJson = (await r.json()) as { emailConfigured: boolean };
    assert.equal(rJson.emailConfigured, true);
  } finally {
    await srv.close();
  }
});

test('POST /api/contact succeeds and enforces idempotency without duplicate sends', async () => {
  const mock = new MockEmailService('ok');
  const srv = await startTestApp(mock);
  try {
    const form = new FormData();
    form.append(
      'payload',
      JSON.stringify({
        fullName: 'Salim Al Harthi',
        companyName: 'Oman Trade LLC',
        email: 'salim@example.com',
        countryCode: '+968',
        mobileNumber: '91112222',
        country: 'Oman',
        enquiryType: 'Mineral and Commodity Supply',
        subject: 'Chrome ore enquiry',
        message: 'Requesting commercial review for chrome ore supply.',
        privacyConsent: true,
        website: '',
        formStartedAt: Date.now() - 4000,
      }),
    );

    const key = 'uuid-test-1234';
    const res1 = await fetch(`${srv.baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Idempotency-Key': key },
      body: form,
    });
    assert.equal(res1.status, 200);
    const json1 = (await res1.json()) as { ok: boolean; reference: string; ackSent: boolean };
    assert.equal(json1.ok, true);
    assert.equal(json1.ackSent, true);
    assert.match(json1.reference, /^GMI-ENQ-/);
    assert.equal(mock.sent.length, 2); // 1 internal + 1 ack

    // Replayed with same Idempotency-Key
    const res2 = await fetch(`${srv.baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Idempotency-Key': key },
      body: form,
    });
    const json2 = (await res2.json()) as { ok: boolean; reference: string };
    assert.equal(json2.reference, json1.reference);
    assert.equal(mock.sent.length, 2); // No duplicate emails sent!
  } finally {
    await srv.close();
  }
});

test('POST /api/contact returns ackSent: false without retrying internal email if only ack fails', async () => {
  const mock = new MockEmailService('fail-ack');
  const srv = await startTestApp(mock);
  try {
    const form = new FormData();
    form.append(
      'payload',
      JSON.stringify({
        fullName: 'Nadia Al Lawati',
        email: 'nadia@example.com',
        countryCode: '+968',
        mobileNumber: '93334444',
        country: 'Oman',
        enquiryType: 'General Enquiry',
        subject: 'General inquiry',
        message: 'Testing acknowledgement failure behaviour cleanly.',
        privacyConsent: true,
        website: '',
        formStartedAt: Date.now() - 4000,
      }),
    );

    const res = await fetch(`${srv.baseUrl}/api/contact`, { method: 'POST', body: form });
    assert.equal(res.status, 200);
    const json = (await res.json()) as { ok: boolean; ackSent: boolean };
    assert.equal(json.ok, true);
    assert.equal(json.ackSent, false);
    assert.equal(mock.sent.length, 1); // Only 1 internal email sent
  } finally {
    await srv.close();
  }
});

test('POST /api/contact returns 502 when internal email fails', async () => {
  const mock = new MockEmailService('fail-internal');
  const srv = await startTestApp(mock);
  try {
    const form = new FormData();
    form.append(
      'payload',
      JSON.stringify({
        fullName: 'Omar Al Said',
        email: 'omar@example.com',
        countryCode: '+968',
        mobileNumber: '95556666',
        country: 'Oman',
        enquiryType: 'General Enquiry',
        subject: 'Delivery failure test',
        message: 'Should fail cleanly when internal email cannot be delivered.',
        privacyConsent: true,
        website: '',
        formStartedAt: Date.now() - 4000,
      }),
    );

    const res = await fetch(`${srv.baseUrl}/api/contact`, { method: 'POST', body: form });
    assert.equal(res.status, 502);
    const json = (await res.json()) as { ok: boolean; code: string };
    assert.equal(json.ok, false);
    assert.equal(json.code, 'DELIVERY_FAILED');
  } finally {
    await srv.close();
  }
});

test('classifyEmailError treats auth and 5xx SMTP rejections as non-retryable', () => {
  assert.deepEqual(classifyEmailError({ code: 'EAUTH', responseCode: 535 }), {
    code: 'EAUTH',
    responseCode: 535,
    retryable: false,
  });
  assert.deepEqual(classifyEmailError({ code: 'ETIMEDOUT' }), {
    code: 'ETIMEDOUT',
    responseCode: undefined,
    retryable: true,
  });
  assert.deepEqual(classifyEmailError(new Error('EMAIL_NOT_CONFIGURED')), {
    code: 'EMAIL_NOT_CONFIGURED',
    responseCode: undefined,
    retryable: false,
  });
});

test('loadConfig auto-detects SMTP provider and forces TLS on port 465', () => {
  const prev = {
    EMAIL_PROVIDER: process.env.EMAIL_PROVIDER,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    EMAIL_FROM: process.env.EMAIL_FROM,
    FROM_EMAIL: process.env.FROM_EMAIL,
  };
  try {
    delete process.env.EMAIL_PROVIDER;
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
    delete process.env.FROM_EMAIL;
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '465';
    process.env.SMTP_SECURE = 'false';
    process.env.SMTP_USER = 'noreply@example.com';
    process.env.SMTP_PASS = 'secret';

    const cfg = loadConfig();
    assert.equal(cfg.emailProvider, 'smtp');
    assert.equal(cfg.smtpPort, 465);
    assert.equal(cfg.smtpSecure, true);
    assert.equal(cfg.emailFrom, 'noreply@example.com');
  } finally {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});
