import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { adminTicketUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const staff = await requireStaff();
  if (!staff) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminTicketUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid ticket update payload." },
      { status: 400 }
    );
  }

  const existing = await db.ticket.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const updated = await db.ticket.update({
    where: { id: params.id },
    data: {
      status: parsed.data.status,
      priority: parsed.data.priority,
      assignedToId:
        parsed.data.assignedToId === undefined
          ? existing.assignedToId
          : parsed.data.assignedToId || null,
    },
  });

  await db.auditLog.create({
    data: {
      actor: staff.email,
      action: "TICKET_UPDATED",
      entity: "Ticket",
      entityId: updated.id,
      metadata: {
        reference: updated.reference,
        status: updated.status,
        priority: updated.priority,
        assignedToId: updated.assignedToId,
      },
    },
  });

  return NextResponse.json({ ok: true, ticket: updated });
}
