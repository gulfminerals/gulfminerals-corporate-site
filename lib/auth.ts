import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const SESSION_COOKIE = "session";
const DEV_FALLBACK_SECRET = "development-only-change-this-secret-32chars";

function getSecretKey(): Uint8Array {
  const raw = process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!raw || raw.length < 32 || raw.includes("replace-with-at-least-32")) {
      throw new Error(
        "SESSION_SECRET must be set to a unique random string of at least 32 characters in production."
      );
    }
    return new TextEncoder().encode(raw);
  }
  return new TextEncoder().encode(raw || DEV_FALLBACK_SECRET);
}

export async function createSession(user: { id: string; role: string; email: string }) {
  const token = await new SignJWT({ role: user.role, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSession() {
  cookies().delete(SESSION_COOKIE);
}

export async function getSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const id = payload.sub;
    if (!id) return null;
    return await db.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true, company: true, phone: true },
    });
  } catch {
    return null;
  }
}

export async function requireStaff() {
  const user = await getSession();
  if (!user || !["ADMIN", "SALES", "SUPPORT"].includes(user.role)) return null;
  return user;
}

export async function requireAdmin() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return null;
  return user;
}
