"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

const STEPS = [
  {
    id: "deal", n: "01", title: "The deal",
    body: "Six prize cases come from the sponsor catalog. MagicBlock VRF shuffles which case holds what, and writes the mapping into a private case book. Nobody — not the host, not the Banker — picks the jackpot case.",
    point: "VRF callback → sealed CaseBook · deal nonce recorded",
  },
  {
    id: "price", n: "02", title: "The Banker prices",
    body: "Inside the TEE, the program reads the hidden book and the live Pyth Lazer SOL/USD feed. It caps each remaining case in test USDC, sums the expected value and applies a public curve. No producer types an offer.",
    point: "offer = floor(remaining EV × factor_bps / 10,000)",
  },
  {
    id: "decide", n: "03", title: "You decide. They predict.",
    body: "Hold TAKE, or open one more sealed, non-lucky case. Before the move, the audience locks free TAKE/OPEN predictions on their phones. Nothing is revealed until you choose; a permissionless timeout opens the default case if you stall.",
    point: "TAKE or OPEN · 20s window · sealed audience picks",
  },
  {
    id: "settle", n: "04", title: "Paid once. Proved forever.",
    body: "TAKE or outlast the last case and test USDC pays once on the rollup. Finalize reveals all six cases and flips both books public. A base receipt records the result and pays a 0.05 devnet SOL champion bonus.",
    point: "ER payout + public reveal → base receipt + SOL bonus",
  },
];

const VISUALS: Record<string, React.ReactNode> = {
  deal: (
    <div className="story-panel">
      <div className="story-panel-head"><span>MAGICBLOCK VRF</span><span className="chip live"><span className="dot" />SHUFFLING</span></div>
      <div className="deal-cases">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div className={`deal-case ${n === 3 ? "held" : ""}`} key={n}><span className="serif">{n}</span><small>{n === 3 ? "HELD" : "SEALED"}</small></div>
        ))}
      </div>
      <div className="mini-board">
        <div className="mini-row"><span>EPISODE 007 · DEAL</span><b>nonce 1 · dealt</b></div>
        <div className="mini-row"><span>CASE BOOK</span><b>private · no-member PER</b></div>
        <div className="mini-row"><span>OUTSIDER READ</span><b>null</b></div>
      </div>
    </div>
  ),
  price: (
    <div className="story-panel">
      <div className="story-panel-head"><span>ON TEE · PRICING ORACLE</span><span className="chip live"><span className="dot" />SOL/USD LIVE</span></div>
      <div className="offer-mock">
        <div className="label">THE BANKER OFFERS · 6 CASES LEFT</div>
        <div className="offer-mock-num">$40.66 <small>test USDC</small></div>
        <div className="offer-mock-meta"><span>EV <b>$42.37</b></span><span>FACTOR <b>96%</b></span><span>CAP <b>$100</b></span></div>
      </div>
      <div className="mini-board">
        <div className="mini-row"><span>value_i</span><b>min(qty × price, cap)</b></div>
        <div className="mini-row"><span>remaining_ev</span><b>$42.37</b></div>
        <div className="mini-row"><span>offer</span><b>floor(EV × 9600 / 10,000)</b></div>
      </div>
    </div>
  ),
  decide: (
    <div className="story-panel">
      <div className="story-panel-head"><span>LIVE DECISION · 20s</span><span className="chip live"><span className="dot" />ROUND 1 OF 5</span></div>
      <div className="decide-mock">
        <div className="decide-offer"><span className="label">BANKER OFFER</span><b>$40.66</b></div>
        <div className="decide-actions">
          <span className="decide-btn primary">Hold to TAKE</span>
          <span className="decide-btn">OPEN a case</span>
        </div>
        <div className="decide-audience"><span><b>1</b> sealed prediction</span><span className="chip"><span className="dot" style={{ background: "var(--stage-good)" }} />TEE sealed</span></div>
      </div>
      <div className="mini-board">
        <div className="mini-row"><span>CONTESTANT</span><b>TAKE or OPEN</b></div>
        <div className="mini-row"><span>AUDIENCE</span><b>hidden until the move</b></div>
        <div className="mini-row"><span>TIMEOUT</span><b>permissionless client_tick</b></div>
      </div>
    </div>
  ),
  settle: (
    <div className="story-panel">
      <div className="story-panel-head"><span>SETTLEMENT</span><span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />PAID</span></div>
      <div className="settle-mock">
        <div className="settle-stamp">PAID</div>
        <div><div className="label">OFFER ACCEPTED</div><div className="settle-num">$10.27 <small>test USDC</small></div><div className="muted-small">+ 0.05 devnet SOL champion bonus</div></div>
      </div>
      <div className="mini-board">
        <div className="mini-row"><span>ER FINALIZE</span><b>payout once · books public</b></div>
        <div className="mini-row"><span>BASE RECEIPT</span><b>Magic Action · source 1 · +0.05 SOL</b></div>
        <div className="mini-row"><span>CASES REVEALED</span><b>6 / 6</b></div>
      </div>
    </div>
  ),
};

export function ShowStory() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setActive((i) => (i + 1) % STEPS.length), 5200);
    return () => clearInterval(t);
  }, [auto]);
  const step = STEPS[active];
  return (
    <div className="story-grid">
      <div className="story-steps" role="tablist" aria-label="Four beats of one episode">
        {STEPS.map((s, i) => (
          <button key={s.id} role="tab" aria-selected={i === active} className={`story-step ${i === active ? "active" : ""}`} onClick={() => { setActive(i); setAuto(false); }}>
            <div className="step-num">{i < active ? <Check size={13} /> : s.n}</div>
            <div style={{ minWidth: 0 }}>
              <h3>{s.title}</h3>
              <p>{i === active ? s.body : s.point}</p>
              {i === active ? <div className="story-progress" aria-hidden="true"><i /></div> : null}
            </div>
          </button>
        ))}
        <div className="row" style={{ gap: 8, marginTop: 4 }}>
          <Link href="/proofs" className="btn sm">See the receipts <ArrowUpRight size={14} /></Link>
          <a href="/demo/banker-demo.mp4" target="_blank" rel="noreferrer" className="btn sm ghost">Watch the demo ↗</a>
        </div>
      </div>
      <div className="story-visual" role="tabpanel" key={step.id}>
        {VISUALS[step.id]}
        <div className="row" style={{ gap: 8 }}>
          <span className="chip live"><span className="dot" />TEE</span>
          <span className="chip">VRF</span>
          <span className="chip">ORACLE</span>
          <span className="chip">eSPL</span>
          <span className="chip">MAGIC ROUTER</span>
          <span className="chip">PAYMENTS API</span>
        </div>
      </div>
    </div>
  );
}
