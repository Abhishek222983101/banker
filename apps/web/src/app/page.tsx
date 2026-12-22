import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Eye, LockKeyhole, Radio, ShieldCheck, Sparkle } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { StageReplay } from "@/components/StageReplay";
import { LandingTabs } from "@/components/LandingTabs";

const STACK = ["Ephemeral Rollup", "Private ER (TEE)", "Ephemeral Permissions", "VRF", "Pricing Oracle", "eSPL", "test USDC", "base receipt"];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="wrap">
            <div className="hero-grid">
              <div>
                <div className="section-kicker" style={{ marginBottom: 14 }}>SOLANA BLITZ V11 · PLAY THE MARKET</div>
                <h1 className="h-xl">Six cases. The Banker is the market.</h1>
                <p className="lead">A live onchain game show. The prize cases are sealed inside a MagicBlock TEE, the Banker’s offer is priced from a live Oracle feed, and the audience predicts every move from their phones.</p>
                <div className="row hero-actions">
                  <Link href="/play" className="btn primary big">Play a case <ArrowRight size={18} /></Link>
                  <Link href="#show" className="btn big">See how a show runs</Link>
                </div>
                <div className="hero-trust">
                  <span><span className="dot" />DEVNET PILOT</span>
                  <span>free entry</span>
                  <span>sponsor-funded test-USDC prizes</span>
                  <span>no cash value</span>
                </div>
              </div>
              <div>
                <StageReplay />
              </div>
            </div>
          </div>
        </section>

        <div className="marquee" aria-label="Built on MagicBlock">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <span key={dup} aria-hidden={dup === 1 ? true : undefined}>
                {STACK.map((s) => <span key={s} style={{ display: "inline-flex", alignItems: "center", gap: 28 }}><b>{s}</b><span style={{ color: "var(--hairline-strong)" }}>◆</span></span>)}
              </span>
            ))}
          </div>
        </div>

        <section className="section" id="show">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-kicker">THE SHOW, IN FOUR BEATS</div>
                <h2 className="h-lg">One episode. Nothing backstage decides the outcome.</h2>
              </div>
              <p className="lead">Four things happen in every show, and each one is a transaction you can check. No producer picks the jackpot case. No host types an offer. No backend owns the result.</p>
            </div>
            <div className="story-grid">
              <div className="story-steps">
                {[
                  ["01", "The deal", "Six prize cases are filled from the sponsor’s catalog. MagicBlock VRF shuffles which case holds which prize, so nobody chooses the jackpot’s case. The mapping is written into a private case book."],
                  ["02", "The Banker’s price", "The program reads the hidden book inside the TEE and prices the remaining cases from a live Pyth Lazer Oracle feed on the rollup. The offer is a deterministic curve over that value — not a producer’s gut."],
                  ["03", "The decision", "You choose TAKE or open one more case. The audience locks free TAKE/OPEN predictions before you move; their choices stay sealed until you decide. A permissionless fallback opens the default case if you stall."],
                  ["04", "The proof", "TAKE or outlast the last case and test USDC pays once on the rollup. Finalize reveals every case, and a base receipt records the result plus a devnet SOL champion bonus."],
                ].map(([n, t, b]) => (
                  <div className="story-step" key={n}>
                    <div className="step-num">{n}</div>
                    <div><h3>{t}</h3><p>{b}</p></div>
                  </div>
                ))}
              </div>
              <div className="story-visual">
                <div>
                  <div className="label" style={{ marginBottom: 12 }}>WHAT THE PROGRAM ACTUALLY DOES</div>
                  <dl className="kv">
                    <div className="kv-item"><dt>DEAL</dt><dd>VRF callback → hidden CaseBook</dd></div>
                    <div className="kv-item"><dt>PRICE</dt><dd>SOL/USD feed → offer curve</dd></div>
                    <div className="kv-item"><dt>DECIDE</dt><dd>TAKE / OPEN on the rollup</dd></div>
                    <div className="kv-item"><dt>SETTLE</dt><dd>test USDC once + base receipt</dd></div>
                  </dl>
                </div>
                <div className="mini-board">
                  <div className="mini-row"><span>EPISODE 007 · DEAL</span><b>nonce 1 · dealt</b></div>
                  <div className="mini-row"><span>OFFER 3 · 4 cases left</span><b>20,698,256 µUSDC</b></div>
                  <div className="mini-row"><span>CONTESTANT</span><b>TAKE</b></div>
                  <div className="mini-row"><span>PAID · BASE RECEIPT</span><b>10,270,522 µUSDC + 0.05 SOL</b></div>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span className="chip live"><span className="dot" />TEE</span>
                  <span className="chip">VRF</span>
                  <span className="chip">ORACLE</span>
                  <span className="chip">eSPL</span>
                  <Link href="/proofs" className="btn sm" style={{ marginLeft: "auto" }}>Proofs <ArrowUpRight size={14} /></Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="how">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-kicker">THREE LOAD-BEARING JOBS</div>
                <h2 className="h-lg">Privacy, live markets and instant settlement in one loop.</h2>
              </div>
              <p className="lead">If a piece breaks, the show breaks. These are the three MagicBlock jobs the pilot relies on — not badge integrations, and not a checklist.</p>
            </div>
            <LandingTabs />
          </div>
        </section>

        <section className="section" id="tour">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-kicker">THE 90-SECOND TOUR</div>
                <h2 className="h-lg">Five stops. About ninety seconds. No wallet extension.</h2>
              </div>
              <p className="lead">Every stop opens a real page. If you only have a minute: replay the stage, then check the proof wall.</p>
            </div>
            <div className="tour-grid">
              {[
                ["1", "See the stage", "Open a sealed case, watch the offer roll and the audience count move.", "/#show", "Watch the replay"],
                ["2", "Try to peek", "The private case book is no-member PER. Outsiders get null while the show is live.", "/proofs#privacy", "Open privacy proof"],
                ["3", "Join the audience", "Predict TAKE or OPEN for free before the contestant decides. Sealed until the decision.", "/play", "Play the pilot"],
                ["4", "Read the Banker’s rule", "The offer formula, caps, curve and failure policy are on the rules page.", "/rules", "Open rules"],
                ["5", "Check the receipt", "Case transactions, ER payout, base receipt and honest limits — all on one page.", "/proofs", "Open proof wall"],
              ].map(([n, t, b, href, l]) => (
                <div className="tour-card" key={n}>
                  <span className="n">{n} / 5</span>
                  <h3>{t}</h3>
                  <p>{b}</p>
                  <Link href={href}>{l} <ArrowRight size={13} /></Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-kicker">WHY A GAME SHOW, WHY NOW</div>
                <h2 className="h-lg">A hidden-case show was impossible onchain until now.</h2>
              </div>
              <p className="lead">TV hides the cases with a producer. Onchain, that producer is a TEE; the Banker’s gut becomes live market data; the prize settles in test USDC on Solana.</p>
            </div>
            <div className="why-grid">
              {[
                ["01", "Sealed became possible", "MagicBlock Private ER runs program state inside a TEE with per-account permissions. Unauthorized readers get nothing while the program still computes the offer.", "Proof: outsider read null · /proofs#per"],
                ["02", "Instant became free", "The live loop runs on the Private Ephemeral Rollup at rollup speed with zero ER fees. Open a case, predict a move, reveal a value — no base-layer fee per tap.", "Proof: ER signatures + replay · /proofs#er"],
                ["03", "A fair Banker became verifiable", "VRF shuffles the cases; a pinned Oracle feed prices the offer; test USDC pays once from a locked vault; a base receipt records the outcome.", "Proof: transaction evidence · /proofs"],
              ].map(([n, t, b, src]) => (
                <div className="why-card" key={n}>
                  <div className="n">{n}</div>
                  <h3>{t}</h3>
                  <p>{b}</p>
                  <div className="source">{src}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="rule">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-kicker">THE BANKER’S RULE</div>
                <h2 className="h-lg">No one backstage can open the case.</h2>
              </div>
              <p className="lead">The Banker is a formula over public inputs and hidden contents. The program checks every input; the sponsor locked the maximum liability before the show began.</p>
            </div>
            <div className="rule-grid">
              <div className="rule-col">
                <h3>The contestant lays the table</h3>
                <p>Pick a lucky case. Take the offer or open another case. You never see the hidden mapping.</p>
                <p className="muted-small">Timeout opens the lowest openable case, so the show cannot be held hostage.</p>
              </div>
              <div className="formula-card">
                <div className="label">THE BANKER’S OFFER · PILOT VERSION</div>
                <div className="formula">
                  <div><b>value_i</b> = min( qty_i × live Oracle price_i , cap_i )</div>
                  <div><b>remaining_ev</b> = Σ value_i over unopened cases</div>
                  <div><b>offer</b> = floor( remaining_ev × factor_bps[n] / 10,000 )</div>
                  <div style={{ marginTop: 10 }}>factor curve by cases left (n): <b>6→96% · 5→90% · 4→82% · 3→72% · 2→60%</b></div>
                </div>
                <div className="row" style={{ marginTop: 18, gap: 8 }}>
                  <Link href="/rules#formula" className="btn sm">Read the full rule</Link>
                  <Link href="/proofs#oracle" className="btn sm ghost">Oracle checks</Link>
                </div>
              </div>
              <div className="rule-col">
                <h3>The program seals and prices</h3>
                <p>VRF deals once. The case book and predictions live in no-member PER accounts. The program validates the Oracle feed, price bounds and freshness, and fails closed on stale data.</p>
                <p className="muted-small">Caps and liability are fixed before deal. No admin can edit an offer.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="sponsors">
          <div className="wrap">
            <div className="split-2">
              <div>
                <div className="section-kicker">FOR SPONSORS</div>
                <h2 className="h-md">Put a prize on live TV. Cap what it can cost.</h2>
                <p className="lead" style={{ fontSize: 16 }}>A sponsor funds branded prize cases in test USDC. The contract locks a known maximum liability, produces a clippable live episode, and leaves a public receipt.</p>
                <ul className="job-list">
                  <li><BadgeCheck size={16} />Six-case catalog funded up front; liability locked per episode</li>
                  <li><BadgeCheck size={16} />Branded cases and sponsor credit on the stage</li>
                  <li><BadgeCheck size={16} />Audience predictions, short clips and public proof</li>
                </ul>
                <p className="muted-small" style={{ marginTop: 14 }}>Devnet pilot. Sponsored test-USDC prizes have no cash value. Free entry, no paid chance. Sponsor pilots are the next step, not a current customer claim.</p>
              </div>
              <div className="frame">
                <div className="label">FOR BUILDERS & JUDGES</div>
                <h3 className="serif" style={{ fontSize: 30, margin: "8px 0 10px" }}>One repo. Every claim has a job.</h3>
                <p className="muted" style={{ fontSize: 14.5 }}>The pilot uses five MagicBlock products end to end. What is not wired in this build is listed in the limits — no badge claims, no fake green.</p>
                <div className="tx-list" style={{ marginTop: 12 }}>
                  <div className="tx-row"><span>Program · devnet</span><code>HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX</code></div>
                  <div className="tx-row"><span>Repository</span><a href="https://github.com/Abhishek222983101/banker" target="_blank" rel="noreferrer">github.com/Abhishek222983101/banker ↗</a></div>
                  <div className="tx-row"><span>Architecture docs</span><a href="https://github.com/Abhishek222983101/banker/tree/master/docs" target="_blank" rel="noreferrer">docs/ ↗</a></div>
                </div>
                <div className="row" style={{ marginTop: 18 }}>
                  <Link href="/proofs" className="btn sm">Open proof wall</Link>
                  <Link href="/judges" className="btn sm">Judge verification room</Link>
                  <Link href="/rules#limits" className="btn sm ghost">Read limits</Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-kicker">STRAIGHT ANSWERS</div>
                <h2 className="h-lg">Questions judges actually ask.</h2>
              </div>
              <p className="lead">Short answers here; full detail on <Link href="/rules" style={{ textDecoration: "underline" }}>Rules</Link> and <Link href="/proofs" style={{ textDecoration: "underline" }}>Proofs</Link>.</p>
            </div>
            <div className="faq">
              {[
                ["Is this gambling?", "No. Entry is free, contestants qualify without paying, prizes are sponsor-funded, and every amount is devnet test USDC with no cash value. There is no paid chance and no house edge."],
                ["Can the host or a producer see the cases?", "No client can read the private case book or audience prediction box while the show is live — host, contestant and audience get null or denied. The program reads them inside a MagicBlock TEE. That trusts the TEE operator; it is not ZK privacy, and we state that in LIMITS."],
                ["Where does the Banker’s offer come from?", "A deterministic program formula over the capped live USD value of the unopened cases from a pinned Pyth Lazer SOL/USD feed on the rollup, times a public curve. No admin can edit the offer or case mapping after the deal. The formula is on the rules page."],
                ["What happens if I disconnect or the VRF is slow?", "If the decision deadline passes, any client can call the permissionless tick to auto-open the lowest openable case. If the VRF or feed stays unavailable, the House can void/recover the episode instead of leaving funds locked."],
                ["Is the money real?", "No. It is devnet test USDC and a devnet SOL champion bonus with no cash value. We show the transaction proof anyway. Real-value prizes would require legal review and real custody."],
                ["What is actually built?", "The proof page separates verified pilot features from planned/cut integrations. The pilot wires ER/TEE, PER, VRF, Pricing Oracle, eSPL test USDC and a base receipt. Hydra, SessionTokenV2, Ephemeral Accounts, Magic Actions, Payments API and Router are not claimed unless verified."],
              ].map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <div className="faq-a">{a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 20 }}>
          <div className="wrap">
            <div className="cta-band">
              <div>
                <h2 className="h-md" style={{ marginBottom: 10 }}>Take a seat. Or try to peek.</h2>
                <p className="lead">Play the devnet pilot with no wallet extension. Or open the proof and see how the Banker works.</p>
              </div>
              <div className="row">
                <Link href="/play" className="btn primary big">Play a case <ArrowRight size={18} /></Link>
                <Link href="/proofs" className="btn big">See the proof</Link>
              </div>
            </div>
            <p className="mono muted-small" style={{ textAlign: "center", marginTop: 16 }}>Free entry · sponsor-funded test-USDC prizes · no cash value · devnet only</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
