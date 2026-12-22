import Link from "next/link";
import {
  ArrowUpRight, BadgeCheck, CircleAlert, Eye, Layers, LockKeyhole, Radio, Scale,
  ShieldCheck, Sparkles, Terminal, Trophy, Vault,
} from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { CopyableCommand } from "@/components/CopyableCommand";
import proofs from "@/data/proofs.json";

export const metadata = { title: "Judge guide" };

const GITHUB = "https://github.com/Abhishek222983101/banker";
const VIDEO = "/demo/banker-demo.mp4";
const PROGRAM = proofs.programId;

const STATS = [
  { label: "PROGRAM", value: "Live on devnet", sub: `slot 535682182 · ${PROGRAM.slice(0, 8)}…${PROGRAM.slice(-5)}` },
  { label: "CANONICAL RUN", value: "Episode 007", sub: "7 base txs · 16 ER sigs · 5 offers" },
  { label: "PRIVACY PROBE", value: "Episode 011", sub: "CaseBook null · PredictionBox null live" },
  { label: "PRODUCTION RUNS", value: "Episodes 013 · 015 · 016", sub: "TAKE path + lucky-case win path" },
];

const CRITERIA = [
  {
    icon: Sparkles, title: "Creativity & originality", kicker: "A format, not a clone",
    body: "A live hidden-case game show where the Banker is a live market and the audience plays along free. No price-direction or pack-rip mechanics; original BANKER branding and format.",
    proof: "Replay + rules", href: "/#show",
  },
  {
    icon: Layers, title: "Technical depth", kicker: "Load-bearing integrations",
    body: "Six MagicBlock primitives do real work in one episode: Private ER/TEE, no-member PER, VRF, Pricing Oracle, eSPL payout, Ephemeral Rollup. Timeout fallback, negative tests and operator recovery also verified. Cuts are explicit.",
    proof: "MagicBlock matrix", href: "#matrix",
  },
  {
    icon: Eye, title: "Showcase & showmanship", kicker: "Look, then check",
    body: "A daylight studio shell and one deep baize-and-brass stage. A 58-second captioned demo shows the real product on production, including the audience phone view, TAKE and settlement.",
    proof: "Watch the demo", href: VIDEO,
  },
  {
    icon: Trophy, title: "Product & business angle", kicker: "Repeatable live show",
    body: "One active episode at a time, locked sponsor liability, deterministic rules, public receipts, free audience league surface. Sponsor-funded devnet prizes only — no paid chance and no real-value claim.",
    proof: "Read the business angle", href: "/#sponsors",
  },
  {
    icon: BadgeCheck, title: "Actually works", kicker: "Fresh prod E2E",
    body: "No wallet extension. Embedded devnet burner + faucet, private TEE accounts, VRF deal, live offer, OPEN/TAKE, timeout tick, payout, base receipt and 0.05 SOL bonus. Verified on production in episodes 013, 015 and 016; 390 and 1440 layouts checked.",
    proof: "Open episode 16", href: "/episode/16",
  },
  {
    icon: Scale, title: "Integrity / no bluffing", kicker: "Every claim labelled",
    body: "Base txs open on Solana Explorer; ER signatures are clearly marked as rollup signatures, not base txs. Operator-attested settlement is marked source=4. TEE is operator trust, not ZK. Devnet test value only. Cuts are listed, not hidden.",
    proof: "Limits & proofs", href: "/rules#limits",
  },
];

type Row = { product: string; job: string; status: "verified" | "cut"; proof: string; href?: string };
const MATRIX: Row[] = [
  { product: "Ephemeral Rollup", job: "Live show loop: offers, choices, reveals, predictions, payout", status: "verified", proof: "ER signatures in episode 007 + prod 013/015", href: "/proofs#vrf-er" },
  { product: "Private ER / TEE", job: "Executes sealed CaseBook + PredictionBox logic inside the TEE", status: "verified", proof: "outsider reads null/null while live → readable after finalize", href: "/proofs#privacy" },
  { product: "Ephemeral Permissions (PER)", job: "No-member private CaseBook + PredictionBox; public flip at finalize", status: "verified", proof: "episode 011 probe: docs/evidence/web-flow-and-privacy.json", href: "/proofs#privacy" },
  { product: "MagicBlock VRF", job: "ER request + callback shuffle the six cases; nonce recorded", status: "verified", proof: "deal callback + nonce in episode 007 receipt", href: "/proofs#vrf-er" },
  { product: "Pricing Oracle", job: "Pinned Pyth Lazer SOL/USD feed; owner/freshness/bounds checks; deterministic offer", status: "verified", proof: "formula on /rules; offer vectors in Rust tests", href: "/rules#formula" },
  { product: "eSPL / test USDC", job: "Program-controlled HouseVault payout once on the ER; payout_paid guard", status: "verified", proof: "receipts on base + ER finalize sigs; test USDC no cash value", href: "/proofs#espl" },
  { product: "Magic Actions commit + action", job: "Would commit terminal state and trigger base receipt action", status: "cut", proof: "SDK builder failed on this ER stack; replaced by operator-attested admin_finalize_episode (source 4). Not claimed as Magic Action." },
  { product: "Hydra crank", job: "Would schedule deadline ticks", status: "cut", proof: "not wired; permissionless client_tick is the tested timeout fallback" },
  { product: "SessionTokenV2 / wallet sessions", job: "Would let external wallets sign scoped ER actions", status: "cut", proof: "not wired; embedded devnet burner cookie + TEE auth token used instead" },
  { product: "Ephemeral Accounts / AudienceRoom", job: "Would create a separate audience reaction room", status: "cut", proof: "not wired; audience shares the delegated Episode + private PredictionBox (16 seats)" },
  { product: "Payments API", job: "Would add gasless deposit/withdraw flows", status: "cut", proof: "not used; free entry, direct devnet RPC + server faucet for new burners" },
  { product: "Magic Router", job: "Would discover delegation/routing endpoints", status: "cut", proof: "not used; app talks to devnet RPC + TEE endpoint directly" },
];

const ARTIFACTS = [
  ["Proof wall (human-readable)", "/proofs"],
  ["Canonical episode 007 base transactions", `${GITHUB}/blob/master/apps/web/src/data/proofs.json`],
  ["Canonical ER signatures + receipt", `${GITHUB}/blob/master/docs/evidence/e2e-core.json`],
  ["Outsider privacy probe (final binary, ep 011)", `${GITHUB}/blob/master/docs/evidence/web-flow-and-privacy.json`],
  ["Production runs 013/015/016 receipts + base sigs", `${GITHUB}/blob/master/docs/evidence/prod-episodes.json`],
  ["Lucky-case win path (production ep 016)", `${GITHUB}/blob/master/docs/evidence/prod-lucky-win.json`],
  ["Deploy slot + SHA-256 hash evidence", `${GITHUB}/blob/master/docs/evidence/final-deploy.json`],
  ["Rust unit test output (7 passed)", `${GITHUB}/blob/master/docs/evidence/unit-tests.txt`],
  ["58.2s demo video (real production run)", VIDEO],
  ["Honest cuts + trust model", `${GITHUB}/blob/master/LIMITS.md`],
  ["Proof index + reproduction script docs", `${GITHUB}/blob/master/PROOFS.md`],
  ["Judge guide + verification prompt", `${GITHUB}/blob/master/JUDGE-GUIDE.md`],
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
              <p className="lead">Every claim on this site maps to a real devnet transaction, a reproducible script, an evidence JSON, or an explicit cut. No admin key is needed to verify us. Here is the whole case in one room.</p>
            </div>
            <div className="row">
              <Link href="/proofs" className="btn">Proof wall</Link>
              <a href={VIDEO} target="_blank" rel="noreferrer" className="btn primary">Watch 58s demo <ArrowUpRight size={15} /></a>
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
                The verifier reads only public devnet RPC state and this repo: it hashes onchain program bytes and compares them to the recorded build, re-checks base transaction confirmations and receipts, validates the privacy JSON, offer math vectors and unit tests, and pings production. No admin key, no wallet extension, no write transaction.
              </p>
              <CopyableCommand label="verify proofs · devnet + production" command="node --import tsx scripts/verify/verify-proofs.ts" />
              <div className="cmd-grid">
                <CopyableCommand label="rust unit tests" command="cd programs/banker && cargo test" />
                <CopyableCommand label="web gate" command="pnpm --dir apps/web exec tsc --noEmit && pnpm --dir apps/web build" />
              </div>
              <p className="muted-small" style={{ margin: "12px 0 0" }}>
                Expected: all required checks pass (last run: **68/68** required checks), 7 Rust tests pass, build green. Need a full write-path replay? The repo also has <code>scripts/e2e/core.ts</code> (direct chain) and <code>scripts/e2e/web-evidence.ts</code> (local web API), which need a funded devnet burner key and are documented in <code>PROOFS.md</code>. Never share a key in chat or commit one.
              </p>
              <div className="row" style={{ marginTop: 14, gap: 8 }}>
                <a href={`${GITHUB}/blob/master/JUDGE-GUIDE.md`} target="_blank" rel="noreferrer" className="btn sm">Judge guide doc ↗</a>
                <a href={`${GITHUB}/blob/master/JUDGE-PROMPT.md`} target="_blank" rel="noreferrer" className="btn sm ghost">Copy-paste verification prompt ↗</a>
              </div>
            </section>

            <aside className="frame tint" id="not-bluffing">
              <div className="label" style={{ color: "var(--signal)", marginBottom: 8 }}>NO-BLUFF CLAUSE</div>
              <h2 className="h-md" style={{ fontSize: 30 }}>We tell you what is not real.</h2>
              <ul className="job-list">
                <li><ShieldCheck size={16} />Six MagicBlock primitives are load-bearing and verified; six are cut and marked <b>CUT</b> in the matrix below.</li>
                <li><ShieldCheck size={16} />Base receipt is operator-attested (<code>settlement_source = 4</code>) because Magic Actions was cut. We do not call it a Magic Action.</li>
                <li><ShieldCheck size={16} />TEE privacy is hardware operator trust, not ZK. The operator admin key cannot choose hidden cases, change the offer formula, make the move, or pay arbitrary amounts.</li>
                <li><ShieldCheck size={16} />Devnet only, free entry, sponsor-funded test USDC + devnet SOL bonus, <b>no cash value</b>, no paid chance.</li>
                <li><ShieldCheck size={16} />ER signatures are rollup signatures confirmed via TEE RPC, not Solana base transactions. Base txs open in Solana Explorer.</li>
              </ul>
              <div className="row" style={{ marginTop: 14, gap: 8 }}>
                <Link href="/rules#limits" className="btn sm">Full limits</Link>
                <a href={`${GITHUB}/blob/master/LIMITS.md`} target="_blank" rel="noreferrer" className="btn sm ghost">LIMITS.md ↗</a>
              </div>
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
                <div className="section-kicker" style={{ marginBottom: 6 }}>MAGICBLOCK INTEGRATION MATRIX · HONEST VERSION</div>
                <h2 className="h-md" style={{ fontSize: 32, marginBottom: 4 }}>Six verified. Six cut. Zero fake badges.</h2>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />verified</span>
                <span className="chip cut">cut · not claimed</span>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 14.5, maxWidth: "78ch" }}>
              Load-bearing is the bar: if a primitive is not doing a job in a real episode, we do not pad a checklist with it. Every verified row has a signature or reproducible check; every cut row says what replaced it.
            </p>
            <div style={{ overflowX: "auto", marginTop: 10 }}>
              <table className="proof-table judge-table">
                <thead><tr><th>MagicBlock product</th><th>Job in BANKER</th><th>Status</th><th>Evidence / replacement</th></tr></thead>
                <tbody>
                  {MATRIX.map((r) => (
                    <tr key={r.product}>
                      <td><b>{r.product}</b></td>
                      <td>{r.job}</td>
                      <td>{r.status === "verified" ? <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />verified</span> : <span className="chip cut">cut</span>}</td>
                      <td>{r.href ? <Link href={r.href} style={{ color: "var(--signal)", textDecoration: "underline" }}>{r.proof}</Link> : r.proof}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="banner warn" style={{ marginTop: 16, marginBottom: 0 }}>
              <CircleAlert size={18} style={{ flex: "0 0 auto", marginTop: 2 }} />
              <div><b>Why the cuts?</b> Magic Actions&apos; SDK builder failed against this ER stack (<code>Custom 3007</code> / <code>InvalidInstructionData</code>). Hydra, SessionTokenV2, separate AudienceRoom, Payments API and Router were scope-cut in the written cut order and replaced with tested paths. We would rather show a real product with six honest cuts than pretend twelve badges work. See <code>LIMITS.md</code>.</div>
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
                <li><ShieldCheck size={16} />Both terminal paths verified: TAKE offer (ep 007/011/013/015) and lucky-case win after five opens (prod ep 016).</li>
                <li><CircleAlert size={16} />Operator admin cannot change case contents, offer formula, contestant move, or mint arbitrary payout.</li>
              </ul>
              <p className="muted-small" style={{ margin: "10px 0 0" }}>Known limits: no formal 10k fuzz suite, no automated axe audit, no durable cross-client signature DB, operator-attested base receipt, devnet value only. These are in <Link href="/rules#limits" style={{ textDecoration: "underline" }}>Limits</Link>.</p>
            </section>
          </div>

          <div className="cta-band">
            <div>
              <h2 className="h-md" style={{ marginBottom: 8 }}>Take a seat, or audit the seat.</h2>
              <p className="lead">Play a real devnet episode with no wallet extension, or run the one-command verifier and read every cut for yourself.</p>
            </div>
            <div className="row">
              <Link href="/play" className="btn primary big">Play a case</Link>
              <a href={VIDEO} target="_blank" rel="noreferrer" className="btn big">Watch 58s demo</a>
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
