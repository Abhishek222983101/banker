import { NextRequest, NextResponse } from "next/server";
import { readEpisodeView, getHouseView } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ ok: false, error: "Invalid episode id" }, { status: 400 });
    const view = await readEpisodeView(BigInt(id));
    if (!view) return NextResponse.json({ ok: false, error: "Episode not found" }, { status: 404 });
    const house = await getHouseView();
    return NextResponse.json({ ok: true, ...view, house, serverNow: Math.floor(Date.now() / 1000) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 });
  }
}
