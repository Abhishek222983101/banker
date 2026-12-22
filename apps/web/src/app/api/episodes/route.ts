import { NextRequest, NextResponse } from "next/server";
import { Keypair } from "@solana/web3.js";
import { burnerCookie, burnerFromCookie, createEpisode, latestEpisodeSummary } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  try {
    const data = await latestEpisodeSummary();
    return NextResponse.json({ ok: true, ...data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    let burner = burnerFromCookie(req.cookies.get("banker_burner")?.value);
    const created = !burner;
    if (!burner) burner = Keypair.generate();
    const luckyCase = Number(body.luckyCase);
    if (!Number.isInteger(luckyCase) || luckyCase < 0 || luckyCase > 5) return NextResponse.json({ ok: false, error: "Pick a lucky case 1–6." }, { status: 400 });
    const out = await createEpisode(burner.publicKey, luckyCase);
    const res = NextResponse.json({ ok: true, ...out });
    if (created) res.cookies.set("banker_burner", burnerCookie(burner), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return res;
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Could not open episode" }, { status: e?.status ?? 500 });
  }
}
