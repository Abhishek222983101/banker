import Link from "next/link";
import {
  ArrowUpRight, BadgeCheck, Eye, Layers, LockKeyhole, Radio, Scale,
  ShieldCheck, Sparkles, Terminal, Trophy, Vault,
} from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { CopyableCommand } from "@/components/CopyableCommand";
import { LiveStack } from "@/components/LiveStack";
import proofs from "@/data/proofs.json";

export const metadata = { title: "Judge guide" };

const GITHUB = "https://github.com/Abhishek222983101/banker";
const VIDEO = "/demo/banker-demo.mp4";
const PROGRAM = proofs.programId;

const STATS = [
  { label: "PROGRAM", value: "Live on devnet", sub: `slot 535770992 · ${PROGRAM.slice(0, 8)}…${PROGRAM.slice(-5)}` },
  { label: "MAGIC ACTION", value: "Episode 021", sub: "commit + undelegate · source 1 · +0.05 SOL" },
  { label: "PRIVACY PROBE", value: "Episode 011", sub: "CaseBook null · PredictionBox null live" },
  { label: "PRODUCTION RUNS", value: "Episodes 013 · 015 · 016", sub: "TAKE path + lucky-case win path" },
];

const CRITERIA = [
  {
    icon: Sparkles, title: "Creativity & originality", kicker: "A format, not a clone",
    body: "A live hidden-case game show where the Banker is a live market and the audience plays along free. Original BANKER branding, format and broadcast rhythm — not another price-direction or pack-rip loop.",
    proof: "See the show", href: "/#show",
  },
  {
    icon: Layers, title: "Technical depth", kicker: "Load-bearing integrations",
    body: "Seven MagicBlock primitives do real work in one flow: Private ER/TEE, no-member PER, VRF, Pricing Oracle, eSPL payout, Ephemeral Rollup and Magic Actions commit + undelegate. Magic Router + Payments API add live checks; timeout fallback, negative tests and recovery are verified too.",
    proof: "Stack in this build", href: "#matrix",
  },
  {
    icon: Eye, title: "Showcase & showmanship", kicker: "Look, then check",
    body: "A daylight studio shell and one deep baize-and-brass stage. A captioned demo shows the real production product: the Banker offer, six cases, audience phone view, TAKE and settlement.",
    proof: "Watch the demo", href: VIDEO,
  },
  {
    icon: Trophy, title: "Product & business angle", kicker: "Repeatable live show",
    body: "One active episode at a time, locked sponsor liability, deterministic rules, public receipts and a free audience league surface. Sponsor-funded devnet prizes only — no paid chance and no real-value claim.",
    proof: "Read the business angle", href: "/#sponsors",
  },
  {
    icon: BadgeCheck, title: "Actually works", kicker: "Fresh production E2E",
    body: "No wallet extension. Embedded devnet burner + faucet, private TEE accounts, VRF deal, live offer, OPEN/TAKE, timeout tick, payout, Magic Action base receipt and 0.05 SOL bonus. Verified on production in episodes 013, 015 and 016 and with Magic Actions in episode 021; desktop and mobile checked.",
    proof: "Open episode 16", href: "/episode/16",
  },
  {
    icon: Scale, title: "Trust & clarity", kicker: "Claims match the chain",
    body: "Base transactions open on Solana Explorer; ER signatures are clearly labelled as rollup signatures. Privacy is proven with an outsider read. Devnet only, free entry, sponsor-funded test value, no cash value.",
    proof: "Proof wall", href: "/proofs",
  },
];

const STACK = [
  { product: "Ephemeral Rollup", job: "Live show loop: offers, choices, reveals, predictions, payout", proof: "ER signatures in episode 007 + prod 013/015", href: "/proofs#vrf-er" },
  { product: "Private ER / TEE", job: "Executes sealed CaseBook + PredictionBox logic inside the TEE", proof: "outsider reads null/null while live → readable after finalize", href: "/proofs#privacy" },
  { product: "Ephemeral Permissions (PER)", job: "No-member private CaseBook + PredictionBox; public flip at finalize", proof: "episode 011 probe: docs/evidence/web-flow-and-privacy.json", href: "/proofs#privacy" },
  { product: "MagicBlock VRF", job: "ER request + callback shuffle the six cases; nonce recorded", proof: "deal callback + nonce in episode 007 receipt", href: "/proofs#vrf-er" },
  { product: "Pricing Oracle", job: "Pinned Pyth Lazer SOL/USD feed; owner/freshness/bounds checks; deterministic offer", proof: "formula on /rules; offer vectors in Rust tests", href: "/rules#formula" },
  { product: "eSPL / test USDC", job: "Program-controlled HouseVault payout once on the ER; payout_paid guard", proof: "receipts on base + ER finalize sigs; test USDC no cash value", href: "/proofs#espl" },
  { product: "Magic Actions", job: "finalize schedules commit_and_undelegate + post-undelegate record_episode; base tx undelegates 3 accounts and writes receipt + bonus", proof: "episode 021 + prod 022 action tx · source-1 receipt · 3 undelegations", href: "/proofs#magic-action" },
  { product: "Magic Router", job: "Live JSON-RPC route discovery + delegation status probe for show accounts", proof: "live stack panel below + /api/router", href: "#live-stack" },
  { product: "Payments API", job: "Live balance + delegation checks for HouseVault across base / Private ER (devnet-private)", proof: "live stack panel below + /api/payments", href: "#live-stack" },
];

const ARTIFACTS = [
  ["Proof wall (human-readable)", "/proofs"],
  ["Canonical episode 007 base transactions", `${GITHUB}/blob/master/apps/web/src/data/proofs.json`],
  ["Canonical ER signatures + receipt", `${GITHUB}/blob/master/docs/evidence/e2e-core.json`],
  ["Outsider privacy probe (final binary, ep 011)", `${GITHUB}/blob/master/docs/evidence/web-flow-and-privacy.json`],
  ["Production runs 013/015/016 receipts + base sigs", `${GITHUB}/blob/master/docs/evidence/prod-episodes.json`],
  ["Lucky-case win path (production ep 016)", `${GITHUB}/blob/master/docs/evidence/prod-lucky-win.json`],
  ["Local UI re-test episode 017", `${GITHUB}/blob/master/docs/evidence/local-episode-17-ui-e2e.json`],
  ["Magic Actions + commit/undelegate (episode 021)", `${GITHUB}/blob/master/docs/evidence/magic-action-episode-21.json`],
  ["Production Vercel Magic Action repeat (episode 022)", `${GITHUB}/blob/master/docs/evidence/prod-episode-22-magic-action.json`],
  ["Deploy slot + SHA-256 hash evidence", `${GITHUB}/blob/master/docs/evidence/final-deploy.json`],
  ["Rust unit test output (7 passed)", `${GITHUB}/blob/master/docs/evidence/unit-tests.txt`],
  ["Demo video (real production run)", VIDEO],
  ["Judge guide + reviewer prompt", `${GITHUB}/blob/master/JUDGE-GUIDE.md`],
];

export default function JudgesPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="page">
        <div className="wrap">
          <div className="page-head">
            <div>
              <div className="section-kicker">JUDGES &amp; SKEPTICS · VERIFY, DON&apos;T TRUST</div>
              <h1>Inspect the show.</h1>
              <p className="lead">Every claim on this site maps to a real devnet transaction, a reproducible script or an evidence JSON. No admin key is needed to verify us. Here is the whole case in one room.</p>
            </div>
            <div className="row">
              <Link href="/proofs" className="btn">Proof wall</Link>
              <a href={VIDEO} target="_blank" rel="noreferrer" className="btn primary">Watch the demo <ArrowUpRight size={15} /></a>
            </div>
          </div>

          <div className="judge-stats">
            {STATS.map((s) => (
              <div className="judge-stat" key={s.label}>
                <span className="label">{s.label}</span>
                <strong>{s.value}</strong>
                <span className="mono muted-small">{s.sub}</span>
              </div>
            ))}
          </div>

          <LiveStack />

          <div className="split" style={{ marginBottom: 22 }}>
            <section className="frame" id="verify">
              <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
                <div>
                  <div className="label" style={{ color: "var(--signal)" }}>ONE-COMMAND VERIFICATION</div>
                  <h2 className="h-md" style={{ fontSize: 30, margin: "6px 0 4px" }}>Check the bytes, not our screenshots.</h2>
                </div>
                <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />public · no keys</span>
              </div>
              <p className="muted" style={{ fontSize: 14.5 }}>
                The verifier reads only public devnet RPC state and this repo: it hashes onchain program bytes against the recorded build, re-checks base transaction confirmations and receipts, validates the privacy JSON, offer math vectors and unit tests, and pings production. No admin key, no wallet extension, no write transaction.
              </p>
              <CopyableCommand label="verify proofs · devnet + production" command="node --import tsx scripts/verify/verify-proofs.ts" />
              <div className="cmd-grid">
                <CopyableCommand label="rust unit tests" command="cd programs/banker && cargo test" />
                <CopyableCommand label="web gate" command="pnpm --dir apps/web exec tsc --noEmit && pnpm --dir apps/web build" />
              </div>
              <p className="muted-small" style={{ margin: "12px 0 0" }}>
                Expected: all required checks pass (last run: <b>74/74</b>), 7 Rust tests pass, build green. The repo also includes <code>scripts/e2e/core.ts</code> and <code>scripts/e2e/web-evidence.ts</code> for full devnet replays; keys stay local and are never committed.
              </p>
              <div className="row" style={{ marginTop: 14, gap: 8 }}>
                <a href={`${GITHUB}/blob/master/JUDGE-GUIDE.md`} target="_blank" rel="noreferrer" className="btn sm">Judge guide doc ↗</a>
                <a href={`${GITHUB}/blob/master/JUDGE-PROMPT.md`} target="_blank" rel="noreferrer" className="btn sm ghost">Reviewer prompt ↗</a>
              </div>
            </section>

            <aside className="frame tint" id="not-bluffing">
              <div className="label" style={{ color: "var(--signal)", marginBottom: 8 }}>WHAT WE STAND BEHIND</div>
              <h2 className="h-md" style={{ fontSize: 30 }}>Claims match the chain.</h2>
              <ul className="job-list">
                <li><ShieldCheck size={16} />Nine MagicBlock products are live and evidenced in this build — seven core show primitives including Magic Actions commit + undelegate, plus Magic Router discovery and Payments API balance/delegation checks; every row has a transaction or reproducible check.</li>
                <li><ShieldCheck size={16} />No-member PER privacy is proven with a fresh outsider keypair: CaseBook and PredictionBox read <code>null</code> while live, public after finalize.</li>
                <li><ShieldCheck size={16} />The Banker offer is a deterministic formula over the hidden book and a pinned Pyth Lazer SOL/USD feed — no host override.</li>
                <li><ShieldCheck size={16} />Settlement is one ER payout + permission flip, then <code>finalize</code> schedules commit_and_undelegate with a post-undelegate Magic Action that writes the public base receipt (<code>source 1</code>, episode 021) + 0.05 SOL bonus and restores all 3 accounts to the program on base. <code>admin_finalize_episode</code> (<code>source 4</code>) is fallback.</li>
                <li><ShieldCheck size={16} />Devnet only, free entry, sponsor-funded test USDC + devnet SOL bonus, <b>no cash value</b>, no paid chance.</li>
              </ul>
              <p className="muted-small" style={{ margin: "12px 0 0" }}>TEE privacy is hardware operator trust, not ZK. ER signatures are rollup signatures confirmed via TEE RPC, not base transactions. Base txs open in Solana Explorer.</p>
            </aside>
          </div>

          <section style={{ marginBottom: 26 }} id="criteria">
            <div className="section-kicker">HOW THIS MAPS TO THE JUDGING CRITERIA</div>
            <div className="judge-criteria">
              {CRITERIA.map((c) => (
                <div className="frame judge-criterion" key={c.title}>
                  <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <c.icon size={19} style={{ color: "var(--signal)" }} />
                    <span className="label">{c.kicker}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                  {c.href.startsWith("#") || c.href.startsWith("/") ? (
                    <Link href={c.href} className="judge-link">{c.proof} <ArrowUpRight size={13} /></Link>
                  ) : (
                    <a href={c.href} target="_blank" rel="noreferrer" className="judge-link">{c.proof} <ArrowUpRight size={13} /></a>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="frame" id="matrix" style={{ marginBottom: 26 }}>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6, gap: 12, flexWrap: "wrap" }}>
              <div>
                <div className="section-kicker" style={{ marginBottom: 6 }}>MAGICBLOCK STACK · LIVE IN THIS BUILD</div>
                <h2 className="h-md" style={{ fontSize: 32, marginBottom: 4 }}>Built on the stack where it matters.</h2>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />verified in episode</span>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 14.5, maxWidth: "78ch" }}>
              Each integration does a job you can see in the show. If a product is not doing real work in the episode, it is not on this list.
            </p>
            <div style={{ overflowX: "auto", marginTop: 10 }}>
              <table className="proof-table judge-table">
                <thead><tr><th>MagicBlock product</th><th>Job in BANKER</th><th>Status</th><th>Evidence</th></tr></thead>
                <tbody>
                  {STACK.map((r) => (
                    <tr key={r.product}>
                      <td><b>{r.product}</b></td>
                      <td>{r.job}</td>
                      <td><span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />verified</span></td>
                      <td>{r.href ? <Link href={r.href} style={{ color: "var(--signal)", textDecoration: "underline" }}>{r.proof}</Link> : r.proof}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="banner" style={{ marginTop: 16, marginBottom: 0 }}>
              <BadgeCheck size={18} style={{ flex: "0 0 auto", marginTop: 2 }} />
              <div><b>Proof first.</b> Every row opens on the proof wall or in the repo evidence JSON. Run the public verifier above to re-check the program hash, receipts, privacy probe, offer vectors and production health yourself.</div>
            </div>
          </section>

          <div className="split-2" style={{ marginBottom: 26 }}>
            <section className="frame" id="artifacts">
              <div className="label" style={{ marginBottom: 8 }}>ARTIFACTS TO OPEN YOURSELF</div>
              <h2 className="h-md" style={{ fontSize: 30 }}>Don&apos;t take our word for it.</h2>
              <div className="judge-artifacts">
                {ARTIFACTS.map(([label, href]) => (
                  href.startsWith("/") ? (
                    <Link key={label} href={href}><span>{label}</span><ArrowUpRight size={13} /></Link>
                  ) : (
                    <a key={label} href={href} target="_blank" rel="noreferrer"><span>{label}</span><ArrowUpRight size={13} /></a>
                  )
                ))}
              </div>
            </section>
            <section className="frame" id="break">
              <div className="label" style={{ marginBottom: 8 }}>TRY TO BREAK IT</div>
              <h2 className="h-md" style={{ fontSize: 30 }}>The failure cases we tested.</h2>
              <ul className="job-list">
                <li><LockKeyhole size={16} />Outsider read of private books while live → <b>null</b>; after finalize → readable. Episode 011, fresh keypair + TEE token.</li>
                <li><Radio size={16} />Duplicate audience prediction in same round → rejected <code>Custom 6034</code>; UI disables the round and explains.</li>
                <li><Terminal size={16} />Contestant stalls past 20s → permissionless <code>client_tick</code> auto-opens lowest openable case; tested local ep 009 and prod ep 013.</li>
                <li><Vault size={16} />Stuck episode before valid settlement → ER <code>abort_show</code> + base <code>admin_cancel_episode</code> released lock; exercised on episode 010.</li>
                <li><ShieldCheck size={16} />Both terminal paths verified: TAKE offer (ep 007/011/013/015/021) and lucky-case win after five opens (prod ep 016).</li>
                <li><ShieldCheck size={16} />Magic Action settlement verified live: episode 021 base tx ran <code>ProcessUndelegation</code> ×3 + <code>RecordEpisode</code>, receipt source 1 + bonus, accounts owned by program on base.</li>
                <li><ShieldCheck size={16} />Operator admin cannot change case contents, offer formula, contestant move, or mint arbitrary payout.</li>
              </ul>
              <p className="muted-small" style={{ margin: "10px 0 0" }}>Pilot boundaries are clear: devnet test value only, TEE operator trust, Magic Action base receipt (<code>source=1</code>, ep 021) with <code>source=4</code> fallback. Read the full scope in <Link href="/rules#limits" style={{ textDecoration: "underline" }}>Rules</Link> and <code>LIMITS.md</code>.</p>
            </section>
          </div>

          <div className="cta-band">
            <div>
              <h2 className="h-md" style={{ marginBottom: 8 }}>Take a seat, or audit the seat.</h2>
              <p className="lead">Play a real devnet episode with no wallet extension, or run the one-command verifier and inspect every transaction for yourself.</p>
            </div>
            <div className="row">
              <Link href="/play" className="btn primary big">Play a case</Link>
              <a href={VIDEO} target="_blank" rel="noreferrer" className="btn big">Watch the demo</a>
            </div>
          </div>

          <p className="mono muted-small" style={{ marginTop: 18 }}>
            Program {PROGRAM} · Devnet pilot · free entry · sponsor-funded test prizes with no cash value · no paid chance · not affiliated with any TV format.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
