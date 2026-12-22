import { NextRequest, NextResponse } from "next/server";
import { Keypair } from "@solana/web3.js";
import { burnerCookie, burnerFromCookie } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  let kp = burnerFromCookie(req.cookies.get("banker_burner")?.value);
  const created = !kp;
  if (!kp) kp = Keypair.generate();
  const res = NextResponse.json({ ok: true, pubkey: kp.publicKey.toBase58(), created, faucet: null });
  if (created) {
    res.cookies.set("banker_burner", burnerCookie(kp), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}
