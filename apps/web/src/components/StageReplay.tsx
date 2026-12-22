"use client";
import replay from "@/data/replay.json";
import { useEffect, useRef, useState } from "react";
import { Eye, ExternalLink, RefreshCw } from "lucide-react";
import { OfferTicker } from "./OfferTicker";

const usd = (micro: number) => `$${(micro / 1_000_000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const sol = (lamports: number) => `${(lamports / 1_000_000_000).toLocaleString("en-US", { maximumFractionDigits: 3 })} SOL`;
const offers: number[] = replay.offers;
// valueMicro = qtyLamports x price / 1000, so the recorded feed price comes back out of any uncapped case
const solPrice = (replay.cases[0].valueMicro / replay.cases[0].qtyLamports) * 1000;
function factorFor(remaining: number, fallback: number) {
  return ({ 6: 9600, 5: 9000, 4: 8200, 3: 7200, 2: 6000 } as Record<number, number>)[remaining] ?? fallback;
}

export function StageReplay() {
  const [opened, setOpened] = useState<number[]>([]);
  const [taken, setTaken] = useState(false);
  const [wonLucky, setWonLucky] = useState(false);
  const [peeked, setPeeked] = useState(false);
  const [finalOffer, setFinalOffer] = useState<number | null>(null);
  const [dealing, setDealing] = useState(true);
  const interacted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lucky = replay.luckyCase;
  const nonLucky = [0, 1, 2, 3, 4, 5].filter((i) => i !== lucky);
  const sealedNonLucky = nonLucky.filter((i) => !opened.includes(i));
  const offerIdx = Math.min(opened.length, offers.length - 1);
  const offer = offers[offerIdx];
  const remaining = 6 - opened.length;
  const round = Math.min(opened.length, 4) + 1;
  const evLeft = replay.cases.reduce((sum, c) => opened.includes(c.index) ? sum : sum + c.valueMicro, 0);
  const revealValue = (i: number) => replay.cases[i].valueMicro;

  const redeal = (loop = false) => {
    if (timer.current) clearTimeout(timer.current);
    setOpened([]); setTaken(false); setWonLucky(false); setPeeked(false); setFinalOffer(null); setDealing(true);
    timer.current = setTimeout(() => {
      setDealing(false);
      if (loop && !interacted.current) timer.current = setTimeout(() => redeal(true), 5600);
    }, 1300);
  };

  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setDealing(false); return; }
    redeal(true);
    return () => { if (timer.current) clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopLoop() { interacted.current = true; if (timer.current) clearTimeout(timer.current); }
  function openCase(i: number) {
    if (dealing || taken || wonLucky || i === lucky || opened.includes(i)) return;
    stopLoop();
    if (sealedNonLucky.length === 1) { const next = [...opened, i]; setOpened(next); if (next.length === 5) setWonLucky(true); else setOpened(next); return; }
    setOpened([...opened, i]);
  }
  function take() { if (dealing || taken || wonLucky) return; stopLoop(); setFinalOffer(offer); setTaken(true); }
  function peek() { stopLoop(); setPeeked(true); }

  return (
    <div className={`stage ${dealing ? "dealing" : ""}`} aria-label="BANKER stage replay of episode 7">
      <div className="stage-top">
        <span className="stage-id">REPLAY · EPISODE 007 · DEVNET</span>
        <div className="row" style={{ gap: 6 }}>
          <span className="chip on-stage"><span className="dot" style={{ background: dealing ? "var(--brass-strong)" : "var(--stage-good)" }} />{dealing ? "VRF DEALING" : "REPLAY"}</span>
          <button type="button" className="stage-reset" onClick={() => { interacted.current = false; redeal(false); }} aria-label="Re-deal the six cases"><RefreshCw size={11} /> Re-deal</button>
        </div>
      </div>
      <div className="stage-body">
        <div className="offerbox" role="group" aria-label="Banker offer">
          <div>
            <div className="offer-label">{dealing ? "MagicBlock VRF is shuffling the six cases" : taken ? "You took the offer" : wonLucky ? "Your lucky case wins" : `The Banker offers · round ${round}`}</div>
            <div className="offer-num">
              {dealing ? <span className="offer-dealing">SHUFFLING</span> : <><OfferTicker value={taken ? (finalOffer ?? offer) : offer} format={(n) => usd(n)} /><span className="offer-unit">test USDC</span></>}
            </div>
          </div>
          <div>
            <div className="offer-meta">
              <span><b>{remaining}</b> cases left</span>
              <span><b>{dealing ? "—" : factorFor(remaining, replay.factorBps)}</b> factor bps</span>
              <span>{dealing ? "TEE sealed" : taken ? "settled" : wonLucky ? "case" : "offer"}</span>
            </div>
            {!taken && !wonLucky && !dealing ? <div className="countdown-bar" aria-hidden="true"><i style={{ width: "72%" }} /></div> : null}
          </div>
        </div>
        <div>
          <div className="cases" role="group" aria-label="Six prize cases">
            {replay.cases.map((c) => {
              const isOpened = opened.includes(c.index);
              const isLucky = c.index === lucky;
              const isFinalLucky = isLucky && (wonLucky || taken);
              const selectable = !dealing && !taken && !wonLucky && !isOpened && !isLucky;
              return (
                <div key={c.index} style={dealing ? { animationDelay: `${c.index * 90}ms` } : undefined} className={`case ${isLucky ? "lucky" : ""} ${isOpened ? "opened" : ""} ${dealing ? "deal-in" : ""}`} aria-label={`Case ${c.index + 1}${isOpened ? " opened" : isLucky ? " lucky" : " sealed"}`}>
                  {isOpened || isFinalLucky ? (
                    <><div className="plate">{c.index + 1}</div><div className="case-value">{sol(c.qtyLamports)}<span>{usd(revealValue(c.index))} · cap {usd(c.capMicro)}</span></div></>
                  ) : (
                    <><div className="plate">{c.index + 1}</div><span className="case-tag">{isLucky ? "HELD" : "SEALED"}</span></>
                  )}
                  {selectable && <button className="case-open-btn" onClick={() => openCase(c.index)} aria-label={`Open case ${c.index + 1}`} />}
                </div>
              );
            })}
          </div>
          <div className="ticker" aria-label="Replay market context">
            <span>{dealing ? <>VRF · <b>shuffling six cases</b></> : <>ORACLE FEED · <b>SOL/USD</b> · <b>{`$${solPrice.toFixed(2)}`}</b> (replay)</>}</span>
            <span>REMAINING EV · <b>{dealing ? "…" : usd(evLeft)}</b></span>
            <span>VRF DEAL · nonce <b>{replay.vrfNonce}</b></span>
          </div>
          <div className="stage-key">
            {!taken && !wonLucky ? <button className="btn sm primary" disabled={dealing} onClick={take}>Take {dealing ? "the offer" : usd(offer)}</button> : <button className="btn sm" onClick={() => redeal(false)}><RefreshCw size={14} /> Replay</button>}
            <button className="btn sm" disabled={dealing} onClick={peek}><Eye size={14} /> Try to peek</button>
          </div>
        </div>
      </div>

      <div className="stage-bottom">
        <div className="banker-line">
          <span className="banker-mark" aria-hidden="true">B</span>
          <span>{dealing ? "Six cases. One shuffle. I already know what you don't." : taken ? "A deal is a deal. The rest becomes public." : wonLucky ? "One case left. The market gets the last word." : sealedNonLucky.length <= 1 ? "You can keep opening. I'll keep counting." : "The market has an opinion. Here is mine."}</span>
        </div>
        <div className="audience-mini">
          <span>Audience · <b>{replay.audiencePredicted.reduce((a, b) => a + b, 0)}</b> sealed predictions</span>
          <span className="audience-bar" aria-hidden="true"><i style={{ width: `${(replay.audienceCorrect.reduce((a, b) => a + b, 0) / Math.max(1, replay.audiencePredicted.reduce((a, b) => a + b, 0))) * 100}%` }} /></span>
        </div>
      </div>
      {peeked ? (
        <div className="stage-note" role="status" style={{ alignItems: "flex-start" }}>
          <span style={{ color: "var(--brass-strong)" }}>Outsider read → <b>null</b>. The private case book stays sealed.</span>
          <a href="/proofs#privacy" style={{ color: "var(--brass-strong)", fontFamily: "var(--font-mono)", fontSize: 11, textDecoration: "underline" }}>See the privacy test <ExternalLink size={11} style={{ verticalAlign: "-1px" }} /></a>
        </div>
      ) : null}
      <div className="stage-note">
        <span>{dealing ? "A real episode 007 replay begins in a moment." : taken ? `Accepted ${usd(finalOffer ?? offer)} via TAKE.` : wonLucky ? "Lucky case wins at close." : "Click a sealed case to open it — this is a replay of a real devnet episode."}</span>
        <a href="/play" style={{ color: "var(--brass-strong)", fontFamily: "var(--font-mono)", fontSize: 11, textDecoration: "underline" }}>Play the live pilot →</a>
      </div>
    </div>
  );
}
