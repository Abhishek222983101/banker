import { NextRequest, NextResponse } from "next/server";
import { burnerFromCookie, contestantChoice, readEpisodeView } from "@/lib/server/chain";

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
    const caseIdx = Number(body.caseIdx ?? 0);
    if (choice !== 1 && choice !== 2) return NextResponse.json({ ok: false, error: "choice must be 1 (TAKE) or 2 (OPEN)" }, { status: 400 });
    if (!Number.isInteger(caseIdx) || caseIdx < 0 || caseIdx > 5) return NextResponse.json({ ok: false, error: "Invalid case index" }, { status: 400 });
    const out = await contestantChoice(BigInt(id), burner, choice, caseIdx);
    const view = await readEpisodeView(BigInt(id));
    return NextResponse.json({ ok: true, ...out, view, serverNow: Math.floor(Date.now() / 1000) });
  } catch (e: any) {
    const raw = e instanceof Error ? e.message : "Move failed";
    const friendly = raw.includes("6031") ? "The decision window expired. The show will auto-open the next case."
      : raw.includes("6000") ? "That move is not available right now."
      : raw.includes("6016") ? "Only the contestant seat can make that move."
      : raw.includes("6026") || raw.includes("6025") ? "The Oracle feed paused the offer. Retry in a moment."
      : raw;
    return NextResponse.json({ ok: false, error: friendly }, { status: e?.status ?? (raw.includes("602") || raw.includes("603") ? 409 : 500) });
  }
}
