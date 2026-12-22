"use client";
// Signature BANKER stage, authored as custom CSS/React for this project. Replay of devnet episode 007.
// No 21st.dev code from #46765 (shuffle), #53648 (flip) or #36173 (odds) is bundled: those were reviewed and rejected
// for missing helpers or betting/odds framing. Sealed data is real settled state — no gradients, glows, fake outcomes or random numbers.
import replay from "@/data/replay.json";
import { useState } from "react";
import { RotateCcw, Eye, ExternalLink } from "lucide-react";
import { OfferTicker } from "./OfferTicker";

const usd = (micro: number) => `$${(micro / 1_000_000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const sol = (lamports: number) => `${(lamports / 1_000_000_000).toLocaleString("en-US", { maximumFractionDigits: 3 })} SOL`;
const offers: number[] = replay.offers;

function factorFor(remaining: number, fallback: number) {
  return ({ 6: 9600, 5: 9000, 4: 8200, 3: 7200, 2: 6000 } as Record<number, number>)[remaining] ?? fallback;
}

export function StageReplay() {
  const [opened, setOpened] = useState<number[]>([0]);
  const [taken, setTaken] = useState(false);
  const [wonLucky, setWonLucky] = useState(false);
  const [peeked, setPeeked] = useState(false);
  const [finalOffer, setFinalOffer] = useState<number | null>(null);
  const lucky = replay.luckyCase;
  const nonLucky = [0, 1, 2, 3, 4, 5].filter((i) => i !== lucky);
  const sealedNonLucky = nonLucky.filter((i) => !opened.includes(i));
  const offerIdx = Math.min(opened.length, offers.length - 1);
  const offer = offers[offerIdx];
  const remaining = 6 - opened.length;
  const round = Math.min(opened.length, 4) + 1;
  const revealValue = (i: number) => replay.cases[i].valueMicro;

  function openCase(i: number) {
    if (taken || wonLucky || i === lucky || opened.includes(i)) return;
    if (sealedNonLucky.length === 1) { setOpened([...opened, i]); setWonLucky(true); return; }
    setOpened([...opened, i]);
  }
  function take() { if (taken || wonLucky) return; setFinalOffer(offer); setTaken(true); }
  function reset() { setOpened([0]); setTaken(false); setWonLucky(false); setPeeked(false); setFinalOffer(null); }

  return (
    <div className="stage" aria-label="BANKER stage replay of episode 7">
      <div className="stage-top">
        <span className="stage-id">REPLAY · EPISODE 007 · DEVNET</span>
        <span className="chip on-stage"><span className="dot" style={{ background: "var(--brass)" }} />REPLAY</span>
      </div>
      <div className="stage-body">
        <div className="offerbox" role="group" aria-label="Banker offer">
          <div>
            <div className="offer-label">{taken ? "You took the offer" : wonLucky ? "Your lucky case wins" : `The Banker offers · round ${round}`}</div>
            <div className="offer-num">
              <OfferTicker value={taken ? (finalOffer ?? offer) : offer} format={(n) => usd(n)} />
              <span className="offer-unit">test USDC</span>
            </div>
          </div>
          <div>
            <div className="offer-meta"><span><b>{remaining}</b> cases left</span><span><b>{factorFor(remaining, replay.factorBps)}</b> factor bps</span><span>{taken ? "settled" : wonLucky ? "case" : "offer"}</span></div>
            {!taken && !wonLucky ? <div className="countdown-bar" aria-hidden="true"><i style={{ width: "72%" }} /></div> : null}
          </div>
        </div>
        <div>
          <div className="cases" role="group" aria-label="Six prize cases">
            {replay.cases.map((c) => {
              const isOpened = opened.includes(c.index);
              const isLucky = c.index === lucky;
              const isFinalLucky = isLucky && (wonLucky || taken);
              const selectable = !taken && !wonLucky && !isOpened && !isLucky;
              return (
                <div key={c.index} className={`case ${isLucky ? "lucky" : ""} ${isOpened ? "opened" : ""}`} aria-label={`Case ${c.index + 1}${isOpened ? " opened" : isLucky ? " lucky" : " sealed"}`}>
                  {isOpened || isFinalLucky ? (
                    <>
                      <div className="plate">{c.index + 1}</div>
                      <div className="case-value">{sol(c.qtyLamports)}<span>{usd(revealValue(c.index))} · cap {usd(c.capMicro)}</span></div>
                    </>
                  ) : (
                    <>
                      <div className="plate">{c.index + 1}</div>
                      <span className="case-tag">{isLucky ? "HELD" : "SEALED"}</span>
                    </>
                  )}
                  {selectable && <button className="case-open-btn" onClick={() => openCase(c.index)} aria-label={`Open case ${c.index + 1}`} />}
                </div>
              );
            })}
          </div>
          <div className="ticker" aria-label="Replay market context">
            <span>ORACLE FEED · <b>SOL/USD</b> · <b>{replay.solPriceApprox ? `$${replay.solPriceApprox.toFixed(2)}` : "recorded"}</b> (replay)</span>
            <span>REMAINING EV · <b>{usd(replay.offerEv)}</b></span>
            <span>VRF DEAL · nonce <b>{replay.vrfNonce}</b></span>
          </div>
          <div className="stage-key">
            {!taken && !wonLucky ? <button className="btn sm primary" onClick={take}>Take {usd(offer)}</button> : <button className="btn sm" onClick={reset}><RotateCcw size={14} /> Replay</button>}
            <button className="btn sm" onClick={() => setPeeked(true)}><Eye size={14} /> Try to peek</button>
          </div>
        </div>
      </div>

      <div className="stage-bottom">
        <div className="banker-line">
          <span className="banker-mark" aria-hidden="true">B</span>
          <span>
            {taken ? "A deal is a deal. The rest becomes public." : wonLucky ? "One case left. The market gets the last word." : sealedNonLucky.length <= 1 ? "You can keep opening. I’ll keep counting." : "The market has an opinion. Here is mine."}
          </span>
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
        <span>{taken ? `Accepted ${usd(finalOffer ?? offer)} via TAKE.` : wonLucky ? "Lucky case wins at close." : "Click a sealed case to open it — this is a replay of a real devnet episode."}</span>
        <a href="/play" style={{ color: "var(--brass-strong)", fontFamily: "var(--font-mono)", fontSize: 11, textDecoration: "underline" }}>Play the live pilot →</a>
      </div>
    </div>
  );
}
