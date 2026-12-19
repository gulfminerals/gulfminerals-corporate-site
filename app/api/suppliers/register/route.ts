import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { supplierRegisterSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseRequestBody } from "@/lib/request";
import { sendMail, escapeHtml, renderEmailTemplate } from "@/lib/mail";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`supplier:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const body = await parseRequestBody(req);
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, reference: "GM-SUPP-PENDING" });
  }

  const parsed = supplierRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please complete all required supplier fields." },
      { status: 400 }
    );
  }

  const { website: _honeypot, ...d } = parsed.data;
  void _honeypot;

  const reference = `GM-SUPP-${Date.now().toString(36).toUpperCase()}`;
  const supplier = await db.supplier.create({
    data: { ...d, reference },
  });

  await db.auditLog.create({
    data: {
      actor: d.contactEmail,
      action: "SUPPLIER_REGISTERED",
      entity: "Supplier",
      entityId: supplier.id,
      metadata: { reference, companyName: d.companyName, country: d.country },
    },
  });

  const supplierHtml = renderEmailTemplate(
    `Supplier Application Received — ${reference}`,
    `<p>Dear ${escapeHtml(d.contactName)},</p>
     <p>Thank you for registering <strong>${escapeHtml(d.companyName)}</strong> with Gulf Minerals.</p>
     <p><strong>Reference:</strong> ${escapeHtml(reference)}<br/><strong>Commodities:</strong> ${escapeHtml(d.productsOffered)}</p>
     <p>Our sourcing and compliance team will review your capabilities and contact you if verification documents or assay reports are required.</p>`
  );

  const internalHtml = renderEmailTemplate(
    `New Supplier Registration — ${reference}`,
    `<p><strong>Company:</strong> ${escapeHtml(d.companyName)} (${escapeHtml(d.country)})</p>
     <p><strong>Contact:</strong> ${escapeHtml(d.contactName)} — ${escapeHtml(d.contactEmail)}</p>
     <p><strong>Products Offered:</strong> ${escapeHtml(d.productsOffered)}</p>
     <p><strong>Origin Ports:</strong> ${escapeHtml(d.originPorts || "N/A")}</p>`
  );

  await Promise.allSettled([
    sendMail(d.contactEmail, `Gulf Minerals Supplier Registration: ${reference}`, supplierHtml),
    sendMail(
      process.env.SUPPORT_EMAIL || process.env.ADMIN_EMAIL || d.contactEmail,
      `New Supplier Application ${reference}: ${d.companyName}`,
      internalHtml
    ),
  ]);

  return NextResponse.json({ ok: true, id: supplier.id, reference });
}
