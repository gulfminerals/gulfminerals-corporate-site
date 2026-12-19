import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      service: "gulf-minerals-platform",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Healthcheck failed:", err);
    return NextResponse.json(
      {
        status: "error",
        service: "gulf-minerals-platform",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
