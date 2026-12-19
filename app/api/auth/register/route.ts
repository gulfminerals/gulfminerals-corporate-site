import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { sendMail, escapeHtml, renderEmailTemplate } from "@/lib/mail";
import { registerSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseRequestBody, isJsonRequest } from "@/lib/request";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  const body = await parseRequestBody(req);
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, redirectTo: "/dashboard" });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please provide a valid name, business email, and a password of at least 12 characters.",
      },
      { status: 400 }
    );
  }

  const { name, company, phone, password } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  if (await db.user.findUnique({ where: { email } })) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db.user.create({
    data: { name, company, email, phone, passwordHash, role: "CUSTOMER" },
  });

  await createSession(user);
  await db.auditLog.create({
    data: { actor: user.email, action: "USER_REGISTERED", entity: "User", entityId: user.id },
  });

  const emailBody = renderEmailTemplate(
    "Welcome to Gulf Minerals",
    `<p>Hello ${escapeHtml(name)},</p>
     <p>Your Gulf Minerals buyer portal account is now active. You can submit quotation requests, track active enquiries, and communicate with our trading and support teams.</p>`
  );

  await Promise.allSettled([
    sendMail(email, "Your Gulf Minerals account is ready", emailBody),
  ]);

  if (isJsonRequest(req)) {
    return NextResponse.json({ ok: true, redirectTo: "/dashboard" });
  }
  return NextResponse.redirect(new URL("/dashboard", req.url));
}
