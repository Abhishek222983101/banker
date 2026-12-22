import { NextResponse } from "next/server";
import { readRouterStatus, explorerAddr } from "@/lib/server/chain";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const data = await readRouterStatus();
    return NextResponse.json({ ok: true, ...data, explorer: explorerAddr(data.account) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Router unavailable" }, { status: 502 });
  }
}
