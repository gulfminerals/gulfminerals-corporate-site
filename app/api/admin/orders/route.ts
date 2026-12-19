import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { adminOrderCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const staff = await requireStaff();
  if (!staff || !["ADMIN", "SALES"].includes(staff.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminOrderCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid order data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const orderNumber = `GM-ORD-${Date.now().toString(36).toUpperCase()}`;

  const matchedUser = await db.user.findUnique({
    where: { email: d.customerEmail.toLowerCase() },
    select: { id: true },
  });

  const order = await db.order.create({
    data: {
      orderNumber,
      rfqId: d.rfqId || null,
      customerId: matchedUser?.id || null,
      customerEmail: d.customerEmail.toLowerCase(),
      customerName: d.customerName,
      company: d.company || null,
      product: d.product,
      quantity: d.quantity,
      totalAmount: d.totalAmount || null,
      currency: d.currency,
      incoterms: d.incoterms || null,
      loadingPort: d.loadingPort || null,
      dischargePort: d.dischargePort,
      vesselOrCarrier: d.vesselOrCarrier || null,
      trackingNumber: d.trackingNumber || null,
      etaDate: d.etaDate || null,
      events: {
        create: {
          status: "CONFIRMED",
          location: d.loadingPort || "Dubai Commercial Desk",
          notes: "Order confirmed and logged for sourcing & logistics coordination.",
          recordedBy: staff.email,
        },
      },
    },
  });

  await db.auditLog.create({
    data: {
      actor: staff.email,
      action: "ORDER_CREATED",
      entity: "Order",
      entityId: order.id,
      metadata: { orderNumber, product: order.product, dischargePort: order.dischargePort },
    },
  });

  return NextResponse.json({ ok: true, order });
}
