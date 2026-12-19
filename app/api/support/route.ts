import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ticketSchema } from "@/lib/validation";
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
  const rl = checkRateLimit(`support:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many support requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const body = await parseRequestBody(req);
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, reference: generateReference("GM-SUP") });
  }

  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check all required fields." },
      { status: 400 }
    );
  }

  const { website: _honeypot, ...d } = parsed.data;
  void _honeypot;
  const user = await getSession();
  const reference = generateReference("GM-SUP");

  const ticket = await db.ticket.create({
    data: { ...d, reference, customerId: user?.id },
  });

  await db.auditLog.create({
    data: {
      actor: user?.email || d.contactEmail,
      action: "TICKET_CREATED",
      entity: "Ticket",
      entityId: ticket.id,
      metadata: { reference, category: d.category },
    },
  });

  const customerHtml = renderEmailTemplate(
    `Support Request Logged — ${reference}`,
    `<p>Dear ${escapeHtml(d.contactName)},</p>
     <p>We have received your support request under <strong>${escapeHtml(d.category)}</strong>.</p>
     <p><strong>Reference:</strong> ${escapeHtml(reference)}<br/><strong>Subject:</strong> ${escapeHtml(d.subject)}</p>
     <p>Our customer care team will review and respond shortly.</p>`
  );

  const internalHtml = renderEmailTemplate(
    `New Support Ticket ${reference}`,
    `<p><strong>From:</strong> ${escapeHtml(d.contactName)} (${escapeHtml(d.contactEmail)})</p>
     <p><strong>Category:</strong> ${escapeHtml(d.category)}</p>
     <p><strong>Subject:</strong> ${escapeHtml(d.subject)}</p>
     <p><strong>Message:</strong><br/>${escapeHtml(d.message).replace(/\n/g, "<br/>")}</p>`
  );

  await Promise.allSettled([
    sendMail(d.contactEmail, `Gulf Minerals Support: ${reference}`, customerHtml),
    sendMail(
      process.env.SUPPORT_EMAIL || process.env.ADMIN_EMAIL || d.contactEmail,
      `New Support Ticket ${reference}`,
      internalHtml
    ),
  ]);

  return NextResponse.json({ ok: true, id: ticket.id, reference });
}
