"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, CircleAlert, Clock3, Copy, ExternalLink, Eye, HandCoins, LoaderCircle, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { OfferTicker } from "./OfferTicker";
import { HoldButton } from "./HoldButton";
import { ReceiptStamp } from "./ReceiptStamp";
import { useSession } from "./useSession";

const EXPLORER = "https://explorer.solana.com/tx/";
const BASE_SIG_LABELS: Record<string, string> = {
  open: "Open episode (base)", delegateEpisode: "Delegate Episode → TEE", delegateCaseBook: "Delegate CaseBook → TEE", delegatePredictionBox: "Delegate PredictionBox → TEE",
  adminFinalize: "Base receipt + champion bonus", contestantCustody: "Contestant eSPL custody", settleReceipt: "Fallback receipt",
};
const ER_SIG_LABELS: Record<string, string> = {
  activate: "Verify vault coverage", initPermissions: "Create no-member PER permissions", startShow: "VRF request (ER)",
  finalize: "Finalize payout + reveal (ER)", take: "Contestant TAKE", clientTick: "Permissionless timeout tick",
};
const PHASE_TEXT: Record<number, string> = {
  0: "Opened", 1: "Vault verified", 2: "Sealed & permissions ready", 3: "Dealing cases with VRF…", 4: "The Banker is pricing…",
  5: "Offer is live", 6: "Market feed paused", 7: "Offer accepted", 8: "Lucky case wins", 9: "Episode voided", 10: "Paid & revealed",
};
const usd = (micro: number) => `$${(micro / 1_000_000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const solQty = (l: number) => `${(l / 1_000_000_000).toLocaleString("en-US", { maximumFractionDigits: 3 })} SOL`;
const short = (s: string, n = 8) => `${s.slice(0, n)}…${s.slice(-n)}`;
const pop = (mask: number) => { let c = 0; for (let i = 0; i < 6; i++) if (mask & (1 << i)) c++; return c; };
const sigBase = (key: string) => BASE_SIG_LABELS[key] || null;
const sigEr = (key: string) => ER_SIG_LABELS[key] || (key.startsWith("makeOffer") ? `Make offer (${key.split("_").slice(1).join(" ") || "auto"})` : key.startsWith("predict") ? `Audience prediction (${key.replace("predictR", "round ").replace(/-\d+$/, "")})` : key.startsWith("openCase") ? `Open case (${key.replace("openCase_", "round ")})` : key === "adminFinalize" || sigBase(key) ? null : key);

export function EpisodeClient({ id }: { id: string }) {
  const { pubkey } = useSession();
  const [data, setData] = useState<any | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [sigs, setSigs] = useState<Record<string, string>>({});
  const [picking, setPicking] = useState(false);
  const [now, setNow] = useState(Date.now() / 1000);
  const offset = useRef(0);
  const seen = useRef<Set<string>>(new Set());
  const retryAfter = useRef<Record<string, number>>({});
  const [copied, setCopied] = useState(false);

  const apply = useCallback((j: any) => {
    if (j.serverNow) offset.current = j.serverNow - Date.now() / 1000;
    const view = j.view ? j.view : (j.episode ? { episode: j.episode, receipt: j.receipt, sigs: j.sigs } : null);
    if (view && view.episode) {
      setData((prev: any) => ({ ...(prev || {}), ...view, house: j.house ?? prev?.house, serverNow: j.serverNow ?? prev?.serverNow }));
    }
    if (j.sigs) setSigs((s) => ({ ...s, ...j.sigs }));
    if (view?.sigs) setSigs((s) => ({ ...s, ...view.sigs }));
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/episodes/${id}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || "Could not load episode");
      setLoadError(null); apply(j);
    } catch (e: any) { setLoadError(e.message || "RPC unavailable"); }
  }, [id, apply]);

  useEffect(() => { void load(); const t = setInterval(() => void load(), 1200); return () => clearInterval(t); }, [load]);
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  useEffect(() => {
    try { const raw = window.localStorage.getItem(`banker_sigs_${id}`); if (raw) setSigs((s) => ({ ...JSON.parse(raw), ...s })); } catch { /* storage optional */ }
  }, [id]);
  useEffect(() => {
    if (Object.keys(sigs).length === 0) return;
    try { window.localStorage.setItem(`banker_sigs_${id}`, JSON.stringify(sigs)); } catch { /* storage optional */ }
  }, [sigs, id]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now() / 1000), 250); return () => clearInterval(t); }, []);

  const ep = data?.episode;
  const receipt = data?.receipt;
  const isContestant = Boolean(ep && pubkey && ep.contestant === pubkey);
  const serverNow = now + offset.current;
  const left = ep ? Math.max(0, Math.ceil(ep.deadlineTs - serverNow)) : 0;
  const remaining = ep ? pop(ep.remainingMask) : 6;

  const act = useCallback(async (kind: "choice" | "advance" | "finalize", body?: any, label = "working") => {
    setBusy(label); setActionError(null); setPicking(false);
    try {
      const url = kind === "choice" ? `/api/episodes/${id}/choice` : kind === "advance" ? `/api/episodes/${id}/advance` : `/api/episodes/${id}/finalize`;
      const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body || {}) });
      const j = await r.json();
      if (j.view || j.episode) apply(j);
      if (j.sigs) setSigs((s) => ({ ...s, ...j.sigs }));
      if (!r.ok || !j.ok) throw new Error(j.error || "Action failed");
      return j;
    } catch (e: any) {
      setActionError(e.message || "Action failed");
      void load();
      return null;
    } finally { setBusy(null); }
  }, [id, apply, load]);

  const choose = useCallback(async (choice: number, caseIdx = 0) => {
    if (busy) return;
    if (choice === 2 && !picking && caseIdx === 0) return;
    await act("choice", { choice, caseIdx }, choice === 1 ? "take" : "open");
  }, [busy, picking, act]);

  // Auto-drive the server-side nudge steps (make offer, timeout tick, finalize).
  useEffect(() => {
    if (!ep || busy) return;
    const start = (k: string, kind: "advance" | "finalize", label: string) => {
      if (seen.current.has(k) || (retryAfter.current[k] ?? 0) > Date.now()) return;
      seen.current.add(k);
      void act(kind, {}, label).then((res) => {
        if (!res) { seen.current.delete(k); retryAfter.current[k] = Date.now() + 2500; }
      });
    };
    if (ep.phase === 4) start(`offer-${ep.offerCount}`, "advance", "offer");
    if (ep.phase === 5 && ep.deadlineTs + 2 < serverNow) start(`tick-${ep.offerCount}`, "advance", "tick");
    if ((ep.phase === 7 || ep.phase === 8) && (!receipt || receipt.outcome === 0)) start(`finalize-${ep.episodeId}`, "finalize", "finalize");
  }, [ep, receipt, busy, serverNow, act]);

  const copyRecap = async () => {
    if (!ep) return;
    const text = receipt ? `BANKER — episode ${id}: ${receipt.outcome === 1 ? "I took the Banker’s offer" : "my lucky case won"} — ${usd(receipt.payoutAmount)} test USDC + ${(receipt.bonusLamports / 1e9).toFixed(2)} devnet SOL. Six cases. The Banker is the market.` : `BANKER — live onchain game show. Six cases. The Banker is the market.`;
    try { await navigator.clipboard.writeText(`${text} ${window.location.origin}/episode/${id}`); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* ignore */ }
  };

  if (!data && !loadError) return (
    <div className="wrap page"><div className="frame"><div className="offer-panel" style={{ minHeight: 240 }}><div className="stage-id">LOADING EPISODE {id}…</div></div></div></div>
  );
  if (!data && loadError) return (
    <div className="wrap page"><div className="banner risk"><CircleAlert size={18} /><div><b>Could not load this episode.</b> {loadError} <button className="btn sm" onClick={() => void load()}>Retry</button></div></div></div>
  );

  const showResult = receipt && receipt.outcome !== 0;
  if (showResult) {
    const paid = receipt.outcome !== 3;
    const caseList = ep?.revealedCases || [];
    const baseSigs = Object.entries(sigs).filter(([k]) => Boolean(sigBase(k)));
    const erSigs = Object.entries(sigs).filter(([k]) => !sigBase(k));
    return (
      <div className="wrap page">
        <div className="page-head">
          <div>
            <div className="section-kicker">EPISODE {id} · DEVNET RECEIPT · FINAL</div>
            <h1>{paid ? "A deal is a deal. Every case is public." : "The show was voided."}</h1>
            <p className="lead">The rollup paid once and the base receipt is written. This page reads the public state; every claim links to a transaction.</p>
          </div>
          <div className="row"><Link href="/play" className="btn primary">Play another case</Link><button className="btn" onClick={() => void copyRecap()}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied recap" : "Copy recap"}</button></div>
        </div>
        {actionError ? <div className="banner risk" role="alert"><CircleAlert size={18} /><div>{actionError}</div></div> : null}
        <div className="split">
          <div>
            <div className="result-hero" style={{ marginBottom: 14 }}>
              <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div className="label">{receipt.outcome === 1 ? "OFFER ACCEPTED" : receipt.outcome === 2 ? "LUCKY CASE WINS" : "EPISODE VOIDED"}</div>
                  <div className="value-lg" style={{ marginTop: 8 }}><OfferTicker value={receipt.payoutAmount} format={usd} /> <span className="mono" style={{ fontSize: 13, color: "var(--ink-muted)", fontWeight: 400 }}>test USDC</span></div>
                  <div className="muted" style={{ marginTop: 6, fontSize: 14 }}>{receipt.bonusPaid ? `+ ${(receipt.bonusLamports / 1e9).toFixed(2)} devnet SOL champion bonus` : "Champion bonus not paid in this pilot run (devnet bonus vault was short)"} · test USDC paid once on MagicBlock ER</div>
                </div>
                <ReceiptStamp kind={paid ? "paid" : "void"} />
              </div>
              <div className="result-ribbon" aria-label="Settlement status">
                <span><span className="dot" />CASE CLOSED</span>
                <span>ER PAYOUT CONFIRMED</span>
                <span>ALL SIX CASES PUBLIC</span>
                <span>{receipt.bonusPaid ? "CHAMPION BONUS PAID" : "RESULT RECORDED"}</span>
              </div>
              <div className="result-cases" style={{ marginTop: 12 }}>
                {caseList.map((c: any) => (
                  <div key={c.index} style={{ animationDelay: `${c.index * 80}ms` }} className={`result-case reveal-in ${c.index === ep.luckyCase ? "lucky" : ""}`}>
                    <div className="row" style={{ justifyContent: "space-between" }}><span className="n">{c.index + 1}</span><span className="mono muted-small">{c.index === ep.luckyCase ? "LUCKY" : `CASE ${c.index + 1}`}</span></div>
                    <div className="v">{c.valueMicro > 0 ? `${usd(c.valueMicro)} · ${solQty(c.qtyLamports)}` : `${solQty(c.qtyLamports)} · cap ${usd(c.capMicro)}`}{c.index === ep.luckyCase ? " · held" : ""}</div>
                  </div>
                ))}
              </div>
              <p className="muted-small" style={{ margin: 0 }}>Case values are stamped at the live Oracle read when opened; held cases show their SOL quantity and sponsor cap. The payout is final in the ER transaction below.</p>
            </div>

            <div className="frame" style={{ marginBottom: 14 }}>
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
                <span className="label">TRANSACTION RECEIPT</span>
                <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />settled</span>
              </div>
              <ul className="tx-list">
                {erSigs.map(([k, v]) => (
                  <li className="tx-row" key={k}><span>{sigEr(k)} <code>{short(v, 7)}</code></span><span className="chip">ERC · verified</span></li>
                ))}
                {baseSigs.map(([k, v]) => (
                  <li className="tx-row" key={k}><span>{sigBase(k)} <code>{short(v, 7)}</code></span><a href={`${EXPLORER}${v}?cluster=devnet`} target="_blank" rel="noreferrer">Solana Explorer ↗</a></li>
                ))}
              </ul>
              <p className="muted-small" style={{ margin: "10px 0 0" }}>ER transactions execute on the MagicBlock TEE rollup and are confirmed by signature status; base transactions open on Solana Explorer. The base receipt is written after ER finalize by the program authority — see <Link href="/proofs" style={{ textDecoration: "underline" }}>Proofs</Link> and <Link href="/rules#limits" style={{ textDecoration: "underline" }}>Scope</Link>.</p>
            </div>
          </div>
          <aside>
            <div className="frame" style={{ marginBottom: 14 }}>
              <div className="label" style={{ marginBottom: 10 }}>EPISODE RECEIPT</div>
              <div className="receipt">
                <div><span>Outcome</span><span>{receipt.outcome === 1 ? "Offer accepted" : receipt.outcome === 2 ? "Lucky case" : "Voided"}</span></div>
                <div><span>Payout</span><span>{usd(receipt.payoutAmount)} test USDC</span></div>
                <div><span>Champion bonus</span><span>{receipt.bonusPaid ? "0.05 devnet SOL" : "not paid (vault short)"}</span></div>
                <div><span>Offers made</span><span>{receipt.offerCount} / 5</span></div>
                <div><span>Audience predictions</span><span>{receipt.audiencePredictions} sealed · {receipt.audienceCorrectTotal} correct</span></div>
                <div><span>VRF nonce</span><span>{ep.vrfNonce}</span></div>
                <div><span>Settlement path</span><span>{receipt.settlementSource === 1 ? "Magic Action · source 1" : receipt.settlementSource === 4 ? "program fallback · source 4" : receipt.settlementSource === 3 ? "aborted · refund" : "base receipt"}</span></div>
                <div><span>Payout kind</span><span>{receipt.payoutKind === 1 ? "accepted offer" : "lucky case"}</span></div>
              </div>
            </div>
            <div className="frame tint">
              <div className="label" style={{ color: "var(--signal)", marginBottom: 6 }}>ONE RULE, STILL TRUE</div>
              <p className="muted-small" style={{ margin: 0 }}>All six cases are revealed. At close the no-member PER permissions flip to public, so anyone can compare the hidden mapping with the VRF deal and the Banker’s offers.</p>
              <div className="row" style={{ marginTop: 12 }}>
                <Link href="/proofs" className="btn sm">Proof wall</Link>
                <Link href={`/episode/${id}/watch`} className="btn sm ghost">Audience view</Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  const phase = ep.phase;
  const offerActive = phase === 5;
  const canOpen = offerActive && isContestant;
  const deadlineFrac = offerActive && ep.offerCreatedTs ? Math.max(0, Math.min(1, 1 - left / Math.max(1, ep.deadlineTs - ep.offerCreatedTs))) : 0;
  const openable = (i: number) => i !== ep.luckyCase && !ep.revealedCases[i]?.revealed;

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <div className="section-kicker">EPISODE {id} · <span className="chip live"><span className="dot" />LIVE PILOT · DEVNET</span></div>
          <h1>{phase === 3 ? "Dealing the cases." : offerActive ? `The Banker offers ${usd(ep.offerAmount)}.` : phase === 4 ? "The Banker is pricing…" : phase === 7 || phase === 8 ? "Settling the prize…" : PHASE_TEXT[phase] || "Episode"}</h1>
          <p className="lead">{offerActive ? "Take the offer or open one more case. The audience is sealing their TAKE/OPEN picks before you decide." : "The show runs on a MagicBlock Private Ephemeral Rollup. Cases and audience picks are sealed; offers come from live Oracle values."}</p>
        </div>
        <div className="row">
          <Link href={`/episode/${id}/watch`} className="btn"><Users size={16} /> Audience view</Link>
          <Link href="/play" className="btn ghost"><ArrowLeft size={16} /> Lobby</Link>
        </div>
      </div>
      {actionError ? <div className="banner risk" role="alert"><CircleAlert size={18} /><div><b>Last action didn’t land.</b> {actionError} <button className="btn sm" onClick={() => void load()}>Refresh state</button></div></div> : null}
      {loadError ? <div className="banner warn"><CircleAlert size={18} /><div>Rollup poll failed: {loadError}. Showing last good state.</div></div> : null}
      {!isContestant && pubkey ? <div className="banner"><Eye size={18} /><div><b>You’re watching this episode as a spectator.</b> The contestant is another seat. <Link href={`/episode/${id}/watch`} style={{ textDecoration: "underline" }}>Open the audience view</Link> to predict free with your burner.</div></div> : null}

      <div className="split">
        <div>
          <div className="stage" aria-label="Live BANKER stage">
            <div className="stage-top">
              <span className="stage-id">SHOW {id.padStart(3, "0")} · ROUND {Math.min(5, Math.max(1, ep.offerCount || 1))} OF 5 · {remaining} CASES LEFT</span>
              <span className={`live-tag ${offerActive || phase === 4 || phase === 3 ? "live" : ""}`}><span className="dot" />{offerActive || phase === 4 || phase === 3 ? "ON AIR · " : ""}{PHASE_TEXT[phase]}</span>
            </div>
            <div className="stage-body">
              <div className="offerbox">
                <div>
                  <div className="offer-label">{offerActive ? "The Banker offers" : phase === 4 ? "Pricing the unopened cases…" : phase === 7 || phase === 8 ? "Terminal offer" : "Waiting for the deal…"}</div>
                  <div className="offer-num">
                    {offerActive || ep.payoutKind === 1 ? <><OfferTicker value={ep.offerAmount} format={usd} /><span className="offer-unit">test USDC</span></> : <span style={{ opacity: .35 }}>—</span>}
                  </div>
                </div>
                <div>
                  <div className="offer-meta">
                    <span>EV <b>{offerActive ? usd(ep.offerEv) : "—"}</b></span>
                    <span>FACTOR <b>{offerActive ? `${ep.offerFactorBps / 100}%` : "—"}</b></span>
                    <span><Clock3 size={11} style={{ verticalAlign: "-1px", marginRight: 3 }} /><b>{offerActive ? `${left}s` : "—"}</b></span>
                  </div>
                  <div className="countdown-bar" aria-hidden="true"><i style={{ width: `${deadlineFrac * 100}%` }} /></div>
                </div>
              </div>
              <div>
                <div className="cases" role="group" aria-label="Six cases">
                  {ep.revealedCases.map((c: any) => {
                    const isLucky = c.index === ep.luckyCase;
                    const revealed = c.revealed && c.valueMicro > 0;
                    const pickable = canOpen && picking && openable(c.index);
                    return (
                      <div key={c.index} className={`case ${isLucky ? "lucky" : ""} ${revealed ? "opened" : ""} ${pickable ? "selected" : ""}`} aria-label={`Case ${c.index + 1}${revealed ? " opened" : isLucky ? " lucky" : " sealed"}`} style={pickable ? { cursor: "pointer", borderColor: "var(--brass-strong)" } : undefined}>
                        {revealed ? (
                          <><div className="plate">{c.index + 1}</div><div className="case-value">{solQty(c.qtyLamports)}<span>{usd(c.valueMicro)} · cap {usd(c.capMicro)}</span></div></>
                        ) : (
                          <><div className="plate">{c.index + 1}</div><span className="case-tag">{isLucky ? "HELD" : "SEALED"}</span></>
                        )}
                        {pickable ? <button className="case-open-btn" aria-label={`Open case ${c.index + 1}`} disabled={Boolean(busy)} onClick={() => void choose(2, c.index)} /> : null}
                      </div>
                    );
                  })}
                </div>
                <div className="ticker" aria-label="Live data">
                  <span>ORACLE FEED · <b>SOL/USD</b> · pinned Pyth Lazer</span>
                  <span>OFFER EV · <b>{offerActive ? usd(ep.offerEv) : "—"}</b> (live)</span>
                  <span>VRF DEAL · nonce <b>{ep.vrfNonce}</b></span>
                </div>
                <div className="stage-key">
                  {isContestant && offerActive ? (
                    <>
                      <HoldButton disabled={Boolean(busy)} onConfirm={() => void choose(1, 0)} describe={`Hold for 0.65 seconds to take ${usd(ep.offerAmount)} test USDC.`}>Hold to take {usd(ep.offerAmount)}</HoldButton>
                      <button className="btn sm" onClick={() => setPicking(true)} disabled={Boolean(busy) || picking}>OPEN A CASE</button>
                    </>
                  ) : <Link href={`/episode/${id}/watch`} className="btn sm">Predict TAKE / OPEN free</Link>}
                </div>
              </div>
            </div>
            <div className="stage-bottom">
              <div className="banker-line"><span className="banker-mark" aria-hidden="true">B</span><span>{phase === 3 ? "Six cases. I already know what you don’t." : phase === 4 ? "The market has an opinion. Here is mine." : offerActive ? (remaining <= 2 ? "One more open and the market gets the last word." : "That one’s gone. I’ll reprice what’s left.") : phase === 7 || phase === 8 ? "A deal is a deal. The rest becomes public." : phase === 9 ? "No fresh price, no offer. I don’t guess." : "The Banker is watching the market."}</span></div>
              <div className="audience-mini">
                <span>Audience · <b>{ep.seatOwners.filter((s: string) => !/^1111/.test(s)).length}</b> seats · <b>{ep.audiencePredicted.reduce((a: number, b: number) => a + b, 0)}</b> sealed predictions</span>
                <span className="audience-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, ep.seatOwners.filter((s: string) => !/^1111/.test(s)).length / 16 * 100)}%` }} /></span>
              </div>
            </div>
            <div className="stage-note">
              <span>{phase === 4 ? "Make offer runs automatically…" : busy ? <><LoaderCircle size={11} className="spin" style={{ verticalAlign: "-2px" }} /> {busy} on the rollup…</> : offerActive ? (picking ? "Pick a sealed, non-lucky case to open." : "TAKE requires a short hold. OPEN lets you choose the next case.") : phase === 3 ? "Waiting for the VRF callback." : "Every move is signed and confirmed onchain."}</span>
              <span>{ep.permissionsReady ? "PER: sealed" : "PER: pending"}</span>
            </div>
          </div>

          {isContestant && offerActive ? (
            <div className="decision-dock">
              <HoldButton disabled={Boolean(busy)} onConfirm={() => void choose(1, 0)} describe={`Hold for 0.65 seconds to take ${usd(ep.offerAmount)} test USDC.`}>Hold to take {usd(ep.offerAmount)}</HoldButton>
              <button className="btn big" disabled={Boolean(busy) || picking} onClick={() => setPicking(true)}>Open a case</button>
            </div>
          ) : null}
        </div>

        <aside>
          <div className="frame" style={{ marginBottom: 14 }}>
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}><span className="label">YOUR SEAT</span><span className="chip devnet"><span className="dot" />DEVNET</span></div>
            <div className="burner-address">{pubkey || "creating burner…"}</div>
            <p className="muted-small" style={{ margin: "8px 0 0" }}>{isContestant ? "You are the contestant in this episode. No wallet extension needed." : "Your embedded burner is seated as an audience member in this browser."}</p>
            <div className="receipt" style={{ marginTop: 12 }}>
              <div><span>Lucky case</span><span>Case {ep.luckyCase + 1}</span></div>
              <div><span>Your seat</span><span>{pubkey ? short(pubkey) : "—"}</span></div>
            </div>
          </div>
          <div className="frame" style={{ marginBottom: 14 }}>
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
              <span className="label">UNDER THE HOOD</span>
              <button className="btn sm ghost" aria-label="Refresh" onClick={() => void load()}><RefreshCw size={14} /></button>
            </div>
            <ul className="tx-list">
              {Object.entries(sigs).slice(-7).reverse().map(([k, v]) => (
                <li className="tx-row" key={k}>
                  <span style={{ fontSize: 12.5 }}>{sigBase(k) || sigEr(k)}</span>
                  {sigBase(k) ? <a href={`${EXPLORER}${v}?cluster=devnet`} target="_blank" rel="noreferrer">{short(v, 5)} ↗</a> : <code title={v}>{short(v, 6)}</code>}
                </li>
              ))}
              {Object.keys(sigs).length === 0 ? <li className="muted-small">Transaction log fills as the show runs.</li> : null}
            </ul>
            <p className="muted-small" style={{ margin: "10px 0 0" }}>ER = confirmed on the MagicBlock TEE rollup; base = Solana Explorer link.</p>
          </div>
          <div className="frame tint">
            <div className="row" style={{ alignItems: "flex-start", gap: 10 }}>
              <ShieldCheck size={18} style={{ color: "var(--signal)", flex: "0 0 auto", marginTop: 2 }} />
              <div>
                <div className="label" style={{ color: "var(--signal)", marginBottom: 4 }}>TRY TO PEEK</div>
                <p className="muted-small" style={{ margin: 0 }}>Cases and picks are no-member PER accounts. An outsider read returns null while the show is live. <Link href="/proofs#privacy" style={{ textDecoration: "underline" }}>See the privacy test</Link>.</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
