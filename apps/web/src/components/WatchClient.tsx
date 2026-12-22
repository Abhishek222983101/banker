"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, HandCoins, LoaderCircle, Radio, ShieldCheck, Users } from "lucide-react";
import { OfferTicker } from "./OfferTicker";
import { useSession } from "./useSession";

const usd = (micro: number) => `$${(micro / 1_000_000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const solQty = (l: number) => `${(l / 1_000_000_000).toLocaleString("en-US", { maximumFractionDigits: 3 })} SOL`;
const pop = (mask: number) => { let c = 0; for (let i = 0; i < 6; i++) if (mask & (1 << i)) c++; return c; };
const CODE_TEXT: Record<number, string> = { 0: "no pick", 1: "TAKE · correct", 2: "TAKE · wrong", 3: "OPEN · correct", 4: "OPEN · wrong" };
const PHASE_TEXT: Record<number, string> = { 0: "Opened", 1: "Vault verified", 2: "Sealed & permissions ready", 3: "Dealing cases…", 4: "The Banker is pricing…", 5: "Offer is live", 6: "Feed paused", 7: "Offer accepted", 8: "Lucky case wins", 9: "Episode voided", 10: "Paid & revealed" };

export function WatchClient({ id }: { id: string }) {
  const { pubkey, loading: sessionLoading } = useSession();
  const [data, setData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [pickedRound, setPickedRound] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now() / 1000);
  const offset = useRef(0);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/episodes/${id}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || "Could not load episode");
      setError(null);
      if (j.serverNow) offset.current = j.serverNow - Date.now() / 1000;
      if (j.episode) setData((prev: any) => ({ ...(prev || {}), ...j }));
    } catch (e: any) { setError(e.message || "RPC unavailable"); }
  }, [id]);

  useEffect(() => { void load(); const t = setInterval(() => void load(), 1200); return () => clearInterval(t); }, [load]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now() / 1000), 250); return () => clearInterval(t); }, []);

  const choose = useCallback(async (choice: number) => {
    if (busy) return;
    setBusy(choice); setActionError(null);
    try {
      const r = await fetch(`/api/episodes/${id}/predict`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ choice }) });
      const j = await r.json();
      if (j.view?.episode) setData((prev: any) => ({ ...(prev || {}), episode: j.view.episode, receipt: j.view.receipt }));
      if (!r.ok || !j.ok) throw new Error(j.error || "Prediction failed");
      if (j.view?.episode?.offerCount != null) setPickedRound(j.view.episode.offerCount);
    } catch (e: any) { setActionError(e.message || "Prediction failed"); }
    finally { setBusy(null); }
  }, [id, busy]);

  const ep = data?.episode;
  const receipt = data?.receipt;
  const serverNow = now + offset.current;
  const offerActive = ep?.phase === 5 && serverNow <= ep.deadlineTs;
  const left = ep ? Math.max(0, Math.ceil(ep.deadlineTs - serverNow)) : 0;
  const settled = Boolean(receipt && receipt.outcome !== 0);
  const seatIdx = ep && pubkey ? ep.seatOwners.indexOf(pubkey) : -1;
  const seats = ep ? ep.seatOwners.filter((s: string) => !/^1111/.test(s)).length : 0;
  const roundPreds = ep?.audiencePredicted || [];
  const roundCorrect = ep?.audienceCorrect || [];
  const currentRound = ep ? Math.max(0, ep.offerCount - 1) : 0;
  const pickedThisRound = Boolean(ep && pickedRound === ep.offerCount);
  const myRoundCode = settled && ep && seatIdx >= 0 ? ep.predictionResults[currentRound * 16 + seatIdx] : 0;
  const myTotal = useMemo(() => {
    if (!ep || seatIdx < 0) return 0;
    let c = 0;
    for (let r = 0; r < 5; r++) { const code = ep.predictionResults[r * 16 + seatIdx]; if (code === 1 || code === 3) c++; }
    return c;
  }, [ep, seatIdx]);

  if (!data && !error) return <div className="wrap page"><div className="frame"><div className="offer-panel" style={{ minHeight: 220 }}><div className="stage-id">LOADING AUDIENCE VIEW…</div></div></div></div>;
  if (!data && error) return <div className="wrap page"><div className="banner risk"><CircleAlert size={18} /><div>{error} <button className="btn sm" onClick={() => void load()}>Retry</button></div></div></div>;

  if (settled) {
    const paid = receipt.outcome !== 3;
    return (
      <div className="wrap page">
        <div className="page-head">
          <div>
            <div className="section-kicker">EPISODE {id} · AUDIENCE VIEW · DEVNET</div>
            <h1>The audience called it. Or learned from it.</h1>
            <p className="lead">Predictions were sealed inside the Private ER before each decision. The show is over, both books are public, and every pick is now readable.</p>
          </div>
          <div className="row"><Link href={`/episode/${id}`} className="btn">Episode result</Link><Link href="/play" className="btn primary">Play a case</Link></div>
        </div>
        <div className="split">
          <div>
            <div className="frame" style={{ marginBottom: 14 }}>
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
                <span className="label">OFFICIAL RESULT</span>
                <span className={`chip ${paid ? "good" : ""}`}><span className="dot" style={{ background: paid ? "var(--good)" : "var(--ink-muted)" }} />{paid ? "settled on ER" : "voided"}</span>
              </div>
              <div className="value-lg">{paid ? usd(receipt.payoutAmount) : "No payout"} <span className="mono" style={{ fontSize: 13, color: "var(--ink-muted)", fontWeight: 400 }}>{paid ? "test USDC" : "feed/VRF fallback"}</span></div>
              <p className="muted" style={{ margin: "8px 0 0", fontSize: 14 }}>{receipt.outcome === 1 ? "The contestant accepted the Banker’s offer." : receipt.outcome === 2 ? "The lucky case outlasted every other case." : "The episode was voided; no prize was paid."} {receipt.bonusPaid ? "A 0.05 devnet SOL champion bonus was also paid." : ""}</p>
            </div>
            <div className="frame">
              <div className="label" style={{ marginBottom: 12 }}>THE CASE BOOK · NOW PUBLIC</div>
              <div className="result-cases">
                {(ep?.revealedCases || []).map((c: any) => (
                  <div key={c.index} className={`result-case ${c.index === ep.luckyCase ? "lucky" : ""}`}>
                    <div className="row" style={{ justifyContent: "space-between" }}><span className="n">{c.index + 1}</span><span className="mono muted-small">{c.index === ep.luckyCase ? "LUCKY" : `CASE ${c.index + 1}`}</span></div>
                    <div className="v">{c.valueMicro > 0 ? `${usd(c.valueMicro)} · ${solQty(c.qtyLamports)}` : `${solQty(c.qtyLamports)} · cap ${usd(c.capMicro)}`}{c.index === ep.luckyCase ? " · held" : ""}</div>
                  </div>
                ))}
              </div>
              <p className="muted-small" style={{ margin: "12px 0 0" }}>Your audience picks become readable only at close. PER permissions flipped public in the finalize transaction.</p>
            </div>
          </div>
          <aside>
            <div className="frame" style={{ marginBottom: 14 }}>
              <div className="label" style={{ marginBottom: 10 }}>YOUR AUDIENCE SLIP</div>
              <div className="receipt">
                <div><span>Seat</span><span>{seatIdx >= 0 ? `#${seatIdx + 1}` : "not seated"}</span></div>
                <div><span>This round</span><span>{seatIdx >= 0 ? CODE_TEXT[myRoundCode] : "—"}</span></div>
                <div><span>Your correct total</span><span>{seatIdx >= 0 ? `${myTotal} of ${ep.offerCount} rounds` : "—"}</span></div>
                <div><span>Audience correct total</span><span>{receipt.audienceCorrectTotal} of {receipt.audiencePredictions}</span></div>
                <div><span>Sealed predictions</span><span>{receipt.audiencePredictions}</span></div>
                <div><span>Audience seats</span><span>{ep.seatOwners.filter((s: string) => !/^1111/.test(s)).length}</span></div>
              </div>
              <p className="muted-small" style={{ margin: "10px 0 0" }}>Your seat lives in this browser as an embedded devnet burner. No wallet extension, no payment.</p>
            </div>
            <div className="frame" style={{ marginBottom: 14 }}>
              <div className="label" style={{ marginBottom: 10 }}>ROUND-BY-ROUND AUDIENCE</div>
              {roundPreds.map((n: number, i: number) => (n > 0 ? (
                <div className="tx-row" key={i}><span>Round {i + 1}</span><span><b className="tabular">{roundCorrect[i] || 0}</b> / {n} correct</span></div>
              ) : null))}
            </div>
            <div className="frame tint">
              <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
                <ShieldCheck size={18} style={{ color: "var(--signal)", flex: "0 0 auto", marginTop: 2 }} />
                <div><div className="label" style={{ color: "var(--signal)", marginBottom: 4 }}>SEALED UNTIL CLOSE</div><p className="muted-small" style={{ margin: 0 }}>While the show was live, no client could read the prediction box — including this one. <Link href="/proofs#privacy" style={{ textDecoration: "underline" }}>Privacy proof</Link></p></div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <div className="section-kicker">EPISODE {id} · <span className="chip live"><span className="dot" />AUDIENCE · LIVE</span></div>
          <h1>Predict the move. For free.</h1>
          <p className="lead">Each round, lock TAKE or OPEN before the contestant decides. Your pick stays sealed inside the Private ER until the move resolves — then everyone sees who read the room.</p>
        </div>
        <div className="row"><Link href={`/episode/${id}`} className="btn"><ArrowLeft size={16} /> Contestant view</Link><Link href="/play" className="btn primary">Play a case</Link></div>
      </div>
      {actionError ? <div className="banner risk" role="alert"><CircleAlert size={18} /><div><b>Prediction didn’t land.</b> {actionError}</div></div> : null}
      {error ? <div className="banner warn"><CircleAlert size={18} /><div>Poll failed: {error}. Showing last good state.</div></div> : null}

      <div className="split">
        <div>
          <div className="stage" aria-label="Audience stage">
            <div className="stage-top">
              <span className="stage-id">SHOW {id.padStart(3, "0")} · AUDIENCE · {PHASE_TEXT[ep.phase] || "LIVE"}</span>
              <span className={`live-tag ${offerActive || ep.phase === 4 ? "live" : ""}`}><span className="dot" />{offerActive ? `${left}s LEFT` : PHASE_TEXT[ep.phase]}</span>
            </div>
            <div className="stage-body">
              <div className="offerbox">
                <div>
                  <div className="offer-label">{offerActive ? "The Banker offers" : ep.phase === 4 ? "Pricing hidden cases…" : ep.phase === 3 ? "Dealing with VRF…" : ep.phase === 7 || ep.phase === 8 ? "Settling…" : "Between rounds"}</div>
                  <div className="offer-num">{offerActive ? <><OfferTicker value={ep.offerAmount} format={usd} /><span className="offer-unit">test USDC</span></> : <span style={{ opacity: .3 }}>—</span>}</div>
                </div>
                <div>
                  <div className="offer-meta"><span>EV <b>{offerActive ? usd(ep.offerEv) : "—"}</b></span><span>FACTOR <b>{offerActive ? `${ep.offerFactorBps / 100}%` : "—"}</b></span><span><b>{pop(ep.remainingMask)}</b> cases left</span></div>
                  <div className="countdown-bar" aria-hidden="true"><i style={{ width: offerActive ? `${Math.min(100, left / 30 * 100)}%` : "0%" }} /></div>
                </div>
              </div>
              <div>
                <div className="cases" role="group" aria-label="Public case board">
                  {ep.revealedCases.map((c: any) => {
                    const isLucky = c.index === ep.luckyCase;
                    const revealed = c.revealed && c.valueMicro > 0;
                    return (
                      <div key={c.index} className={`case ${isLucky ? "lucky" : ""} ${revealed ? "opened" : ""}`}>
                        {revealed ? <><div className="plate">{c.index + 1}</div><div className="case-value">{solQty(c.qtyLamports)}<span>{usd(c.valueMicro)}</span></div></> : <><div className="plate">{c.index + 1}</div><span className="case-tag">{isLucky ? "HELD" : "SEALED"}</span></>}
                      </div>
                    );
                  })}
                </div>
                <div className="ticker">
                  <span>ORACLE · <b>SOL/USD</b> live</span>
                  <span>ROUND · <b>{Math.min(5, Math.max(1, ep.offerCount || 1))} / 5</b></span>
                  <span>VRF.deal · nonce <b>{ep.vrfNonce}</b></span>
                </div>
                <div className="audience-controls">
                  <button className="btn" disabled={!offerActive || Boolean(busy) || !pubkey || pickedThisRound} onClick={() => void choose(1)} aria-label="Predict the contestant takes the offer" style={offerActive ? { borderColor: "var(--brass)", color: "var(--brass-strong)" } : undefined}>
                    {busy === 1 ? <LoaderCircle size={18} className="spin" /> : <HandCoins size={18} />} TAKE
                  </button>
                  <button className="btn" disabled={!offerActive || Boolean(busy) || !pubkey || pickedThisRound} onClick={() => void choose(2)} aria-label="Predict the contestant opens a case" style={offerActive ? { borderColor: "var(--brass)", color: "var(--brass-strong)" } : undefined}>
                    {busy === 2 ? <LoaderCircle size={18} className="spin" /> : <Radio size={18} />} OPEN
                  </button>
                </div>
              </div>
            </div>
            <div className="stage-bottom">
              <div className="banker-line"><span className="banker-mark" aria-hidden="true">B</span><span>{offerActive ? "Lock a side. The contestant hasn’t moved yet." : ep.phase === 4 ? "The offer is being priced from the hidden book." : ep.phase === 3 ? "Six cases. One shuffle." : "Watch the table. The next offer is coming."}</span></div>
              <div className="audience-mini"><span><b>{seats}</b> seats · <b>{roundPreds.reduce((a: number, b: number) => a + b, 0)}</b> sealed picks</span></div>
            </div>
            <div className="stage-note">
              <span>{!pubkey && !sessionLoading ? "Creating your burner seat…" : pickedThisRound ? "Your pick is sealed for this round. Wait for the contestant." : offerActive ? (busy ? "Signing prediction on the rollup…" : "Pick TAKE or OPEN before the contestant decides.") : ep.phase === 5 ? "Decision window closed. Waiting for the move." : "Predictions open when the Banker posts an offer."}</span>
              <span>{ep.permissionsReady ? "PER: predictions sealed" : "PER: pending"}</span>
            </div>
          </div>
          {roundPreds.length > 0 ? (
            <div className="frame" style={{ marginTop: 14 }}>
              <div className="label" style={{ marginBottom: 4 }}>HOW THE ROOM IS LEANING · CURRENT ROUND (SEALED COUNT ONLY)</div>
              <div className="row" style={{ gap: 14, marginTop: 8 }}>
                <span><b className="tabular">{ep.audiencePredicted[currentRound] || 0}</b> sealed picks this round</span>
                <span className="chip"><span className="dot" style={{ background: "var(--brass)" }} />TAKE / OPEN split hidden</span>
              </div>
              <p className="muted-small" style={{ margin: "6px 0 0" }}>The split stays hidden until the decision resolves; the program exposes only the total while live.</p>
            </div>
          ) : null}
        </div>
        <aside>
          <div className="frame" style={{ marginBottom: 14 }}>
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}><span className="label">YOUR AUDIENCE SEAT</span><span className="chip devnet"><span className="dot" />DEVNET</span></div>
            <div className="burner-address">{pubkey || "creating burner…"}</div>
            <div className="receipt" style={{ marginTop: 12 }}>
              <div><span>Seat</span><span>{seatIdx >= 0 ? `#${seatIdx + 1}` : "not seated yet — predict to take one"}</span></div>
              <div><span>Entry</span><span>free</span></div>
              <div><span>Predictions</span><span>sealed on ER</span></div>
              <div><span>Current round</span><span>{Math.min(5, Math.max(1, ep.offerCount || 1))} of 5</span></div>
            </div>
            <p className="muted-small" style={{ margin: "8px 0 0" }}>One browser seat. You can predict once per round; later rounds open as the show moves.</p>
          </div>
          <div className="frame tint">
            <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
              <Users size={18} style={{ color: "var(--signal)", flex: "0 0 auto", marginTop: 2 }} />
              <div><div className="label" style={{ color: "var(--signal)", marginBottom: 4 }}>AUDIENCE IS PART OF THE LOOP</div><p className="muted-small" style={{ margin: 0 }}>Picks are written to the same Private ER episode as the case book, then resolved against the contestant’s real TAKE/OPEN move. <Link href="/proofs" style={{ textDecoration: "underline" }}>See the proof</Link></p></div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
