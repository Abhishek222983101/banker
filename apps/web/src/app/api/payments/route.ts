import { NextResponse } from "next/server";
import { readPaymentsApiStatus } from "@/lib/server/chain";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const data = await readPaymentsApiStatus();
    return NextResponse.json({ ok: true, ...data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Payments API unavailable" }, { status: 502 });
  }
}
