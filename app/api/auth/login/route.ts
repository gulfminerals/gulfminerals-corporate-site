import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseRequestBody, isJsonRequest } from "@/lib/request";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const body = await parseRequestBody(req);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid email or password." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await createSession(user);
  await db.auditLog.create({
    data: { actor: user.email, action: "USER_LOGIN", entity: "User", entityId: user.id },
  });

  const redirectTo = user.role === "CUSTOMER" ? "/dashboard" : "/admin";
  if (isJsonRequest(req)) {
    return NextResponse.json({ ok: true, redirectTo, role: user.role });
  }
  return NextResponse.redirect(new URL(redirectTo, req.url));
}
