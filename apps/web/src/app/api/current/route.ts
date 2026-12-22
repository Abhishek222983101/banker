import { NextResponse } from "next/server";
import { latestEpisodeSummary } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await latestEpisodeSummary();
    return NextResponse.json({ ok: true, ...data, serverNow: Math.floor(Date.now() / 1000) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 });
  }
}
