import { NextRequest, NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { faucetDrip, explorerTx } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const raw = String(body.pubkey || "");
    const pubkey = new PublicKey(raw);
    const out = await faucetDrip(pubkey);
    return NextResponse.json({ ok: true, pubkey: pubkey.toBase58(), sig: out.sig, lamports: out.lamports, explorer: explorerTx(out.sig) });
  } catch (e: any) {
    const status = e?.status ?? (e?.message?.includes("PublicKey") ? 400 : 500);
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Faucet unavailable" }, { status });
  }
}
