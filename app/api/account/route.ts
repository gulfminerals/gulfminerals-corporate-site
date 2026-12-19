import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { accountUpdateSchema } from "@/lib/validation";

export async function PATCH(req: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = accountUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid account details." },
      { status: 400 }
    );
  }

  const updated = await db.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      company: parsed.data.company,
      phone: parsed.data.phone,
    },
    select: { id: true, name: true, email: true, company: true, phone: true, role: true },
  });

  await db.auditLog.create({
    data: {
      actor: user.email,
      action: "ACCOUNT_UPDATED",
      entity: "User",
      entityId: user.id,
    },
  });

  return NextResponse.json({ ok: true, user: updated });
}
