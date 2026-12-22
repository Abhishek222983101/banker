"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, CircleAlert, LoaderCircle, ShieldCheck } from "lucide-react";
import { BurnerTicket } from "./TicketCard";
import { useSession } from "./useSession";

const STEPS = ["Reserve seat", "Fund vault", "Seal cases", "Delegate to TEE", "Deal with VRF"];

export function PlayClient() {
  const router = useRouter();
  const { pubkey, faucet, loading } = useSession();
  const [lucky, setLucky] = useState<number | null>(null);
  const [qualified, setQualified] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [resume, setResume] = useState<{ id: string } | null>(null);

  async function openShow() {
    if (lucky === null || !qualified || busy) return;
    setBusy(true); setError(null); setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1400);
    try {
      const r = await fetch("/api/episodes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ luckyCase: lucky }) });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        if (r.status === 409 && /#(\d+)/.test(j.error || "")) {
          const m = String(j.error).match(/#(\d+)/); if (m) setResume({ id: m[1] });
        }
        throw new Error(j.error || "Could not open the show");
      }
      setStep(STEPS.length - 1);
      router.push(`/episode/${j.episodeId}`);
    } catch (e: any) {
      setError(e.message || "Could not open the show");
      setStep(-1);
    } finally { clearInterval(timer); setBusy(false); }
  }

  return (
    <div className="split">
      <div>
        {resume ? (
          <div className="banner warn">
            <CircleAlert size={18} />
            <div><b>An episode is already live (#{resume.id}).</b> Watch or join it while the House finishes before opening a new one. <Link href={`/episode/${resume.id}`} style={{ textDecoration: "underline" }}>Open live episode →</Link></div>
          </div>
        ) : null}
        {error ? (
          <div className="banner risk" role="alert"><CircleAlert size={18} /><div><b>Could not open the show.</b> {error} You can retry; nothing was lost.</div></div>
        ) : null}

        <div className="frame" style={{ marginBottom: 14 }}>
          <div className="label" style={{ marginBottom: 10 }}>01 · FREE QUALIFICATION</div>
          <h2 className="h-md" style={{ fontSize: 28, marginBottom: 8 }}>What does the Banker price the offer from?</h2>
          <p className="muted" style={{ fontSize: 14.5, marginBottom: 14 }}>One free skill question. No payment, no paid chance. The Banker uses live Oracle values, not a host’s hunch.</p>
          <div className="row" role="group" aria-label="Qualification answers">
            {["A producer’s gut feeling", "Live market values of the sealed cases", "A random number after midnight"].map((opt) => (
              <button key={opt} className={`btn sm ${answer === opt ? "primary" : ""}`} onClick={() => { setAnswer(opt); setQualified(opt === "Live market values of the sealed cases"); }} aria-pressed={answer === opt}>{opt}</button>
            ))}
          </div>
          {answer && answer !== "Live market values of the sealed cases" ? <p className="muted-small" style={{ margin: "10px 0 0", color: "var(--risk)" }}>Not quite — try again. The formula is on the rules page; no penalty.</p> : null}
          {qualified ? <p className="muted-small" style={{ margin: "10px 0 0", color: "var(--good)" }}><Check size={14} style={{ verticalAlign: "-2px" }} /> Qualified — free entry. No cash value on devnet.</p> : null}
        </div>

        <div className="frame">
          <div className="label" style={{ marginBottom: 10 }}>02 · PICK A LUCKY CASE</div>
          <h2 className="h-md" style={{ fontSize: 28, marginBottom: 8 }}>Choose one case to hold until the end.</h2>
          <p className="muted" style={{ fontSize: 14.5, marginBottom: 14 }}>Your lucky case stays sealed while you open the other five. If you outlast every other case, your lucky case wins.</p>
          <div className="case-pick" role="group" aria-label="Lucky case">
            {Array.from({ length: 6 }, (_, i) => i + 1).map((n) => (
              <button key={n} className={`pick-btn ${lucky === n - 1 ? "selected" : ""}`} onClick={() => setLucky(n - 1)} aria-pressed={lucky === n - 1}><span>{n}</span><small>{lucky === n - 1 ? "YOUR CASE" : "CASE"}</small></button>
            ))}
          </div>
          <div className="row" style={{ marginTop: 18 }}>
            <button className="btn primary big" disabled={lucky === null || !qualified || busy || loading} onClick={openShow}>{busy ? <><LoaderCircle size={17} className="spin" /> Opening the show…</> : <>Open the show <ArrowRight size={17} /></>}</button>
            <Link href="/rules" className="btn big ghost">Read the rules</Link>
          </div>
          {lucky === null || !qualified ? <p className="muted-small" style={{ marginTop: 10 }}>Answer the question and pick a case to enable the button. {loading ? "Creating your burner…" : ""}</p> : null}
          {busy ? (
            <div className="steps" aria-live="polite">
              {STEPS.map((s, i) => <div key={s} className={`step-pill ${i < step ? "done" : i === step ? "active" : ""}`}><span>{i < step ? "✓" : i + 1}</span><span className="mono">{s}</span></div>)}
            </div>
          ) : null}
          {busy ? <p className="muted-small" style={{ marginTop: 8 }}>Base setup takes a few seconds: open, delegate to TEE, create PER permissions and request the VRF deal. You can leave this tab open.</p> : null}
        </div>
      </div>

      <aside className="sticky">
        <div style={{ marginBottom: 14 }}>
          <BurnerTicket pubkey={pubkey} faucet={faucet?.sig} />
        </div>
        <div className="frame" style={{ marginBottom: 14 }}>
          <div className="label" style={{ marginBottom: 10 }}>WHAT YOU ARE PLAYING</div>
          <div className="receipt">
            <div><span>Entry fee</span><span>free</span></div>
            <div><span>Prize currency</span><span>devnet test USDC</span></div>
            <div><span>Winner bonus</span><span>0.05 devnet SOL</span></div>
            <div><span>Value</span><span>no cash value</span></div>
            <div><span>Audience</span><span>free predictions</span></div>
            <div><span>Network</span><span>devnet only</span></div>
          </div>
        </div>
        <div className="frame tint">
          <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
            <ShieldCheck size={18} style={{ color: "var(--signal)", flex: "0 0 auto", marginTop: 2 }} />
            <div>
              <div className="label" style={{ color: "var(--signal)", marginBottom: 4 }}>NO ONE CAN PEEK</div>
              <p className="muted-small" style={{ margin: 0 }}>Your case book is a no-member Private ER account. Host, contestant and audience all get null while the show is live. The program still computes the offer inside the TEE.</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
