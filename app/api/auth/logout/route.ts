import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";
import { isJsonRequest } from "@/lib/request";

export async function POST(req: Request) {
  clearSession();
  if (isJsonRequest(req)) {
    return NextResponse.json({ ok: true, redirectTo: "/" });
  }
  return NextResponse.redirect(new URL("/", req.url));
}
