import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ticketReplySchema } from "@/lib/validation";
import { sendMail, escapeHtml, renderEmailTemplate } from "@/lib/mail";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ticket = await db.ticket.findUnique({ where: { id: params.id } });
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const isStaff = ["ADMIN", "SALES", "SUPPORT"].includes(user.role);
  if (!isStaff && ticket.customerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = ticketReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reply." },
      { status: 400 }
    );
  }

  const internal = isStaff ? Boolean(parsed.data.internal) : false;

  const reply = await db.ticketReply.create({
    data: {
      ticketId: ticket.id,
      author: `${user.name} (${isStaff ? user.role : "Customer"})`,
      message: parsed.data.message,
      internal,
    },
  });

  // Automatically update ticket status on reply
  const nextStatus = isStaff
    ? internal
      ? ticket.status
      : "WAITING_CUSTOMER"
    : ticket.status === "WAITING_CUSTOMER"
    ? "IN_PROGRESS"
    : ticket.status;

  if (nextStatus !== ticket.status) {
    await db.ticket.update({
      where: { id: ticket.id },
      data: { status: nextStatus },
    });
  }

  await db.auditLog.create({
    data: {
      actor: user.email,
      action: internal ? "TICKET_INTERNAL_NOTE" : "TICKET_REPLIED",
      entity: "Ticket",
      entityId: ticket.id,
      metadata: { reference: ticket.reference, internal },
    },
  });

  if (isStaff && !internal) {
    const html = renderEmailTemplate(
      `Update on Support Ticket ${ticket.reference}`,
      `<p>Dear ${escapeHtml(ticket.contactName)},</p>
       <p>Our team has posted a new response to your ticket (<strong>${escapeHtml(ticket.subject)}</strong>):</p>
       <blockquote style="border-left:3px solid #C88A2E;padding-left:14px;margin:16px 0;color:#334155;">${escapeHtml(parsed.data.message).replace(/\n/g, "<br/>")}</blockquote>
       <p>Sign in to the Gulf Minerals portal to view the full thread and reply.</p>`
    );
    await Promise.allSettled([
      sendMail(ticket.contactEmail, `Reply on Ticket ${ticket.reference}: ${ticket.subject}`, html),
    ]);
  }

  return NextResponse.json({ ok: true, reply, status: nextStatus });
}
