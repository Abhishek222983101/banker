"use client";
import { useState } from "react";
import { LockKeyhole, Radio, BadgeCheck, ArrowUpRight } from "lucide-react";

const TABS = [
  {
    id: "sealed", label: "Sealed", icon: LockKeyhole,
    title: "The cases and the picks stay hidden from every client.",
    body: "No-member PER accounts are unreadable while the show is live — not by the host, not by the contestant, not by the audience. At close, the program flips both books public so anyone can verify what was inside.",
    bullets: ["Private case book + prediction box on MagicBlock TEE", "Outsider read returns null while live", "Permission flip is part of settlement"],
    proof: "/proofs#per", proofLabel: "Privacy proof",
    rows: [["CaseBook", "sealed → null"], ["PredictionBox", "sealed → null"], ["Program read", "allowed"]],
  },
  {
    id: "priced", label: "Priced", icon: Radio,
    title: "The Banker’s offer is computed from hidden values and live Oracle prices.",
    body: "The program reads a pinned Pyth Lazer SOL/USD feed on the ER, validates owner, freshness, sanity bounds and canonical exponent, then applies the public curve. Stale data pauses the offer instead of settling a bad number.",
    bullets: ["Pinned SOL/USD feed, validated on TEE", "Curve 96% → 90% → 82% → 72% → 60% as cases open", "Offer capped by locked House liability"],
    proof: "/rules#formula", proofLabel: "Offer formula",
    rows: [["Feed", "SOL/USD · Pyth Lazer"], ["Curve", "96 → 90 → 82 → 72 → 60%"], ["Fail mode", "pause / void"]],
  },
  {
    id: "settled", label: "Settled", icon: BadgeCheck,
    title: "A win pays test USDC once on the rollup and writes a base receipt.",
    body: "The House vault is a program-controlled test-USDC account on the ER. Finalize pays the contestant once, reveals both books, and records a base receipt plus a devnet SOL champion bonus through the pilot’s operator-attested settlement.",
    bullets: ["eSPL test-USDC vault pays the contestant once", "Base receipt + 0.05 devnet SOL champion bonus", "Reveal all six cases for public verification"],
    proof: "/proofs#espl", proofLabel: "Payout proof",
    rows: [["Payout", "test USDC on ER"], ["Receipt", "base · attested"], ["Reveal", "all 6 cases"]],
  },
];

export function LandingTabs() {
  const [active, setActive] = useState(0);
  const t = TABS[active];
  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Three load-bearing jobs">
        {TABS.map((tab, i) => (
          <button key={tab.id} role="tab" aria-selected={i === active} className={`tab ${i === active ? "active" : ""}`} onClick={() => setActive(i)}>
            <tab.icon size={15} style={{ verticalAlign: "-2px", marginRight: 5 }} />{tab.label}
          </button>
        ))}
      </div>
      <div className="job-panel" role="tabpanel">
        <div>
          <h3>{t.title}</h3>
          <p>{t.body}</p>
          <ul className="job-list">
            {t.bullets.map((b) => <li key={b}><BadgeCheck size={16} />{b}</li>)}
          </ul>
          <div style={{ marginTop: 18 }}>
            <a className="btn sm" href={t.proof}>{t.proofLabel} <ArrowUpRight size={14} /></a>
          </div>
        </div>
        <div className="job-visual" aria-label={`${t.label} summary`}>
          <div className="mini-board">
            <div className="mini-row" style={{ borderBottom: "1px solid var(--stage-hairline)", color: "var(--stage-muted)" }}><span>JOB · {t.label.toUpperCase()}</span><span>STATE</span></div>
            {t.rows.map(([k, v]) => <div className="mini-row" key={k}><span>{k}</span><b>{v}</b></div>)}
            <div className="mini-row"><span>Proof</span><b>{t.proof}</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}
