import express, { type Request, type Response } from 'express';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import { ZodError } from 'zod';
import { contactPayloadSchema, quotationPayloadSchema } from '../../src/validations/forms.js';
import { UPLOAD_RULES } from '../../src/data/quotationOptions.js';
import type { ServerConfig } from '../config/env.js';
import { formatMuscatDateTime, generateEnquiryReference } from '../utils/reference.js';
import { IdempotencyStore } from '../utils/idempotency.js';
import { validateUploadedFiles } from '../utils/fileGuard.js';
import { sanitizeSubjectPart } from '../utils/escapeHtml.js';
import { buildCustomerAckEmail, buildInternalEnquiryEmail, type EmailRow } from '../templates/emailTemplates.js';
import { EmailService, classifyEmailError, isEmailProviderConfigured } from '../services/emailService.js';

interface StoredResult {
  status: number;
  body: Record<string, unknown>;
}

const MIN_SUBMIT_MS = 1200;

function logStructured(event: {
  route: string;
  reference?: string;
  status: number;
  durationMs: number;
  note?: string;
  errorCode?: string;
  responseCode?: number;
}) {
  // Strictly redacted: never logs customer details, file contents, or credentials
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      ...event,
    }),
  );
}

function mapZodErrors(err: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join('.') || 'payload';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

export function createApiRouter(config: ServerConfig, customEmailService?: EmailService) {
  const router = express.Router();
  const emailService = customEmailService || new EmailService(config);
  const idempotencyStore = new IdempotencyStore<StoredResult>();

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: config.maxUploadSizeMb * 1024 * 1024,
      files: UPLOAD_RULES.maxFiles,
      fields: 5,
      fieldSize: 512 * 1024,
    },
  });

  const submitLimiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      ok: false,
      code: 'RATE_LIMITED',
      message: 'Too many submissions from this connection. Please wait before trying again.',
    },
  });

  router.get('/health', (_req: Request, res: Response) => {
    res.json({ ok: true, status: 'healthy' });
  });

  router.get('/ready', async (req: Request, res: Response) => {
    const configured = isEmailProviderConfigured(config);
    const shouldVerify = req.query.verify === '1' || req.query.verify === 'true';

    if (!configured) {
      res.status(503).json({
        ok: false,
        emailProvider: config.emailProvider,
        emailConfigured: false,
        maxUploadSizeMb: config.maxUploadSizeMb,
      });
      return;
    }

    if (shouldVerify) {
      const check = await emailService.verifyConnection();
      res.status(check.ok ? 200 : 503).json({
        ok: check.ok,
        emailProvider: config.emailProvider,
        emailConfigured: true,
        smtpVerified: check.ok,
        maxUploadSizeMb: config.maxUploadSizeMb,
        ...(check.code ? { errorCode: check.code } : {}),
        ...(check.responseCode !== undefined ? { responseCode: check.responseCode } : {}),
      });
      return;
    }

    res.status(200).json({
      ok: true,
      emailProvider: config.emailProvider,
      emailConfigured: true,
      maxUploadSizeMb: config.maxUploadSizeMb,
    });
  });

  function parseMultipartPayload(req: Request): unknown | null {
    if (!req.body || typeof req.body.payload !== 'string') {
      return null;
    }
    try {
      return JSON.parse(req.body.payload);
    } catch {
      return null;
    }
  }

  router.post(
    '/contact',
    submitLimiter,
    upload.array('files', UPLOAD_RULES.maxFiles),
    async (req: Request, res: Response) => {
      const started = Date.now();
      const idempotencyKey = String(req.headers['idempotency-key'] || '').trim().slice(0, 128);

      if (idempotencyKey) {
        const cached = idempotencyStore.get(`contact:${idempotencyKey}`);
        if (cached) {
          logStructured({
            route: '/api/contact',
            reference: String(cached.body.reference || ''),
            status: cached.status,
            durationMs: Date.now() - started,
            note: 'idempotent_replay',
          });
          res.status(cached.status).json(cached.body);
          return;
        }
      }

      const rawPayload = parseMultipartPayload(req);
      if (!rawPayload || typeof rawPayload !== 'object') {
        res.status(400).json({ ok: false, code: 'INVALID_PAYLOAD', message: 'Invalid enquiry payload.' });
        return;
      }

      const parsed = contactPayloadSchema.safeParse(rawPayload);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Please review the highlighted fields.',
          fieldErrors: mapZodErrors(parsed.error),
        });
        return;
      }

      const data = parsed.data;
      if (data.website || Date.now() - data.formStartedAt < MIN_SUBMIT_MS) {
        res.status(400).json({ ok: false, code: 'SUBMISSION_REJECTED', message: 'Submission could not be processed.' });
        return;
      }

      const incomingFiles = (req.files as Express.Multer.File[]) || [];
      const fileCheck = validateUploadedFiles(incomingFiles, config.maxUploadSizeMb * 1024 * 1024);
      if (!fileCheck.ok) {
        res.status(400).json({ ok: false, code: 'INVALID_FILE', message: fileCheck.message });
        return;
      }

      const reference = generateEnquiryReference('ENQ');
      const submittedAtOman = formatMuscatDateTime();
      const categoryLabel = sanitizeSubjectPart(data.enquiryType);

      const customerRows: EmailRow[] = [
        { label: 'Full Name', value: data.fullName },
        { label: 'Company', value: data.companyName || 'Not provided' },
        { label: 'Email', value: data.email },
        { label: 'Mobile', value: `${data.countryCode} ${data.mobileNumber}` },
        { label: 'Country', value: data.country },
      ];

      const detailRows: EmailRow[] = [
        { label: 'Enquiry Type', value: data.enquiryType },
        { label: 'Subject', value: data.subject },
        { label: 'Message', value: data.message },
      ];

      const internalEmail = buildInternalEnquiryEmail({
        subject: `[Gulf Minerals] New Enquiry | ${categoryLabel} | ${reference}`,
        heading: 'New Website Enquiry',
        reference,
        submittedAtOman,
        customerRows,
        detailRows,
        attachmentNames: fileCheck.attachments.map((a) => a.originalName),
        siteUrl: config.siteUrl,
      });

      try {
        await emailService.sendWithRetry({
          to: config.enquiryRecipient,
          replyTo: data.email,
          ...internalEmail,
          attachments: fileCheck.attachments,
        });
      } catch (err) {
        const isNotConfigured = err instanceof Error && err.message === 'EMAIL_NOT_CONFIGURED';
        const errorInfo = classifyEmailError(err);
        logStructured({
          route: '/api/contact',
          reference,
          status: isNotConfigured ? 503 : 502,
          durationMs: Date.now() - started,
          note: isNotConfigured ? 'email_not_configured' : 'internal_send_failed',
          errorCode: errorInfo.code,
          responseCode: errorInfo.responseCode,
        });
        res.status(isNotConfigured ? 503 : 502).json({
          ok: false,
          code: isNotConfigured ? 'EMAIL_NOT_CONFIGURED' : 'DELIVERY_FAILED',
          message: isNotConfigured
            ? 'Email delivery is not configured on this server yet. Your details have been kept—please configure RESEND_API_KEY or SMTP settings or email info@gulfminerals.net directly.'
            : 'We could not deliver your enquiry at this moment. Please retry — your entered values have been kept.',
        });
        return;
      }

      // Send customer acknowledgement only after internal delivery succeeded
      let ackSent = true;
      let ackErrorInfo: ReturnType<typeof classifyEmailError> | undefined;
      try {
        const ackEmail = buildCustomerAckEmail({
          customerName: data.fullName,
          reference,
          summaryRows: [
            { label: 'Enquiry Type', value: data.enquiryType },
            { label: 'Subject', value: data.subject },
          ],
          groupSiteUrl: config.groupSiteUrl,
          siteUrl: config.siteUrl,
        });
        await emailService.sendWithRetry({
          to: data.email,
          ...ackEmail,
        });
      } catch (ackErr) {
        ackSent = false;
        ackErrorInfo = classifyEmailError(ackErr);
      }

      const resultBody = { ok: true, reference, ackSent };
      if (idempotencyKey) {
        idempotencyStore.set(`contact:${idempotencyKey}`, { status: 200, body: resultBody });
      }

      logStructured({
        route: '/api/contact',
        reference,
        status: 200,
        durationMs: Date.now() - started,
        note: ackSent ? 'delivered' : 'delivered_ack_failed',
        ...(ackErrorInfo ? { errorCode: ackErrorInfo.code, responseCode: ackErrorInfo.responseCode } : {}),
      });

      res.status(200).json(resultBody);
    },
  );

  router.post(
    '/quotation',
    submitLimiter,
    upload.array('files', UPLOAD_RULES.maxFiles),
    async (req: Request, res: Response) => {
      const started = Date.now();
      const idempotencyKey = String(req.headers['idempotency-key'] || '').trim().slice(0, 128);

      if (idempotencyKey) {
        const cached = idempotencyStore.get(`rfq:${idempotencyKey}`);
        if (cached) {
          logStructured({
            route: '/api/quotation',
            reference: String(cached.body.reference || ''),
            status: cached.status,
            durationMs: Date.now() - started,
            note: 'idempotent_replay',
          });
          res.status(cached.status).json(cached.body);
          return;
        }
      }

      const rawPayload = parseMultipartPayload(req);
      if (!rawPayload || typeof rawPayload !== 'object') {
        res.status(400).json({ ok: false, code: 'INVALID_PAYLOAD', message: 'Invalid quotation payload.' });
        return;
      }

      const parsed = quotationPayloadSchema.safeParse(rawPayload);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          code: 'VALIDATION_ERROR',
          message: 'Please review the highlighted fields.',
          fieldErrors: mapZodErrors(parsed.error),
        });
        return;
      }

      const data = parsed.data;
      if (data.website || Date.now() - data.formStartedAt < MIN_SUBMIT_MS) {
        res.status(400).json({ ok: false, code: 'SUBMISSION_REJECTED', message: 'Submission could not be processed.' });
        return;
      }

      const incomingFiles = (req.files as Express.Multer.File[]) || [];
      const fileCheck = validateUploadedFiles(incomingFiles, config.maxUploadSizeMb * 1024 * 1024);
      if (!fileCheck.ok) {
        res.status(400).json({ ok: false, code: 'INVALID_FILE', message: fileCheck.message });
        return;
      }

      const reference = generateEnquiryReference('RFQ');
      const submittedAtOman = formatMuscatDateTime();

      const customerRows: EmailRow[] = [
        { label: 'Customer Type', value: data.customer.customerType },
        { label: 'Full Name', value: data.customer.fullName },
        { label: 'Company', value: data.customer.companyName || 'Not provided' },
        { label: 'Email', value: data.customer.email },
        { label: 'Mobile', value: `${data.customer.countryCode} ${data.customer.mobileNumber}` },
        { label: 'Location', value: `${data.customer.city}, ${data.customer.country}` },
        { label: 'Preferred Contact', value: data.customer.preferredContactMethod },
      ];

      const detailRows: EmailRow[] = [];
      let subjectFocus = 'Business Requirement';

      if (data.requirementType === 'minerals' && data.minerals) {
        subjectFocus = data.minerals.lines.map((l) => l.product).join(', ');
        detailRows.push({ label: 'Requirement Type', value: 'Minerals & Commodity Trading' });
        data.minerals.lines.forEach((line, idx) => {
          detailRows.push({
            label: `Line ${idx + 1}`,
            value: `${line.product}${line.customProductName ? ` (${line.customProductName})` : ''} · ${line.quantity} ${line.unit === 'Other' ? line.unitOther : line.unit} · Grade: ${line.grade === 'Other' ? line.gradeOther : line.grade} · Packaging: ${line.packaging === 'Other' ? line.packagingOther : line.packaging} · Frequency: ${line.purchaseFrequency} · Delivery: ${line.requiredDelivery}${line.requiredDeliveryDate ? ` (${line.requiredDeliveryDate})` : ''} · Certificates: ${line.certificates}`,
          });
        });
        const s = data.minerals.shipping;
        detailRows.push({
          label: 'Destination',
          value: `${s.destinationCity}, ${s.destinationCountry}${s.destinationPort ? ` (Port: ${s.destinationPort})` : ''}`,
        });
        detailRows.push({
          label: 'Preferred Origin',
          value: s.preferredOrigin === 'Other' ? s.preferredOriginOther : s.preferredOrigin,
        });
        detailRows.push({
          label: 'Preferred Freight',
          value: s.preferredFreight === 'Other' ? s.preferredFreightOther : s.preferredFreight,
        });
        detailRows.push({
          label: 'Commercial Term',
          value: `${s.commercialTerm}${s.namedPlace ? ` — ${s.namedPlace}` : ''}`,
        });
      } else if (data.requirementType === 'china-sourcing' && data.chinaSourcing) {
        subjectFocus = 'China Product Sourcing';
        detailRows.push({ label: 'Requirement Type', value: 'Product Sourcing from China' });
        detailRows.push({
          label: 'Categories',
          value: `${data.chinaSourcing.categories.join(', ')}${data.chinaSourcing.otherCategoryText ? ` (${data.chinaSourcing.otherCategoryText})` : ''}`,
        });
        data.chinaSourcing.lines.forEach((line, idx) => {
          const budgetCurrency = line.currency === 'Other' ? line.currencyOther || 'Other' : line.currency;
          detailRows.push({
            label: `Item ${idx + 1}`,
            value: `${line.productName} · ${line.quantity} ${line.unit === 'Other' ? line.unitOther : line.unit} · Customisation: ${line.customisation} · Sample: ${line.sampleRequired}${line.preferredBrand ? ` · Brand: ${line.preferredBrand}` : ''}${line.targetBudget ? ` · Budget: ${line.targetBudget} ${budgetCurrency}` : ''}${line.referenceUrl ? ` · Ref: ${line.referenceUrl}` : ''}`,
          });
        });
        const d = data.chinaSourcing.delivery;
        detailRows.push({ label: 'Destination', value: `${d.destinationCity}, ${d.destinationCountry}` });
        detailRows.push({ label: 'Shipping Method', value: d.preferredShippingMethod });
        detailRows.push({ label: 'Frequency', value: d.purchaseFrequency });
        if (d.requiredDate) {
          detailRows.push({ label: 'Required Delivery Date', value: d.requiredDate });
        }
        if (d.additionalRequirements) {
          detailRows.push({ label: 'Additional Requirements', value: d.additionalRequirements });
        }
      } else if (data.otherRequirement) {
        subjectFocus = data.otherRequirement.enquiryCategory;
        detailRows.push({ label: 'Requirement Type', value: 'Other Business Requirements' });
        detailRows.push({ label: 'Category', value: data.otherRequirement.enquiryCategory });
        detailRows.push({ label: 'Subject', value: data.otherRequirement.subject });
        detailRows.push({ label: 'Description', value: data.otherRequirement.description });
        if (data.otherRequirement.estimatedQuantity) {
          detailRows.push({ label: 'Estimated Quantity', value: data.otherRequirement.estimatedQuantity });
        }
        detailRows.push({ label: 'Location', value: data.otherRequirement.location });
        detailRows.push({ label: 'Timeline', value: data.otherRequirement.expectedTimeline });
        if (data.otherRequirement.remarks) {
          detailRows.push({ label: 'Requirement Remarks', value: data.otherRequirement.remarks });
        }
      }

      if (data.customer.remarks) {
        detailRows.push({ label: 'Customer Remarks', value: data.customer.remarks });
      }

      const internalEmail = buildInternalEnquiryEmail({
        subject: `[Gulf Minerals] New RFQ | ${sanitizeSubjectPart(subjectFocus)} | ${reference}`,
        heading: 'New Quotation Request (RFQ)',
        reference,
        submittedAtOman,
        customerRows,
        detailRows,
        attachmentNames: fileCheck.attachments.map((a) => a.originalName),
        siteUrl: config.siteUrl,
      });

      try {
        await emailService.sendWithRetry({
          to: config.enquiryRecipient,
          replyTo: data.customer.email,
          ...internalEmail,
          attachments: fileCheck.attachments,
        });
      } catch (err) {
        const isNotConfigured = err instanceof Error && err.message === 'EMAIL_NOT_CONFIGURED';
        const errorInfo = classifyEmailError(err);
        logStructured({
          route: '/api/quotation',
          reference,
          status: isNotConfigured ? 503 : 502,
          durationMs: Date.now() - started,
          note: isNotConfigured ? 'email_not_configured' : 'internal_send_failed',
          errorCode: errorInfo.code,
          responseCode: errorInfo.responseCode,
        });
        res.status(isNotConfigured ? 503 : 502).json({
          ok: false,
          code: isNotConfigured ? 'EMAIL_NOT_CONFIGURED' : 'DELIVERY_FAILED',
          message: isNotConfigured
            ? 'Email delivery is not configured on this server yet. Your details have been kept—please configure RESEND_API_KEY or SMTP settings or email info@gulfminerals.net directly.'
            : 'We could not deliver your quotation request at this moment. Please retry — your entered values have been kept.',
        });
        return;
      }

      let ackSent = true;
      let ackErrorInfo: ReturnType<typeof classifyEmailError> | undefined;
      try {
        const ackEmail = buildCustomerAckEmail({
          customerName: data.customer.fullName,
          reference,
          summaryRows: [
            { label: 'Requirement', value: sanitizeSubjectPart(subjectFocus) },
            { label: 'Preferred Contact', value: data.customer.preferredContactMethod },
          ],
          groupSiteUrl: config.groupSiteUrl,
          siteUrl: config.siteUrl,
        });
        await emailService.sendWithRetry({
          to: data.customer.email,
          ...ackEmail,
        });
      } catch (ackErr) {
        ackSent = false;
        ackErrorInfo = classifyEmailError(ackErr);
      }

      const resultBody = { ok: true, reference, ackSent };
      if (idempotencyKey) {
        idempotencyStore.set(`rfq:${idempotencyKey}`, { status: 200, body: resultBody });
      }

      logStructured({
        route: '/api/quotation',
        reference,
        status: 200,
        durationMs: Date.now() - started,
        note: ackSent ? 'delivered' : 'delivered_ack_failed',
        ...(ackErrorInfo ? { errorCode: ackErrorInfo.code, responseCode: ackErrorInfo.responseCode } : {}),
      });

      res.status(200).json(resultBody);
    },
  );

  // Clean error handler for multer upload limits
  router.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
    if (err instanceof multer.MulterError) {
      res.status(400).json({
        ok: false,
        code: 'UPLOAD_ERROR',
        message:
          err.code === 'LIMIT_FILE_SIZE'
            ? `Each attached file must be ${config.maxUploadSizeMb} MB or smaller.`
            : err.code === 'LIMIT_FILE_COUNT'
              ? `Maximum ${UPLOAD_RULES.maxFiles} files are allowed.`
              : 'File upload rejected. Please check file count and size.',
      });
      return;
    }
    next(err);
  });

  return router;
}
