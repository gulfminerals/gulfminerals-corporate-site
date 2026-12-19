import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { adminProductSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const staff = await requireStaff();
  if (!staff || !["ADMIN", "SALES"].includes(staff.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data." },
      { status: 400 }
    );
  }

  const product = await db.product.upsert({
    where: { slug: parsed.data.slug },
    update: parsed.data,
    create: {
      ...parsed.data,
      galleryImages: [parsed.data.imageUrl],
    },
  });

  await db.auditLog.create({
    data: {
      actor: staff.email,
      action: "PRODUCT_UPSERTED",
      entity: "Product",
      entityId: product.id,
      metadata: { slug: product.slug, name: product.name },
    },
  });

  return NextResponse.json({ ok: true, product });
}
