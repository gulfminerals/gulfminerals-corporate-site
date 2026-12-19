import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { adminRfqUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const staff = await requireStaff();
  if (!staff) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminRfqUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid RFQ update payload." },
      { status: 400 }
    );
  }

  const existing = await db.rfq.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "RFQ not found." }, { status: 404 });
  }

  const updated = await db.rfq.update({
    where: { id: params.id },
    data: {
      status: parsed.data.status,
      quotedAmount: parsed.data.quotedAmount ?? existing.quotedAmount,
      currency: parsed.data.currency ?? existing.currency,
      internalNotes: parsed.data.internalNotes ?? existing.internalNotes,
      assignedToId:
        parsed.data.assignedToId === undefined
          ? existing.assignedToId
          : parsed.data.assignedToId || null,
    },
  });

  await db.auditLog.create({
    data: {
      actor: staff.email,
      action: "RFQ_UPDATED",
      entity: "Rfq",
      entityId: updated.id,
      metadata: {
        reference: updated.reference,
        fromStatus: existing.status,
        toStatus: updated.status,
        quotedAmount: updated.quotedAmount,
        assignedToId: updated.assignedToId,
      },
    },
  });

  return NextResponse.json({ ok: true, rfq: updated });
}
