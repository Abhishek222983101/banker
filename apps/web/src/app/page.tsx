import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Eye, LockKeyhole, Play, Radio, ShieldCheck, Sparkle } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { StageReplay } from "@/components/StageReplay";
import { LandingTabs } from "@/components/LandingTabs";
import { ShowStory } from "@/components/ShowStory";

const STACK = ["Ephemeral Rollup", "Private ER (TEE)", "Ephemeral Permissions", "VRF", "Pricing Oracle", "eSPL", "Magic Actions", "Magic Router", "Payments API"];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="on-air-strip" aria-label="Show status">
          <div className="wrap on-air-inner">
            <span className="on-air-badge"><span className="dot" />ON AIR · DEVNET</span>
            <span className="on-air-text">SOLANA BLITZ V11 · PLAY THE MARKET</span>
            <span className="on-air-text">SHOW 007 · REPLAY</span>
            <span className="on-air-rule" aria-hidden="true" />
            <Link href="/episode/16" className="on-air-link">Latest result · Ep 016 · lucky case wins <ArrowUpRight size={12} /></Link>
          </div>
        </div>

        <section className="hero">
          <div className="wrap">
            <div className="hero-grid">
              <div>
                <div className="hero-live"><span className="on-air-dot" />LIVE ONCHAIN GAME SHOW · MAGICBLOCK</div>
                <h1 className="h-xl">Six cases. The Banker is the market.</h1>
                <p className="lead">Six prize cases sealed in a MagicBlock TEE. A Banker who prices every offer from live Oracle markets. A free audience predicting each move from their phone. One show — every step public.</p>
                <div className="hero-flow" aria-label="How one episode works">
                  {[["01", "VRF shuffles"], ["02", "TEE seals"], ["03", "Oracle prices"], ["04", "You choose"]].map(([n, t], i) => (
                    <span className="hero-flow-step" key={n}><b>{n}</b>{t}{i < 3 ? <i aria-hidden="true">→</i> : null}</span>
                  ))}
                </div>
                <div className="row hero-actions">
                  <Link href="/play" className="btn primary big">Play a case <ArrowRight size={18} /></Link>
                  <a href="/demo/banker-demo.mp4" target="_blank" rel="noreferrer" className="btn big"><Play size={16} /> Watch the demo</a>
                </div>
                <div className="hero-trust">
                  <span><span className="dot" />DEVNET PILOT</span>
                  <span>free entry</span>
                  <span>sponsor-funded test-USDC prizes</span>
                  <span>no cash value</span>
                </div>
              </div>
              <div>
                <div className="stage-caption"><span>INTERACTIVE REPLAY · CLICK A CASE</span><span>EPISODE 007</span></div>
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
                <div className="section-kicker">ONE EPISODE · FOUR BEATS · 90 SECONDS</div>
                <h2 className="h-lg">Nothing backstage decides the outcome.</h2>
              </div>
              <p className="lead">Tap through the four beats of a real episode. Cases are shuffled by VRF, hidden inside the TEE, priced from live markets, resolved by your choice — and then every secret becomes public.</p>
            </div>
            <ShowStory />
          </div>
        </section>

        <section className="section" id="inside">
          <div className="wrap">
            <div className="section-head">
              <div>
                <div className="section-kicker">INSIDE THE REAL PRODUCT</div>
                <h2 className="h-lg">Not a mockup. A live pilot.</h2>
              </div>
              <p className="lead">Three windows from the production app on devnet: the contestant stage, the audience seat, and the settled receipt. Every number comes from a real run.</p>
            </div>
            <div className="inside-grid">
              <Link href="/episode/15" className="inside-card">
                <div className="inside-img"><img src="/shots/live-stage.png" alt="BANKER live stage with six sealed cases and a Banker offer" /></div>
                <div className="inside-meta"><span className="label">01 · CONTESTANT STAGE</span><span className="chip live"><span className="dot" />ON AIR</span></div>
                <h3>Hold to TAKE. Or open a sealed case.</h3>
                <p>The Banker posts an Oracle-priced offer every 20 seconds. Open a case to reprice it, or take the deal.</p>
                <span className="inside-link">Open episode 15 <ArrowUpRight size={13} /></span>
              </Link>
              <Link href="/episode/15/watch" className="inside-card">
                <div className="inside-img"><img src="/shots/audience.png" alt="BANKER audience watch page with sealed TAKE and OPEN prediction controls" /></div>
                <div className="inside-meta"><span className="label">02 · AUDIENCE SEAT</span><span className="chip">FREE · NO WALLET</span></div>
                <h3>Predict the move from your phone.</h3>
                <p>Lock TAKE or OPEN before the contestant decides. Picks stay sealed in the TEE until the move resolves.</p>
                <span className="inside-link">Open audience view <ArrowUpRight size={13} /></span>
              </Link>
              <Link href="/episode/16" className="inside-card">
                <div className="inside-img"><img src="/shots/result.png" alt="BANKER settled episode receipt with PAID stamp and revealed prize cases" /></div>
                <div className="inside-meta"><span className="label">03 · SETTLED RECEIPT</span><span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />PAID</span></div>
                <h3>One payout. Every case public.</h3>
                <p>Test USDC pays once on the rollup. Finalize flips both books public, then commits + undelegates with a Magic Action that writes the base receipt + SOL bonus.</p>
                <span className="inside-link">Open episode 16 <ArrowUpRight size={13} /></span>
              </Link>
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
                <p className="muted" style={{ fontSize: 14.5 }}>The pilot runs the MagicBlock stack end to end — Private ER, PER, VRF, Pricing Oracle, eSPL, Magic Actions commit + undelegate, Magic Router and Payments API live checks. Every claim opens on the proof wall; no fake green.</p>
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
                ["What is actually built?", "The proof page maps every feature to a devnet transaction, a reproducible script, or an evidence file. The pilot wires ER/TEE, PER, VRF, Pricing Oracle, eSPL test USDC, Magic Actions commit + undelegate with a post-undelegate receipt action, Magic Router discovery, Payments API live checks, timeout fallback and a public base receipt."],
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
