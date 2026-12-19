import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { adminProductSpecSchema } from "@/lib/validation";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const staff = await requireStaff();
  if (!staff || !["ADMIN", "SALES"].includes(staff.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminProductSpecSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid specification." },
      { status: 400 }
    );
  }

  const count = await db.productSpecification.count({ where: { productId: params.id } });
  const spec = await db.productSpecification.create({
    data: {
      productId: params.id,
      ...parsed.data,
      sortOrder: count + 1,
    },
  });

  await db.auditLog.create({
    data: {
      actor: staff.email,
      action: "PRODUCT_SPEC_ADDED",
      entity: "ProductSpecification",
      entityId: spec.id,
      metadata: { productId: params.id, parameter: spec.parameter, dataSource: spec.dataSource },
    },
  });

  return NextResponse.json({ ok: true, spec });
}

export async function DELETE(req: Request) {
  const staff = await requireStaff();
  if (!staff || !["ADMIN", "SALES"].includes(staff.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(req.url);
  const specId = url.searchParams.get("specId");
  if (!specId) {
    return NextResponse.json({ error: "specId is required." }, { status: 400 });
  }

  await db.productSpecification.delete({ where: { id: specId } });
  return NextResponse.json({ ok: true });
}
