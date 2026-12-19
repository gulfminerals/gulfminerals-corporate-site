import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { adminSupplierUpdateSchema } from "@/lib/validation";
import { sendMail, escapeHtml, renderEmailTemplate } from "@/lib/mail";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const staff = await requireStaff();
  if (!staff) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminSupplierUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid supplier update." },
      { status: 400 }
    );
  }

  const existing = await db.supplier.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Supplier not found." }, { status: 404 });
  }

  const updated = await db.supplier.update({
    where: { id: params.id },
    data: {
      status: parsed.data.status,
      reviewNotes: parsed.data.reviewNotes ?? existing.reviewNotes,
      reviewedBy: staff.email,
    },
  });

  await db.auditLog.create({
    data: {
      actor: staff.email,
      action: "SUPPLIER_REVIEWED",
      entity: "Supplier",
      entityId: updated.id,
      metadata: { reference: updated.reference, status: updated.status },
    },
  });

  if (updated.status === "APPROVED" || updated.status === "REJECTED") {
    const html = renderEmailTemplate(
      `Supplier Application ${updated.status} — ${updated.reference}`,
      `<p>Dear ${escapeHtml(updated.contactName)},</p>
       <p>Your supplier registration for <strong>${escapeHtml(updated.companyName)}</strong> has been updated to: <strong>${escapeHtml(updated.status)}</strong>.</p>
       ${updated.reviewNotes ? `<p><strong>Notes:</strong> ${escapeHtml(updated.reviewNotes)}</p>` : ""}`
    );
    await Promise.allSettled([
      sendMail(updated.contactEmail, `Gulf Minerals Supplier Status: ${updated.reference}`, html),
    ]);
  }

  return NextResponse.json({ ok: true, supplier: updated });
}
