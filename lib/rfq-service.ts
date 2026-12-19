import { db } from "@/lib/db";
import { rfqSchema } from "@/lib/validation";
import { sendMail, escapeHtml, renderEmailTemplate } from "@/lib/mail";

export interface NotificationOutcome {
  sent: boolean;
  reason?: string;
}

export interface RfqServiceDeps {
  createRfq: (data: Record<string, unknown>) => Promise<{ id: string }>;
  updateRfqNotes: (id: string, internalNotes: string) => Promise<void>;
  createAuditLog: (data: {
    actor: string;
    action: string;
    entity: string;
    entityId: string;
    metadata?: Record<string, unknown>;
  }) => Promise<void>;
  sendEmail: (
    to: string,
    subject: string,
    html: string
  ) => Promise<{ sent: boolean; reason?: string }>;
  salesRecipient: string;
}

const defaultDeps: RfqServiceDeps = {
  createRfq: async (data) => {
    const row = await db.rfq.create({ data: data as Parameters<typeof db.rfq.create>[0]["data"] });
    return { id: row.id };
  },
  updateRfqNotes: async (id, internalNotes) => {
    await db.rfq.update({ where: { id }, data: { internalNotes } });
  },
  createAuditLog: async (data) => {
    await db.auditLog.create({
      data: {
        actor: data.actor,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        metadata: data.metadata as object | undefined,
      },
    });
  },
  sendEmail: sendMail,
  salesRecipient:
    process.env.SALES_EMAIL || process.env.SUPPORT_EMAIL || process.env.ADMIN_EMAIL || "",
};

export function generateRfqReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `GM-RFQ-${ts}-${rand}`;
}

async function attemptSend(
  sendEmail: RfqServiceDeps["sendEmail"],
  to: string,
  subject: string,
  html: string
): Promise<NotificationOutcome> {
  if (!to) {
    return { sent: false, reason: "NO_RECIPIENT_CONFIGURED" };
  }
  try {
    const res = await sendEmail(to, subject, html);
    return res.sent ? { sent: true } : { sent: false, reason: res.reason || "SEND_SKIPPED" };
  } catch (err) {
    console.error("RFQ email delivery error:", subject, err);
    return { sent: false, reason: "DELIVERY_FAILED" };
  }
}

export async function processRfqSubmission(
  rawBody: Record<string, unknown>,
  user: { id: string; email: string } | null,
  deps: RfqServiceDeps = defaultDeps
) {
  if (typeof rawBody.website === "string" && rawBody.website.trim().length > 0) {
    return {
      status: 200 as const,
      body: { ok: true, reference: generateRfqReference() },
    };
  }

  const parsed = rfqSchema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      status: 400 as const,
      body: {
        error: parsed.error.issues[0]?.message || "Please complete all required fields.",
        details: parsed.error.flatten(),
      },
    };
  }

  const { website: _honeypot, source, grade, purchaseFrequency, ...d } = parsed.data;
  void _honeypot;

  if (source === "advanced_rfq" && d.specifications.trim().length < 5) {
    return {
      status: 400 as const,
      body: {
        error: "Please provide technical specifications, grade, size, or packing details.",
      },
    };
  }

  const summaryParts = [
    grade ? `Grade / Specification: ${grade}` : null,
    purchaseFrequency ? `Purchase Frequency: ${purchaseFrequency}` : null,
    d.specifications.trim() || null,
  ].filter(Boolean);

  const resolvedSpecifications =
    summaryParts.join(" | ") ||
    d.message.trim() ||
    "Standard commercial quotation enquiry (submitted via /quote).";

  const reference = generateRfqReference();

  // 1. Save enquiry in PostgreSQL BEFORE attempting email delivery
  const row = await deps.createRfq({
    ...d,
    specifications: resolvedSpecifications,
    reference,
    customerId: user?.id ?? null,
  });

  await deps.createAuditLog({
    actor: user?.email || d.contactEmail,
    action: "RFQ_CREATED",
    entity: "Rfq",
    entityId: row.id,
    metadata: {
      reference,
      product: d.product,
      grade: grade || null,
      purchaseFrequency: purchaseFrequency || null,
      destination: d.destination,
      source,
    },
  });

  // 2. Attempt customer acknowledgement and sales notification
  const customerHtml = renderEmailTemplate(
    `Enquiry Received — ${reference}`,
    `<p>Dear ${escapeHtml(d.contactName)},</p>
     <p>Thank you for contacting Gulf Minerals. We have logged your quotation request.</p>
     <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
       <tr><td style="padding:6px 0;color:#64748B;">Reference</td><td style="padding:6px 0;font-weight:bold;">${escapeHtml(reference)}</td></tr>
       <tr><td style="padding:6px 0;color:#64748B;">Product</td><td style="padding:6px 0;">${escapeHtml(d.product)}</td></tr>
       ${grade ? `<tr><td style="padding:6px 0;color:#64748B;">Grade</td><td style="padding:6px 0;">${escapeHtml(grade)}</td></tr>` : ""}
       <tr><td style="padding:6px 0;color:#64748B;">Quantity</td><td style="padding:6px 0;">${escapeHtml(d.quantity)}</td></tr>
       ${purchaseFrequency ? `<tr><td style="padding:6px 0;color:#64748B;">Purchase Frequency</td><td style="padding:6px 0;">${escapeHtml(purchaseFrequency)}</td></tr>` : ""}
       <tr><td style="padding:6px 0;color:#64748B;">Destination</td><td style="padding:6px 0;">${escapeHtml(d.destination)}</td></tr>
     </table>
     <p>Our sales team has received your enquiry and will review availability and follow up with you directly.</p>`
  );

  const internalHtml = renderEmailTemplate(
    `New RFQ ${reference}`,
    `<p><strong>Source:</strong> ${escapeHtml(source)}</p>
     <p><strong>Contact:</strong> ${escapeHtml(d.contactName)} (${escapeHtml(d.contactEmail)})</p>
     <p><strong>Company:</strong> ${escapeHtml(d.company || "N/A")} &bull; <strong>Phone:</strong> ${escapeHtml(d.contactPhone || "N/A")}</p>
     <p><strong>Product:</strong> ${escapeHtml(d.product)} &bull; <strong>Grade:</strong> ${escapeHtml(grade || "Not specified")}</p>
     <p><strong>Quantity:</strong> ${escapeHtml(d.quantity)} &bull; <strong>Purchase Frequency:</strong> ${escapeHtml(purchaseFrequency || "Not specified")}</p>
     <p><strong>Destination:</strong> ${escapeHtml(d.destination)}</p>
     <p><strong>Details / Specifications:</strong><br/>${escapeHtml(resolvedSpecifications).replace(/\n/g, "<br/>")}</p>
     ${d.message ? `<p><strong>Message:</strong><br/>${escapeHtml(d.message).replace(/\n/g, "<br/>")}</p>` : ""}`
  );

  const salesTarget = deps.salesRecipient || d.contactEmail;
  const [customerOutcome, salesOutcome] = await Promise.all([
    attemptSend(deps.sendEmail, d.contactEmail, `Gulf Minerals Enquiry Received: ${reference}`, customerHtml),
    attemptSend(deps.sendEmail, salesTarget, `New RFQ ${reference} — ${d.product}`, internalHtml),
  ]);

  // 3. Record notification outcomes in AuditLog and flag failures on the RFQ record
  await deps.createAuditLog({
    actor: "system",
    action: "RFQ_EMAIL_STATUS",
    entity: "Rfq",
    entityId: row.id,
    metadata: {
      reference,
      customerEmailSent: customerOutcome.sent,
      customerEmailReason: customerOutcome.reason || null,
      salesEmailSent: salesOutcome.sent,
      salesEmailReason: salesOutcome.reason || null,
    },
  });

  if (!customerOutcome.sent || !salesOutcome.sent) {
    const alertParts = [];
    if (!salesOutcome.sent) alertParts.push(`Sales alert not sent (${salesOutcome.reason})`);
    if (!customerOutcome.sent) alertParts.push(`Customer ack not sent (${customerOutcome.reason})`);
    await deps.updateRfqNotes(row.id, `[Notification Alert] ${alertParts.join("; ")}`);
  }

  return {
    status: 200 as const,
    body: {
      ok: true,
      id: row.id,
      reference,
      notifications: {
        customer: customerOutcome,
        sales: salesOutcome,
      },
    },
  };
}
