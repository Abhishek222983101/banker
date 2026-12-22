import { NextRequest, NextResponse } from "next/server";
import { advanceEpisode, readEpisodeView } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ ok: false, error: "Invalid episode id" }, { status: 400 });
    const out = await advanceEpisode(BigInt(id));
    const view = await readEpisodeView(BigInt(id));
    return NextResponse.json({ ok: true, ...out, view, serverNow: Math.floor(Date.now() / 1000) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Advance failed" }, { status: e?.status ?? 500 });
  }
}
