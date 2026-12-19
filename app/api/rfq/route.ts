import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { parseRequestBody } from "@/lib/request";
import { processRfqSubmission } from "@/lib/rfq-service";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`rfq:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many quotation requests from this IP. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  const body = await parseRequestBody(req);
  const user = await getSession();
  const result = await processRfqSubmission(body, user);

  return NextResponse.json(result.body, { status: result.status });
}
