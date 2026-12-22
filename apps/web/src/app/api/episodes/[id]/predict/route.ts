import { NextRequest, NextResponse } from "next/server";
import { burnerFromCookie, predictFor, readEpisodeView } from "@/lib/server/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!/^\d+$/.test(id)) return NextResponse.json({ ok: false, error: "Invalid episode id" }, { status: 400 });
    const burner = burnerFromCookie(req.cookies.get("banker_burner")?.value);
    if (!burner) return NextResponse.json({ ok: false, error: "No burner session. Reload the page." }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const choice = Number(body.choice);
    if (choice !== 1 && choice !== 2) return NextResponse.json({ ok: false, error: "Predict TAKE (1) or OPEN (2)" }, { status: 400 });
    const out = await predictFor(BigInt(id), burner, choice);
    const view = await readEpisodeView(BigInt(id));
    return NextResponse.json({ ok: true, ...out, view, serverNow: Math.floor(Date.now() / 1000) });
  } catch (e: any) {
    const raw = e instanceof Error ? e.message : "Prediction failed";
    const friendly = raw.includes("6034") ? "You already locked a prediction for this round."
      : raw.includes("6031") ? "The offer window closed before your prediction landed. Wait for the next round."
      : raw.includes("6000") ? "Predictions are not open right now. Wait for the Banker to post an offer."
      : raw.includes("6033") ? "Audience seats are full for this episode."
      : raw;
    return NextResponse.json({ ok: false, error: friendly }, { status: e?.status ?? (raw.includes("603") ? 409 : 500) });
  }
}
