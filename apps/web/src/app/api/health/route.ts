import { NextResponse } from "next/server";
import { PROGRAM_ID, getHouseView, loadAdmin } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const house = await getHouseView();
    const admin = loadAdmin().publicKey.toBase58();
    return NextResponse.json({ ok: true, network: "devnet", programId: PROGRAM_ID.toBase58(), authority: admin, house, at: new Date().toISOString() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "unknown" }, { status: 500 });
  }
}
