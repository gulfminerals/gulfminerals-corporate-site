import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rfqSchema } from "@/lib/validation";
import { sendMail, escapeHtml, renderEmailTemplate } from "@/lib/mail";
import { getSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseRequestBody } from "@/lib/request";

function generateReference(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`rfq:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many quotation requests from this IP. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const body = await parseRequestBody(req);
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, reference: generateReference("GM-RFQ") });
  }

  const parsed = rfqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please complete all required fields.",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { website: _honeypot, ...d } = parsed.data;
  void _honeypot;
  const user = await getSession();
  const reference = generateReference("GM-RFQ");

  const row = await db.rfq.create({
    data: { ...d, reference, customerId: user?.id },
  });

  await db.auditLog.create({
    data: {
      actor: user?.email || d.contactEmail,
      action: "RFQ_CREATED",
      entity: "Rfq",
      entityId: row.id,
      metadata: { reference, product: d.product, destination: d.destination },
    },
  });

  const customerHtml = renderEmailTemplate(
    `Enquiry Received — ${reference}`,
    `<p>Dear ${escapeHtml(d.contactName)},</p>
     <p>Thank you for contacting Gulf Minerals. We have logged your request for quotation.</p>
     <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
       <tr><td style="padding:6px 0;color:#64748B;">Reference</td><td style="padding:6px 0;font-weight:bold;">${escapeHtml(reference)}</td></tr>
       <tr><td style="padding:6px 0;color:#64748B;">Product</td><td style="padding:6px 0;">${escapeHtml(d.product)}</td></tr>
       <tr><td style="padding:6px 0;color:#64748B;">Quantity</td><td style="padding:6px 0;">${escapeHtml(d.quantity)}</td></tr>
       <tr><td style="padding:6px 0;color:#64748B;">Destination</td><td style="padding:6px 0;">${escapeHtml(d.destination)}</td></tr>
     </table>
     <p>Our trading desk will review your specifications, availability, and freight options and respond promptly.</p>`
  );

  const internalHtml = renderEmailTemplate(
    `New RFQ ${reference}`,
    `<p><strong>Contact:</strong> ${escapeHtml(d.contactName)} (${escapeHtml(d.contactEmail)})</p>
     <p><strong>Company:</strong> ${escapeHtml(d.company || "N/A")} &bull; <strong>Phone:</strong> ${escapeHtml(d.contactPhone || "N/A")}</p>
     <p><strong>Enquiry Type:</strong> ${escapeHtml(d.enquiryType)}</p>
     <p><strong>Product:</strong> ${escapeHtml(d.product)} &bull; <strong>Quantity:</strong> ${escapeHtml(d.quantity)}</p>
     <p><strong>Destination:</strong> ${escapeHtml(d.destination)} &bull; <strong>Incoterms:</strong> ${escapeHtml(d.incoterms || "N/A")}</p>
     <p><strong>Required Date:</strong> ${escapeHtml(d.requiredDate || "Flexible")}</p>
     <p><strong>Specifications:</strong><br/>${escapeHtml(d.specifications).replace(/\n/g, "<br/>")}</p>
     ${d.message ? `<p><strong>Additional Notes:</strong><br/>${escapeHtml(d.message).replace(/\n/g, "<br/>")}</p>` : ""}`
  );

  await Promise.allSettled([
    sendMail(d.contactEmail, `Gulf Minerals RFQ Received: ${reference}`, customerHtml),
    sendMail(
      process.env.SUPPORT_EMAIL || process.env.ADMIN_EMAIL || d.contactEmail,
      `New RFQ ${reference} — ${d.product}`,
      internalHtml
    ),
  ]);

  return NextResponse.json({ ok: true, id: row.id, reference });
}
