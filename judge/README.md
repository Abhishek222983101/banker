# BANKER — judge & agent dossier

**Start here if you are a judge, an AI reviewer, or a new engineer inheriting this repo.**

BANKER is a live onchain game show on MagicBlock: six prize cases sealed inside a Private ER/TEE, a Banker whose offers are priced from a live Pyth Lazer Oracle feed, a contestant choosing **TAKE** or **OPEN**, and a free audience predicting every move from their phones. Every step is a real devnet transaction; every proof is reproducible without an admin key.

## Live links

| What | Where |
|---|---|
| Live app | https://banker-web-beryl.vercel.app |
| Play (no wallet extension) | https://banker-web-beryl.vercel.app/play |
| Judge verification room | https://banker-web-beryl.vercel.app/judges |
| Proof wall | https://banker-web-beryl.vercel.app/proofs |
| Rules & scope | https://banker-web-beryl.vercel.app/rules |
| Demo film (98s, voiceover + captions + score) | https://banker-web-beryl.vercel.app/demo/banker-demo.mp4 · `docs/demo/banker-demo.mp4` |
| Source repo | https://github.com/Abhishek222983101/banker |
| Program (devnet) | `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` · slot `535770992` · hash `b77cef8b782f9408…` |

## 90-second judge path

1. **Watch the 98s film:** `/demo/banker-demo.mp4`.
2. **Open `/judges`:** live Magic Router + Payments API panels, 74-check proof verifier, Magic Actions evidence, criteria map, evidence links.
3. **Open `/proofs`:** canonical episode 007 base txs + ER receipts, privacy probe, Oracle checks.
4. **Read the one-command verifier** below and run it; no keys/writes.
5. **Optional:** play `/play` in a fresh incognito window; the embedded burner + faucet make a seat in one click.

## Verify us in one command (no admin key, no writes)

```bash
pnpm install
node --import tsx scripts/verify/verify-proofs.ts
```

The verifier (see `scripts/verify/verify-proofs.ts`) checks:

- Onchain program exists, BPFLoaderUpgradeable-owned, ProgramData address matches evidence.
- **SHA-256 of onchain program bytes** equals the recorded build hash and local `target/deploy/banker.so` when present.
- House constants: authority, test-USDC mint, pinned Pyth Lazer SOL/USD feed, factor array `[6000,7200,8200,9000,9600]`, 0.05 SOL bonus, oracle age/price bounds.
- All 7 canonical episode-007 base transactions are confirmed with no error; base receipt matches recorded outcome/payout/bonus/audience counts.
- Outsider privacy probe: `CaseBook=null`, `PredictionBox=null`, public `Episode` readable while live; both books public after finalize; episode 011 payout + bonus match.
- Onchain base receipts for episodes 011, 013, 015, 016, 017 match recorded evidence; lucky-case path episode 016 is outcome 2 / payout kind 2.
- Demo film copies are byte-identical; offer math vectors match program; Rust test capture shows 7 passed / 0 failed.
- Production `/api/health` matches program + authority; `/api/router` returns live Magic Router routes; `/api/payments` returns Payments API health + HouseVault delegation pinned to the TEE validator.

Last verified: **74 / 74 required checks passed — ALL GOOD**.

Also green: `cd programs/banker && cargo test` (7 passed), `pnpm --dir apps/web exec tsc --noEmit`, `pnpm --dir apps/web build`.

## MagicBlock stack — live in this build

| Product | Load-bearing job in BANKER | Proof / live endpoint |
|---|---|---|
| **Ephemeral Rollup** | Runs live offers, choices, reveals, predictions, payout | ER signatures in `docs/evidence/e2e-core.json`; `/proofs` |
| **Private ER / TEE** | Executes sealed CaseBook + PredictionBox in TEE | episodes 007–018 on TEE validator `MTEW…xzo` |
| **Ephemeral Permissions (PER)** | No-member private CaseBook/PredictionBox; public flip at finalize | `docs/evidence/web-flow-and-privacy.json`; `/proofs#privacy` |
| **MagicBlock VRF** | ER request + callback shuffles cases; nonce recorded | `/proofs#vrf-er`; receipt `vrfNonce = 1` |
| **Pricing Oracle** | Pinned Pyth Lazer SOL/USD feed; owner/freshness/bounds checks; deterministic offer | `/rules#formula`; Rust test vector |
| **eSPL / test USDC** | Program HouseVault pays contestant once on ER; `payout_paid` guard | `/proofs#espl`; base receipts |
| **Magic Actions** | `finalize` schedules `commit_and_undelegate` + post-undelegate `record_episode` action; base tx undelegates all 3 accounts and writes receipt (`source 1`) + bonus | episode 021 base tx `B6K1ngJy…`; `docs/evidence/magic-action-episode-21.json` |
| **Magic Router** | Live JSON-RPC `getRoutes` + `getDelegationStatus` discovery | `/api/router`; live panel in `/judges` |
| **Payments API** | Live health + balance/delegation check for HouseVault on `devnet-private` | `/api/payments`; live panel in `/judges` |

Also: live Magic Actions `commit_and_undelegate` + post-undelegate receipt action (episode 021, source 1, three accounts undelegated on base); permissionless `client_tick` timeout fallback; emergency `admin_cancel_episode` recovery; two proven payout paths (TAKE + lucky-case win); embedded devnet burner + faucet; sealed audience predictions; source-4 admin fallback retained for older episodes/emergencies.

## Proof assets at a glance

- **Canonical run (episode 007):** 7 base txs + 16 ER sigs, 5 offers, 6 predictions / 4 correct, TAKE `$10.27`, bonus paid → `docs/evidence/e2e-core.json`, `apps/web/src/data/proofs.json`.
- **Privacy probe (episode 011, final deployed binary):** `docs/evidence/web-flow-and-privacy.json`.
- **Production E2E (Vercel):** episode 013 (audience + timeout tick + TAKE), episode 015 (recorded demo), episode 016 (lucky-case win across five OPENs), episode 017 (local UI re-test) → `docs/evidence/prod-episodes.json`, `prod-lucky-win.json`, `local-episode-17-ui-e2e.json`.
- **Magic Actions live run (episode 021 + production ep 022):** TAKE `$31.53` (ep 021) and `$31.38` (prod ep 022) → TEE `finalize` → `commit_and_undelegate` → base tx processed three undelegations + `RecordEpisode` (receipt `source 1`, bonus paid); production finalize took 2.839s, no admin fallback → `docs/evidence/magic-action-episode-21.json`, `docs/evidence/prod-episode-22-magic-action.json`.
- **Deploy evidence:** `docs/evidence/final-deploy.json` (slot 535770992 + hash).
- **Tests:** `docs/evidence/unit-tests.txt` (7 passed).
- **Film source & storyboard:** `video/` (`script.json`, `src/`, `tools/`, `README.md`).

## Why BANKER is different

- **A show, not a mechanic:** broadcast game-show format (six cases, market Banker, contestant choice, audience play-along, public reveal + receipt) — not another chart-direction or pack-rip loop.
- **Every load-bearing primitive has a job:** TEE hides cases/picks, VRF deals, Pricing Oracle prices offers, ER gives instant zero-fee moves, eSPL pays once, Magic Router discovers routing, Payments API verifies vault delegation.
- **Proven privacy, not a privacy slogan:** an outsider keypair with its own TEE token reads `null/no-member` while live; both books public after finalize.
- **Real product, not a script:** live production app, no-wallet onboarding, 390/1440 polish, interactive hero replay, captioned/voiced demo, judge room, one-command public verifier.
- **Honest by construction:** devnet test value only, free entry, no paid chance, TEE operator trust + `source 1` Magic Action receipt with `source 4` fallback clearly stated; never claims what it does not verify.

## Repo map (agent-friendly)

```
judge/               This dossier: README, manifest.json, EVIDENCE.md, ARCHITECTURE.md, PROMPT.md
README.md            Public front door + quick start
JUDGE-GUIDE.md       Paper judge guide / criteria → proof map
JUDGE-PROMPT.md      Copy-paste skeptical reviewer prompt
PROOFS.md            Proof index + reproduced commands
LIMITS.md            Pilot scope, trust boundaries, technical notes
programs/banker/     Anchor 1.2.2 program (Rust) + 7 unit tests
apps/web/            Next.js 16.5 app (Vercel root)
  src/app/           /, /play, /episode/[id], /episode/[id]/watch, /proofs, /judges, /rules, /api/*
  src/components/    StageReplay, ShowStory, EpisodeClient, WatchClient, PlayClient, LiveStack, CopyableCommand, UI primitives
  src/lib/server/    chain.ts (devnet RPC/TEE/router/Payments helpers)
  src/data/          banker-idl, devnet config, proofs, replay
scripts/             setup, direct E2E, web privacy probe, public verifier, recovery
video/               Remotion film source + voiceover script + tools + storyboard
docs/                As-built docs, evidence, design history (specs carry as-built notes)
config/devnet.json   Program/mint/House/vault addresses
docs/demo/           Final demo film
```

## Owner-only final step

Build portal login (wallet + Telegram/OTP) and submission are owner-side. Copy-paste fields: `docs/04-DELIVERY/SUBMISSION-FINAL.md`. Rotate devnet admin/faucet/mint keys after judging.
