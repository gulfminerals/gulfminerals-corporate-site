import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { adminUserUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  if (params.id === admin.id) {
    return NextResponse.json(
      { error: "You cannot change your own administrator role." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const updated = await db.user.update({
    where: { id: params.id },
    data: { role: parsed.data.role },
    select: { id: true, name: true, email: true, role: true },
  });

  await db.auditLog.create({
    data: {
      actor: admin.email,
      action: "USER_ROLE_UPDATED",
      entity: "User",
      entityId: updated.id,
      metadata: { targetEmail: updated.email, role: updated.role },
    },
  });

  return NextResponse.json({ ok: true, user: updated });
}
