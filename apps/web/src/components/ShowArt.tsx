import { EyeOff, LockKeyhole, Check } from "lucide-react";

const CURVE = [["6", 96], ["5", 90], ["4", 82], ["3", 72], ["2", 60]] as const;

export function CasesArt() {
  return <div className="art-cases" aria-hidden="true">{[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className={n === 3 ? "held" : ""}><b>{n}</b><LockKeyhole size={11} /></span>)}</div>;
}
export function PriceArt() {
  return (
    <svg className="art-price" viewBox="0 0 240 110" preserveAspectRatio="none" aria-hidden="true">
      {[22, 55, 88].map((y) => <line key={y} x1="0" x2="240" y1={y} y2={y} className="grid" />)}
      <path className="area" d="M0 78 L22 70 L44 76 L66 54 L88 62 L110 44 L132 52 L154 34 L176 42 L198 24 L220 32 L240 18 V110 H0Z" />
      <path className="line" pathLength={1} d="M0 78 L22 70 L44 76 L66 54 L88 62 L110 44 L132 52 L154 34 L176 42 L198 24 L220 32 L240 18" />
    </svg>
  );
}
export function CurveArt() {
  return <div className="art-curve" aria-label="Factor by cases left: 96, 90, 82, 72, 60 percent">{CURVE.map(([n, v]) => <div key={n}><small>{v}%</small><i style={{ height: `${v}%` }} /><span>{n}</span></div>)}</div>;
}

/** The Banker's rule as a picture: sealed cases, live price, public curve, one offer. */
export function RuleFlow() {
  return (
    <ol className="flow">
      <li><header><b>1</b>Six sealed cases</header><div className="flow-art"><CasesArt /></div><p>VRF shuffles them. No one can look.</p></li>
      <li><header><b>2</b>Live SOL price</header><div className="flow-art"><PriceArt /></div><p>Pinned Pyth Lazer feed, checked onchain.</p></li>
      <li><header><b>3</b>Public curve</header><div className="flow-art"><CurveArt /></div><p>Fixed by how many cases are left.</p></li>
      <li className="flow-offer"><header><b>4</b>One offer</header><div className="flow-art"><div><strong>$40.66</strong><small>test USDC · episode 007</small><div className="flow-btns"><span>TAKE</span><span>OPEN</span></div></div></div><p>No admin can type over it.</p></li>
    </ol>
  );
}

/** One picture per job for the Sealed / Priced / Settled tabs. */
export function JobArt({ id }: { id: string }) {
  if (id === "sealed") return (
    <div className="jobart"><CasesArt /><div className="jobart-wall" aria-hidden="true" />
      <div className="jobart-who">{["Host", "Player", "Audience"].map((w) => <div key={w}><EyeOff size={16} /><span>{w}</span><code>null</code></div>)}</div></div>
  );
  if (id === "priced") return (
    <div className="jobart"><div className="jobart-top"><span>SOL / USD</span><span className="on"><i />PYTH LAZER</span></div><div className="jobart-price"><PriceArt /></div><CurveArt /></div>
  );
  return (
    <div className="jobart jobart-settle">
      {[["Rollup", "pays test USDC once"], ["Cases", "all six become public"], ["Solana", "receipt + 0.05 devnet SOL"]].map(([a, b]) => <div key={a}><span className="tick"><Check size={15} /></span><div><b>{a}</b><small>{b}</small></div></div>)}
    </div>
  );
}

/** Pictures for "why now": a sealed box, taps with no fee, a price that becomes a receipt. */
export function WhyArt({ i }: { i: number }) {
  if (i === 0) return <div className="why-art"><CasesArt /></div>;
  if (i === 1) return (
    <div className="why-art why-taps" aria-hidden="true">
      {["Open a case", "Lock a guess", "Get an offer", "Take the deal"].map((t, n) => <div key={t} style={{ ["--w" as string]: `${100 - n * 9}%` }}><span>{t}</span><b>0 fee</b></div>)}
    </div>
  );
  return (
    <div className="why-art why-chain" aria-hidden="true">
      <PriceArt />
      <div><span>VRF</span><i /><span>Price</span><i /><span>Payout</span><i /><span className="last">Receipt</span></div>
    </div>
  );
}
