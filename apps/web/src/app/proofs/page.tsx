import Link from "next/link";
import { ArrowUpRight, BadgeCheck, CircleAlert, ShieldCheck } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import proofs from "@/data/proofs.json";

export const metadata = { title: "Proofs" };

const usd = (micro: number) => `$${(micro / 1_000_000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const short = (s: string, n = 10) => `${s.slice(0, n)}…${s.slice(-n)}`;

const BASE_LABELS: Record<string, string> = {
  fundTestKeys: "Fund test contestant/audience keys",
  contestantCustody: "Create contestant custody + eSPL ephemeral ATA",
  open: "Open episode · lock House liability",
  delegateEpisode: "Delegate Episode → TEE",
  delegateCaseBook: "Delegate CaseBook → TEE",
  delegatePredictionBox: "Delegate PredictionBox → TEE",
  adminFinalize: "Admin finalize · base receipt + 0.05 SOL champion bonus",
};
const ER_LABELS: Record<string, string> = {
  activate: "Activate · verify HouseVault coverage",
  initPermissions: "Create no-member PER accounts (CaseBook + PredictionBox)",
  startShow: "Request VRF deal",
  take: "Contestant TAKE",
  finalize: "Finalize · eSPL payout + reveal + permission flip",
};
function erLabel(key: string) {
  if (ER_LABELS[key]) return ER_LABELS[key];
  if (key.startsWith("makeOffer_")) return `Make offer · round ${key.split("_")[1]}`;
  if (key.startsWith("predictR")) return `Audience sealed prediction · ${key.replace("predictR", "R").replace("-0", " seat A").replace("-1", " seat B")}`;
  if (key.startsWith("openCase_")) return `Contestant OPEN case · round ${key.split("_")[1]}`;
  return key;
}

export default function ProofsPage() {
  const r = proofs.receipt;
  return (
    <>
      <SiteHeader />
      <main id="main" className="page">
        <div className="wrap">
          <div className="page-head">
            <div>
              <div className="section-kicker">EVIDENCE · DEVNET · EPISODES 007 + 021</div>
              <h1>Proof wall.</h1>
              <p className="lead">Every verified claim links to a real devnet transaction, a real signed ER receipt, or an onchain account. No badge claims — every row opens a receipt, a script or a proof file.</p>
            </div>
            <div className="row">
              <Link href={`/episode/${proofs.episodeId}`} className="btn">Open episode result</Link>
              <Link href="/judges" className="btn">Judge guide</Link>
              <Link href="/rules#limits" className="btn ghost">Read limits</Link>
            </div>
          </div>

          <div className="banner" role="note">
            <ShieldCheck size={18} style={{ flex: "0 0 auto", marginTop: 2 }} />
            <div>
              <b>Read this first.</b> BASE transactions are real Solana devnet transactions and open on Solana Explorer. ER signatures execute on the MagicBlock TEE rollup (validator <code>MTEW…xzo</code>) and are confirmed by rollup signature status — they are <b>not</b> Solana base-layer transactions and are not linked to Explorer. The primary base receipt is written by the post-undelegate Magic Action (episode 021, source 1) in the base transaction that undelegates the three show accounts; older episodes and fallbacks use the program authority path (source 4).
            </div>
          </div>

          <div className="banner" role="note">
            <BadgeCheck size={18} style={{ flex: "0 0 auto", marginTop: 2 }} />
            <div>
              <b>Production runs also verified on Vercel:</b> episode 013 &amp; 015 covered no-wallet TAKE, mobile audience prediction and timeout fallback ($28.65 / $28.50 test USDC + bonus); episode 016 covered the lucky-case win path across five OPEN moves (outcome 2, $3.16 test USDC + bonus). Receipts and base signatures: <a href="https://github.com/Abhishek222983101/banker/blob/master/docs/evidence/prod-episodes.json" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>prod-episodes.json</a> · <a href="https://github.com/Abhishek222983101/banker/blob/master/docs/evidence/prod-lucky-win.json" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>prod-lucky-win.json</a>.
            </div>
          </div>

          <div className="split-2" style={{ marginBottom: 22 }}>
            <div className="frame">
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
                <span className="label">EPISODE 007 · SETTLED RECEIPT</span>
                <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />recorded {new Date(proofs.at).toISOString().slice(0, 16).replace("T", " ")} UTC</span>
              </div>
              <div className="value-lg">{usd(Number(r.payoutAmount))} <span className="mono" style={{ fontSize: 13, color: "var(--ink-muted)", fontWeight: 400 }}>test USDC</span></div>
              <p className="muted" style={{ fontSize: 14, margin: "8px 0 14px" }}>Outcome: offer accepted. Payout on ER, then base receipt with 0.05 devnet SOL champion bonus.</p>
              <div className="receipt">
                <div><span>Contestant</span><span>{short(proofs.contestant, 8)}</span></div>
                <div><span>Payout kind</span><span>accepted offer</span></div>
                <div><span>Champion bonus</span><span>{r.bonusPaid ? "0.05 devnet SOL · paid" : "not paid"}</span></div>
                <div><span>Audience predictions</span><span>{r.audiencePredictions} sealed · {r.audienceCorrect} correct</span></div>
                <div><span>Settlement source</span><span>program authority finalize (source 4)</span></div>
                <div><span>House total paid out</span><span>{usd(Number(proofs.houseAfter.totalPaidOut))} test USDC</span></div>
              </div>
              <div className="row" style={{ marginTop: 14 }}>
                <a href={proofs.base.find((b) => b.key === "adminFinalize")!.url} target="_blank" rel="noreferrer" className="btn sm">Base receipt tx <ArrowUpRight size={14} /></a>
                <Link href={`/episode/${proofs.episodeId}`} className="btn sm ghost">Read episode state</Link>
              </div>
            </div>
            <div className="frame">
              <div className="label" style={{ marginBottom: 12 }}>OWNABLE EVIDENCE · COPY & VERIFY</div>
              <div className="receipt">
                <div><span>Program</span><span>{proofs.programId}</span></div>
                <div><span>Test USDC mint</span><span>{proofs.mint}</span></div>
                <div><span>House PDA</span><span>{proofs.house}</span></div>
                <div><span>HouseVault eATA</span><span>{proofs.houseVaultEata}</span></div>
                <div><span>Episode PDA</span><span>derived from seed &quot;episode&quot; + u64(7)</span></div>
                <div><span>Source evidence</span><span>docs/evidence/e2e-core.json</span></div>
              </div>
              <div className="row" style={{ marginTop: 14, gap: 8 }}>
                <a href={`https://explorer.solana.com/address/${proofs.programId}?cluster=devnet`} target="_blank" rel="noreferrer" className="btn sm">Program ↗</a>
                <a href={`https://explorer.solana.com/address/${proofs.house}?cluster=devnet`} target="_blank" rel="noreferrer" className="btn sm">House ↗</a>
                <a href="https://github.com/Abhishek222983101/banker" target="_blank" rel="noreferrer" className="btn sm ghost">Source ↗</a>
              </div>
            </div>
          </div>

          <div className="frame" style={{ marginBottom: 22 }}>
            <div className="label" style={{ marginBottom: 12 }}>BASE TRANSACTIONS · 7 RECORDED · SOLANA EXPLORER LINKS</div>
            <div style={{ overflowX: "auto" }}>
              <table className="proof-table">
                <thead><tr><th>Step</th><th>Signature</th><th>What it proves</th></tr></thead>
                <tbody>
                  {proofs.base.map((b) => (
                    <tr key={b.key}>
                      <td style={{ fontWeight: 500 }}>{BASE_LABELS[b.key] || b.key}</td>
                      <td><code>{short(b.sig, 12)}</code></td>
                      <td><a href={b.url} target="_blank" rel="noreferrer">Solana Explorer ↗</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted-small" style={{ margin: "10px 0 0" }}>All seven transactions confirmed on Solana devnet for episode 007. Base transactions lock liability, delegate accounts and write the final receipt / SOL bonus.</p>
          </div>

          <div className="frame" style={{ marginBottom: 22 }}>
            <div className="label" style={{ marginBottom: 12 }}>ER TRANSACTIONS · 16 RECORDED · TEE ROLLUP SIGNATURES</div>
            <div style={{ overflowX: "auto" }}>
              <table className="proof-table">
                <thead><tr><th>Step</th><th>ER signature · confirmed via TEE RPC</th><th>Chain</th></tr></thead>
                <tbody>
                  {proofs.er.map((e) => (
                    <tr key={e.key}>
                      <td style={{ fontWeight: 500 }}>{erLabel(e.key)}</td>
                      <td><code>{short(e.sig, 16)}</code></td>
                      <td><span className="chip">MagicBlock TEE · ER</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted-small" style={{ margin: "10px 0 0" }}>ER signatures are not base-layer transactions. They were submitted to <code>devnet-tee.magicblock.app</code> with a signed TEE auth token and confirmed by signature status. Re-verify with the recorded evidence script or any MagicBlock ER client; base commitment is the separate base receipt above.</p>
          </div>

          <section className="frame" id="magic-action" style={{ marginBottom: 22 }}>
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 10, gap: 10, flexWrap: "wrap" }}>
              <span className="label">MAGIC ACTIONS · EPISODE 021 · COMMIT_AND_UNDELEGATE</span>
              <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />source 1 · base receipt · 3 undelegations</span>
            </div>
            <h2 className="h-md">Finalize settles itself on base.</h2>
            <p className="muted" style={{ fontSize: 14.5 }}>On finalize the ER pays test USDC once and flips both private books public. In the same ER transaction, the program schedules the SDK <code>commit_and_undelegate</code> builder for Episode, CaseBook and PredictionBox with a post-undelegate <code>record_episode</code> Magic Action bound to the program action-authority PDA and escrow. The committor base transaction processes all three undelegations, then invokes <code>RecordEpisode</code>: receipt source 1, 0.05 SOL champion bonus, and all three accounts owned by the program on base again. No admin fallback was needed.</p>
            <div className="mini-board" style={{ margin: "14px 0" }}>
              <div className="mini-row"><span>ER FINALIZE</span><b>payout once · books public · schedule action</b></div>
              <div className="mini-row"><span>COMMITTOR BASE TX</span><span>{short("B6K1ngJywry2BVxRBLx7osFy2ywxAYMsoXDeR6qeKKDFi68DW39NSmbh4Zy1hUihQucpp29fdvfJYherArnMohu", 12)}</span></div>
              <div className="mini-row"><span>BASE EFFECT</span><b>ProcessUndelegation ×3 → RecordEpisode</b></div>
              <div className="mini-row"><span>RECEIPT</span><b>outcome 1 · $31.53 test USDC · source 1 · +0.05 SOL</b></div>
              <div className="mini-row"><span>BASE ACCOUNTS</span><b>Episode · CaseBook · PredictionBox owned by program</b></div>
            </div>
            <p className="muted-small" style={{ margin: "0 0 12px" }}>Production Vercel episode 022 repeated the same path end-to-end: finalize returned in 2.839s, base action tx <code>5mMnrr48…</code> ran three undelegations + <code>RecordEpisode</code>, receipt source 1 + bonus, accounts owned by program, no admin fallback. <a href="https://github.com/Abhishek222983101/banker/blob/master/docs/evidence/prod-episode-22-magic-action.json" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>prod-episode-22 JSON ↗</a></p>
            <div className="row" style={{ gap: 8 }}>
              <a className="btn sm" href="https://explorer.solana.com/tx/B6K1ngJywry2BVxRBLx7osFy2ywxAYMsoXDeR6qeKKDFi68DW39NSmbh4Zy1hUihQucpp29fdvfJYherArnMohu?cluster=devnet" target="_blank" rel="noreferrer">Base action tx ↗</a>
              <a className="btn sm ghost" href="https://github.com/Abhishek222983101/banker/blob/master/docs/evidence/magic-action-episode-21.json" target="_blank" rel="noreferrer">Evidence JSON ↗</a>
              <Link href="/episode/21" className="btn sm ghost">Episode 21 result</Link>
            </div>
          </section>

          <div className="split-2" style={{ marginBottom: 22 }}>
            <section className="frame" id="privacy">
              <span id="per" />
              <div className="label" style={{ marginBottom: 8 }}>01 · PRIVACY · PER</div>
              <h2 className="h-md">The case book is unreadable while live.</h2>
              <p className="muted" style={{ fontSize: 14.5 }}>CaseBook and PredictionBox are delegated to the Private ER with no-member ephemeral permissions. An outsider read returns null while live; the program still computes inside the TEE. At finalize, <code>UpdateEphemeralPermissionCpi</code> flips both accounts public and the callback mirrors the record on base.</p>
              <ul className="job-list">
                <li><BadgeCheck size={16} />No-member PER accounts on TEE</li>
                <li><BadgeCheck size={16} />Outsider read returns null while live (tested in E2E)</li>
                <li><BadgeCheck size={16} />Public reveal after close, so cases and predictions are checkable</li>
                <li><CircleAlert size={16} />Trust model: MagicBlock TEE operator, not ZK privacy</li>
              </ul>
              <div className="mini-board" style={{ margin: "14px 0" }}>
                <div className="mini-row"><span>EPISODE {proofs.finalRun.episodeId} · FINAL BINARY · LIVE</span><b>outsider read</b></div>
                <div className="mini-row"><span>CaseBook (no-member PER)</span><b>{proofs.finalRun.whileLive.caseBookRead === null ? "null" : "readable"}</b></div>
                <div className="mini-row"><span>PredictionBox (no-member PER)</span><b>{proofs.finalRun.whileLive.predictionBoxRead === null ? "null" : "readable"}</b></div>
                <div className="mini-row"><span>Episode (public aggregate)</span><b>{proofs.finalRun.whileLive.episodeRead && "readable" in proofs.finalRun.whileLive.episodeRead ? "readable" : "null"}</b></div>
                <div className="mini-row"><span>After finalize · both books</span><b>{proofs.finalRun.afterFinalize.caseBookRead && "readable" in proofs.finalRun.afterFinalize.caseBookRead && proofs.finalRun.afterFinalize.predictionBoxRead && "readable" in proofs.finalRun.afterFinalize.predictionBoxRead ? "public" : "hidden"}</b></div>
              </div>
              <div className="row" style={{ gap: 8, marginBottom: 12 }}>
                <a className="btn sm" href={`https://github.com/Abhishek222983101/banker/blob/master/${proofs.finalRun.evidencePath}`} target="_blank" rel="noreferrer">Raw privacy JSON ↗</a>
                <a className="btn sm ghost" href={proofs.finalRun.adminFinalizeUrl} target="_blank" rel="noreferrer">Episode {proofs.finalRun.episodeId} base receipt ↗</a>
              </div>
              <p className="muted-small" style={{ margin: 0 }}>Honest limit: the operator server holds the admin key that drives setup/finalize. Privacy depends on hardware attestation of the TEE validator and on no-member PER enforcement; it is not trustless cryptography.</p>
            </section>
            <section className="frame" id="espl">
              <div className="label" style={{ marginBottom: 8 }}>02 · SETTLEMENT · eSPL</div>
              <h2 className="h-md">One test-USDC payout on the rollup.</h2>
              <p className="muted" style={{ fontSize: 14.5 }}>The HouseVault is the House PDA&apos;s canonical token account, delegated as an eSPL ephemeral ATA to the TEE. <code>finalize</code> pays the contestant&apos;s ephemeral ATA once and sets <code>payout_paid</code>; liability is locked before the deal so the show cannot overspend.</p>
              <ul className="job-list">
                <li><BadgeCheck size={16} />HouseVault balance checked against liability at activate</li>
                <li><BadgeCheck size={16} />Payout sent once from HouseVault to contestant eATA</li>
                <li><BadgeCheck size={16} />No second payout: <code>payout_paid</code> guard + receipt outcome</li>
                <li><CircleAlert size={16} />Test USDC only. No cash value, no real custody.</li>
              </ul>
              <p className="muted-small" style={{ margin: 0 }}>Honest limit: ER token accounts are owner-private to clients, so the contestant&apos;s token balance is not readable by the admin after finalize; payout is proven by the ER transaction, the episode&apos;s <code>payout_paid</code> flag and the base receipt. eSPL beta program on devnet only.</p>
            </section>
          </div>

          <div className="split-2" style={{ marginBottom: 22 }}>
            <section className="frame" id="oracle">
              <div className="label" style={{ marginBottom: 8 }}>03 · PRICING ORACLE</div>
              <h2 className="h-md">The Banker prices from a pinned live feed.</h2>
              <p className="muted" style={{ fontSize: 14.5 }}>The program validates the Oracle account owner, the pinned SOL/USD feed key, freshness by max age, price sanity bounds and canonical exponent before reading. It computes capped values for hidden cases, then applies the public factor curve. Stale data pauses the offer; it does not settle a guessed price.</p>
              <div className="mini-board">
                <div className="mini-row"><span>Pinned feed</span><b>SOL/USD · Pyth Lazer</b></div>
                <div className="mini-row"><span>Feed account</span><span>ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu</span></div>
                <div className="mini-row"><span>Factor curve</span><b>96 → 90 → 82 → 72 → 60% (as cases open)</b></div>
                <div className="mini-row"><span>Fail mode</span><b>pause / void</b></div>
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <span className="chip">read on TEE</span><span className="chip">max age enforced</span><span className="chip">caps enforced</span>
              </div>
            </section>
            <section className="frame" id="vrf-er">
              <div className="label" style={{ marginBottom: 8 }}>04 · VRF &amp; EPHEMERAL ROLLUP</div>
              <h2 className="h-md">The deal is shuffled by MagicBlock VRF.</h2>
              <p className="muted" style={{ fontSize: 14.5 }}>The ER request goes to MagicBlock&apos;s VRF program on the ER queue. The callback writes the shuffled mapping into the private CaseBook; no producer selects the jackpot case. Loop transactions run on the Private ER with no base fee per tap, with a permissionless <code>client_tick</code> fallback if a contestant stalls past the 20 second decision window.</p>
              <ul className="job-list">
                <li><BadgeCheck size={16} />VRF request + callback recorded as ER signatures</li>
                <li><BadgeCheck size={16} />Deal nonce stored in Episode and receipt</li>
                <li><BadgeCheck size={16} />Timeout auto-opens the lowest openable case</li>
              </ul>
            </section>
          </div>

          <section className="frame" id="scope" style={{ background: "var(--surface-2)" }}>
            <div className="label" style={{ marginBottom: 8, color: "var(--signal)" }}>05 · PILOT SCOPE &amp; TRUST</div>
            <h2 className="h-md">What is live in this build.</h2>
            <div className="split-2">
              <div>
                <h3 style={{ fontSize: 16, marginBottom: 8 }}>Verified end to end</h3>
                <ul className="job-list">
                  <li><BadgeCheck size={16} />Private ER + TEE delegated accounts</li>
                  <li><BadgeCheck size={16} />No-member Ephemeral Permissions + public flip</li>
                  <li><BadgeCheck size={16} />MagicBlock VRF deal + nonce receipt</li>
                  <li><BadgeCheck size={16} />Pricing Oracle (Pyth Lazer SOL/USD) + deterministic offer</li>
                  <li><BadgeCheck size={16} />eSPL test-USDC vault + single payout</li>
                  <li><BadgeCheck size={16} />Magic Actions commit_and_undelegate + post-undelegate receipt action</li>
                  <li><BadgeCheck size={16} />Magic Router live route discovery</li>
                  <li><BadgeCheck size={16} />Payments API live balance + delegation checks</li>
                  <li><BadgeCheck size={16} />Base receipt + devnet SOL champion bonus</li>
                  <li><BadgeCheck size={16} />Sealed audience TAKE/OPEN predictions + timeout fallback</li>
                </ul>
              </div>
              <div>
                <h3 style={{ fontSize: 16, marginBottom: 8 }}>Pilot trust notes</h3>
                <ul className="job-list">
                  <li><ShieldCheck size={16} />TEE privacy is hardware operator trust + PER enforcement, not ZK.</li>
                  <li><ShieldCheck size={16} />The base receipt is written automatically by the post-undelegate Magic Action (<code>source 1</code>, episode 021) with the three undelegations + 0.05 SOL bonus in one base transaction. <code>admin_finalize_episode</code> (<code>source 4</code>) remains fallback for older episodes/recoveries; ER payout and permission flip are separate ER signatures.</li>
                  <li><ShieldCheck size={16} />Devnet only; free entry; test USDC + devnet SOL bonus have no cash value; no paid chance.</li>
                  <li><ShieldCheck size={16} />Embedded burner + faucet is demo UX; no extension or real funds required.</li>
                  <li><ShieldCheck size={16} />Operator admin cannot edit hidden cases, change the offer formula, make the move or pay arbitrary amounts.</li>
                </ul>
              </div>
            </div>
            <p className="muted-small" style={{ margin: "16px 0 0" }}>Run <code>node --import tsx scripts/verify/verify-proofs.ts</code> for the public 74-check verification. Full detail in <code>PROOFS.md</code> and <code>LIMITS.md</code>.</p>
          </section>

          <p className="mono muted-small" style={{ marginTop: 20 }}>Evidence snapshot: docs/evidence/e2e-core.json · Program HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX · Devnet only · test USDC has no cash value.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
