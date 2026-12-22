import Link from "next/link";
import { CircleAlert, ShieldCheck, Scale, Clock3 } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata = { title: "Rules & limits" };

export default function RulesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="page">
        <div className="wrap">
          <div className="page-head">
            <div>
              <div className="section-kicker">THE BANKER · PILOT RULES · DEVNET</div>
              <h1>How the show works.</h1>
              <p className="lead">Short, deterministic rules. Every clause below is enforced by the program or honestly marked as a pilot limit.</p>
            </div>
            <div className="row"><Link href="/play" className="btn primary">Play a case</Link><Link href="/proofs" className="btn">Proof wall</Link></div>
          </div>
          <div className="legal">
            <div className="banner">
              <Scale size={18} style={{ flex: "0 0 auto", marginTop: 2 }} />
              <div><b>Devnet pilot, no cash value.</b> Entry is free. Prizes are sponsor-funded devnet test USDC and a 0.05 devnet SOL champion bonus, both with no cash value. No paid chance, no purchase, no house edge. This is a technology demonstration on Solana devnet, not a real-money contest and not affiliated with any TV format.</div>
            </div>

            <h2 id="format">1. The format</h2>
            <p>Six prize cases are filled from a public catalog. Each case holds a quantity of SOL exposure with a sponsor cap in test USDC. MagicBlock VRF shuffles the six slots into a private case book inside a MagicBlock TEE before play begins.</p>
            <p>The contestant picks one lucky case to hold. The remaining five can be opened over up to five rounds. After every reveal (and before the first move), the Banker posts an offer to buy the contestant out of every remaining case, including the lucky case. The contestant chooses <b>TAKE</b> the offer or <b>OPEN</b> one more sealed, non-lucky case.</p>
            <p>If the contestant opens all five non-lucky cases, the lucky case wins its capped spot value. If the contestant takes an offer, the offer is paid. Either way the episode ends with one test-USDC payout on the ER and a public base receipt plus the devnet SOL champion bonus.</p>

            <h2 id="cases">2. Case catalog</h2>
            <p>Every episode uses the same six-case catalog. Values are computed with the live Oracle price at the moment a case is opened (or at the moment an offer is priced), capped in test USDC.</p>
            <div className="frame" style={{ overflowX: "auto", padding: 0, margin: "16px 0" }}>
              <table className="proof-table">
                <thead><tr><th>Case</th><th>SOL exposure</th><th>Sponsor cap</th><th>Max value</th></tr></thead>
                <tbody>
                  {[
                    [1, "0.035 SOL", "$5.00"],
                    [2, "0.055 SOL", "$8.00"],
                    [3, "0.085 SOL", "$12.00"],
                    [4, "0.115 SOL", "$16.00"],
                    [5, "0.180 SOL", "$24.00"],
                    [6, "0.260 SOL", "$35.00"],
                  ].map(([n, sol, cap]) => (
                    <tr key={n as number}><td style={{ fontWeight: 500 }}>Case {n}</td><td>{sol}</td><td>{cap} test USDC</td><td>{cap} test USDC</td></tr>
                  ))}
                  <tr><td style={{ fontWeight: 600 }}>Total</td><td>0.730 SOL</td><td>$100.00 test USDC</td><td>$100.00 test USDC</td></tr>
                </tbody>
              </table>
            </div>
            <p>The sum of caps is 100 test USDC, matching the House liability cap locked at open. The House keeps a 0.10 test USDC reserve above locked liability.</p>

            <h2 id="formula">3. The Banker&apos;s offer formula</h2>
            <p>The Banker is a deterministic formula over hidden case contents and the pinned live Oracle feed. No admin can type or edit an offer.</p>
            <div className="formula-card" style={{ margin: "16px 0" }}>
              <div className="label">PUBLIC FORMULA · ON TEE</div>
              <div className="formula">
                <div><b>value_i</b> = floor( qty_i × price_raw_i / 10^11 ) capped at cap_i</div>
                <div><b>remaining_ev</b> = sum of value_i over all unopened cases (lucky case included)</div>
                <div><b>offer</b> = floor( remaining_ev × factor_bps[n] / 10,000 )</div>
                <div style={{ marginTop: 10 }}>n = cases left · factor_bps = <b>6→96% · 5→90% · 4→82% · 3→72% · 2→60%</b></div>
              </div>
            </div>
            <p>The factor curve opens at 96% of remaining expected value with six cases left and tightens to 60% in the two-case endgame: early offers are close to fair, and later offers leave more upside with the contestant. Values are in micro-USDC (6 decimals). The SOL/USD price comes from a pinned Pyth Lazer feed account. The program checks the account owner, pinned feed key, posted slot, freshness within the episode max age, sanity bounds and canonical exponent. If the feed is stale or out of bounds, the offer is not posted and the episode pauses; it does not guess.</p>
            <p>Before play begins, <code>activate_episode</code> verifies HouseVault holds the locked liability plus the 0.10 USDC reserve. Every later offer is capped by that locked liability, so the House cannot promise more than the amount covered at activation.</p>

            <h2 id="decisions">4. Decisions &amp; timeouts</h2>
            <p>Each offer opens a 20 second decision window. The contestant can:</p>
            <ul>
              <li><b>TAKE</b> — accept the current offer. The episode moves to settlement and pays the offer amount once.</li>
              <li><b>OPEN</b> — choose any sealed non-lucky case. Its value is stamped at the live Oracle price, audience predictions for the round are resolved, and the next offer is priced.</li>
            </ul>
            <p>If the window expires without a move, any client can call the permissionless <code>client_tick</code>. The program auto-opens the lowest-numbered openable case and continues. A show cannot be held hostage by a disconnected contestant.</p>
            <p>If VRF or the Oracle stays unavailable beyond the program grace periods, <code>abort_show</code> on the ER marks the episode aborted and makes both books public; the House authority then releases the liability lock with <code>admin_cancel_episode</code> and writes an aborted receipt. No prize is paid.</p>

            <h2 id="audience">5. The audience</h2>
            <p>Audience seats are free and live in the same episode. During each open offer window, a seated burner can lock one sealed prediction: <b>TAKE</b> or <b>OPEN</b>. Predictions are stored in the Private ER prediction box with no-member permissions, so nobody — including the operator — can read individual picks while the round is live. Only aggregate sealed counts are public.</p>
            <p>When the contestant resolves that round, the program compares every prediction with the real move, records correct/wrong per seat, and flips the prediction box public at finalize. Predictions are for glory, not money — there is no paid prediction product.</p>

            <h2 id="settlement">6. Settlement &amp; receipt</h2>
            <p>The HouseVault is a program-owned test-USDC account on the ER (an eSPL ephemeral ATA). On finalize, the program pays the contestant once, marks the payout paid, then flips both private books public. An operator-attested base transaction writes the public receipt and sends the 0.05 devnet SOL champion bonus from the bonus vault. The episode is then replayable from public state alone.</p>

            <h2 id="limits">7. Limits &amp; what is not built</h2>
            <p>This pilot was built under a hackathon deadline with a small stack. We mark every cut explicitly rather than claiming coverage we do not have.</p>
            <div className="split-2" style={{ margin: "16px 0" }}>
              <div className="frame tint">
                <div className="label" style={{ color: "var(--signal)", marginBottom: 8 }}>VERIFIED END TO END</div>
                <ul className="job-list">
                  <li><ShieldCheck size={16} />Ephemeral Rollup + Private ER (TEE)</li>
                  <li><ShieldCheck size={16} />No-member Ephemeral Permissions + public flip</li>
                  <li><ShieldCheck size={16} />MagicBlock VRF case shuffle</li>
                  <li><ShieldCheck size={16} />Pricing Oracle SOL/USD feed</li>
                  <li><ShieldCheck size={16} />eSPL test-USDC vault + single payout</li>
                  <li><ShieldCheck size={16} />Base receipt + SOL bonus</li>
                </ul>
              </div>
              <div className="frame" style={{ borderColor: "rgb(138 90 0 / .25)", background: "var(--warn-soft)" }}>
                <div className="label" style={{ color: "var(--warn)", marginBottom: 8 }}>CUT / NOT CLAIMED</div>
                <ul className="job-list" style={{ marginTop: 0 }}>
                  <li><CircleAlert size={16} />Magic Action commit+undelegate: SDK builder failed against this ER stack; base receipt is operator-attested (source 4).</li>
                  <li><CircleAlert size={16} />SessionTokenV2: not wired; embedded burner cookie + TEE auth token used.</li>
                  <li><CircleAlert size={16} />Ephemeral Accounts / separate AudienceRoom: not wired; audience uses the episode&apos;s delegated PredictionBox.</li>
                  <li><CircleAlert size={16} />Hydra crank: not wired; permissionless client_tick is the fallback.</li>
                  <li><CircleAlert size={16} />Payments API / Magic Router / paid entry: not used; entry and predictions are free.</li>
                </ul>
              </div>
            </div>
            <h3 style={{ fontFamily: "var(--font-sans)", fontSize: 16, fontWeight: 500, marginTop: 22 }}>Trust model</h3>
            <p>Privacy depends on MagicBlock&apos;s Private ER running inside a TEE with attested hardware and on no-member PER enforcement. It is not zero-knowledge privacy against the TEE operator. The House admin key drives setup, offer nudges and the base receipt; it cannot alter case contents, offers, decisions or payouts onchain. The browser burner is an embedded devnet key in an HttpOnly cookie for demo convenience — no wallet extension, no real funds. Do not use this pilot for real-value prizes.</p>
            <h3 style={{ fontFamily: "var(--font-sans)", fontSize: 16, fontWeight: 500, marginTop: 22 }}>Data &amp; availability</h3>
            <p>Devnet RPC, MagicBlock TEE and Pyth Lazer devnet feeds can be slow or intermittently unavailable. If a page cannot reach the rollup it shows the last good state and retries. Episodes are single-active: one show at a time while the House clears. A shared test faucet drips 0.02 devnet SOL to new burners, rate-limited per wallet and per server process; it is not part of the game outcome.</p>
            <h3 style={{ fontFamily: "var(--font-sans)", fontSize: 16, fontWeight: 500, marginTop: 22 }}>Emergency recovery</h3>
            <p>If an episode gets stuck before a valid deal/settlement, the House authority can cancel and release the liability lock via <code>admin_cancel_episode</code>, writing an aborted receipt with no payout. This is a devnet operator recovery; it cannot pay a prize and cannot run while the show is healthy.</p>

            <div className="frame" style={{ marginTop: 28 }}>
              <div className="row" style={{ alignItems: "center", gap: 12 }}>
                <Clock3 size={20} style={{ color: "var(--signal)" }} />
                <div style={{ flex: 1 }}>
                  <div className="label">READY TO TRY IT?</div>
                  <p style={{ margin: "4px 0 0", fontSize: 15 }}>No extension. No payment. Six cases. The Banker is the market.</p>
                </div>
                <Link href="/play" className="btn primary">Play a case →</Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
