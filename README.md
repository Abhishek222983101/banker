# BANKER
### Six cases. The Banker is the market.

**Live:** https://banker-web-beryl.vercel.app  
**Proof wall:** https://banker-web-beryl.vercel.app/proofs  
**Judge room:** https://banker-web-beryl.vercel.app/judges · **Judge guide:** [JUDGE-GUIDE.md](JUDGE-GUIDE.md)  
**Rules & limits:** https://banker-web-beryl.vercel.app/rules  
**Demo film (98s, voiced + captioned):** [docs/demo/banker-demo.mp4](docs/demo/banker-demo.mp4) · also served at `https://banker-web-beryl.vercel.app/demo/banker-demo.mp4`  
**Program (devnet):** `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` — [Solana Explorer](https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet)  
**Repo:** https://github.com/Abhishek222983101/banker

![BANKER live stage on devnet](docs/assets/banker-live-stage.png)

BANKER is a live onchain game show built for **Solana Blitz v11 — Play the Market (Entertainment Finance) on MagicBlock**. Six prize cases are sealed inside a MagicBlock Private ER (TEE) with no-member Ephemeral Permissions. MagicBlock VRF shuffles the case catalog. The Banker is not a producer with a hunch: every offer is a deterministic formula over the hidden cases' live USD values from a pinned Pyth Lazer SOL/USD feed on the TEE. The contestant chooses **TAKE** or **OPEN**; a free audience locks sealed **TAKE / OPEN** predictions each round. A win pays devnet test USDC once from a program-controlled eSPL vault on the rollup. `finalize` then commits and undelegates the show accounts from the TEE with a post-undelegate **Magic Action** that writes the public base receipt and pays the `0.05` devnet SOL champion bonus.

**Devnet pilot. Free entry. Sponsor-funded test-USDC prizes with no cash value. Test USDC and devnet SOL have no cash value. Not affiliated with any TV format.**

## Try it in 60 seconds — no wallet extension

1. Open **https://banker-web-beryl.vercel.app/play**.
2. Answer one free qualification question and pick a lucky case.
3. Click **Open the show**. The app creates an embedded devnet burner, drips 0.02 devnet SOL, opens the episode, delegates accounts to the TEE, creates private PER permissions, and asks MagicBlock VRF to deal.
4. When **The Banker offers** appears, either **hold** the TAKE button for 0.65s or click **OPEN A CASE** and pick a sealed, non-lucky case.
5. Open **Audience view** in another tab or phone (same episode URL + `/watch`) to lock free TAKE/OPEN predictions. Predictions stay sealed until the move resolves.
6. Result page shows the payout, every revealed case, the receipt, and the transaction log. `/proofs` links the canonical evidence.

Quick tour without playing: `/` (interactive episode-007 replay) → `/proofs` → `/rules`.

## Judges: verify us from bytes, not screenshots

Open the in-app **Judge verification room** at **https://banker-web-beryl.vercel.app/judges** (paper version: [JUDGE-GUIDE.md](JUDGE-GUIDE.md); copy-paste reviewer prompt: [JUDGE-PROMPT.md](JUDGE-PROMPT.md)). No admin key or write transaction is needed:

```bash
pnpm install
node --import tsx scripts/verify/verify-proofs.ts   # public devnet + repo + prod check
```

The verifier hashes onchain program bytes against `docs/evidence/final-deploy.json`, checks House constants, confirms all canonical base transactions and base receipts on devnet, validates the outsider privacy probe, checks production episodes 013/015/016 receipts, verifies the episode-021 Magic Action base transaction + source-1 receipt + three undelegated accounts, compares demo video copies, verifies offer math vectors and checks the exported Rust test capture and live production health.

**The MagicBlock stack is live in this build:** **Ephemeral Rollup · Private ER/TEE · Ephemeral Permissions · VRF · Pricing Oracle · eSPL/test USDC · Magic Actions (commit_and_undelegate + post-undelegate receipt action) · Magic Router (live route discovery) · Payments API (live balance + delegation checks)**, with a permissionless timeout engine on the ER. Every integration is load-bearing and opens on `/proofs` or `/judges` — every row has a transaction, live query or reproducible check.

## What runs in one episode

| MagicBlock primitive | Load-bearing job in BANKER | Status | Evidence |
|---|---|---|---|
| **Ephemeral Rollup** | Runs the live show loop on the TEE rollup: offers, choices, reveals, predictions, payout. | ✅ Verified | `/proofs#vrf-er`, `docs/evidence/e2e-core.json` |
| **Private ER (TEE) + Ephemeral Permissions** | `CaseBook` + `PredictionBox` are private no-member accounts; an outsider reads `null` while live; finalize flips both public. Aggregate `Episode` stays public. | ✅ Verified | `docs/evidence/web-flow-and-privacy.json` (episode 011); `/proofs#privacy` |
| **VRF** | Requests the shuffle on the ER; callback writes the six-case mapping to the sealed case book with a recorded deal nonce. | ✅ Verified | `docs/evidence/e2e-core.json`; `/proofs#vrf-er` |
| **Pricing Oracle** | Reads pinned Pyth Lazer SOL/USD `PriceUpdateV2` with owner/feed/freshness/range/exponent validation; drives case values and deterministic offers. | ✅ Verified | `/rules#formula`; `/proofs#oracle` |
| **eSPL / test USDC** | HouseVault custody on the ER; `finalize` pays the contestant once and sets `payout_paid`. | ✅ Verified | `/proofs#espl`; `docs/evidence/e2e-core.json` |
| **Magic Actions + base receipt** | `finalize` schedules commit_and_undelegate with a post-undelegate `record_episode` Magic Action; the committor base tx undelegates Episode/CaseBook/PredictionBox and writes the public receipt (source 1) + 0.05 SOL bonus. `admin_finalize_episode` (source 4) remains fallback. | ✅ Verified | [ep 021 tx](https://explorer.solana.com/tx/B6K1ngJywry2BVxRBLx7osFy2ywxAYMsoXDeR6qeKKDFi68DW39NSmbh4Zy1hUihQucpp29fdvfJYherArnMohu?cluster=devnet) · [prod ep 022 tx](https://explorer.solana.com/tx/5mMnrr48Q8R3SVmbSCFtvCE34V2N7m2oLZzN7DHfcLyJ3jmAUjrqkG8EBe57GZJMWtP3EAFXrL6F37yKcjyYfoHL?cluster=devnet) · `docs/evidence/magic-action-episode-21.json` · `docs/evidence/prod-episode-22-magic-action.json` |
| **Timeout fallback** | After 20s with no move, permissionless `client_tick` auto-opens the lowest openable case and the next offer is priced. | ✅ Verified | Tested locally (episode 009) and production (episode 013) |
| **Magic Router** | Live JSON-RPC `getRoutes` / `getDelegationStatus` discovery exposed through `/api/router` and the judge room live stack panel. | ✅ Live | `/api/router`; `/judges#live-stack` |
| **Payments API** | Live health, balance + delegation verification for HouseVault on `devnet-private` via `/api/payments` and the judge room. | ✅ Live | `/api/payments`; `/judges#live-stack` |

### Trust & pilot scope

- **TEE privacy** is hardware-operator trust + no-member PER enforcement, not zero-knowledge proof. The operator admin key drives setup, offer nudges, finalize and emergency cancel; it cannot change hidden contents, the offer formula, the contestant's move, or pay arbitrary amounts.
- **Base receipt** is written automatically by the post-undelegate Magic Action (`settlement_source = 1`, episode 021) in the same base transaction that undelegates the three show accounts and pays the champion bonus. `admin_finalize_episode` (`source 4`) remains the fallback used by older episodes and recoveries; ER payout and permission flips are separate ER signatures.
- **Devnet only, free entry, sponsor-paid test USDC + devnet SOL bonus with no cash value, no paid chance.** No TV format affiliation.
- Full scope and reproducibility notes: **[PROOFS.md](PROOFS.md)** and **[LIMITS.md](LIMITS.md)**.

## The Banker rule (as deployed)

```
value_i        = floor(qty_i * price_raw_i / 100000000000)  capped at cap_i   (micro-USDC)
remaining_ev   = sum of value_i over unopened cases (lucky case included)
offer          = floor(remaining_ev * factor_bps / 10000), capped at locked liability
factor_bps by cases left: 6 → 9600 | 5 → 9000 | 4 → 8200 | 3 → 7200 | 2 → 6000
```

Catalog: `0.035/5`, `0.055/8`, `0.085/12`, `0.115/16`, `0.180/24`, `0.260/35` (SOL exposure / test-USDC cap); caps sum to `100` test USDC. Decision window `20s`. Factor array is `[6000,7200,8200,9000,9600]` indexed by `remaining - 2`, so offers open near EV (96%) and tighten toward 60% in the two-case endgame. Rules, caps, timeouts, trust model and emergency recovery: **[/rules](https://banker-web-beryl.vercel.app/rules)**.

## Proofs & evidence

![BANKER result page on devnet — every case revealed](docs/assets/banker-result.png)

- **Canonical episode 007:** 7 base devnet transactions + 16 ER signatures; 5 offers, 6 audience predictions (4 correct), TAKE at `$10.27` test USDC, 0.05 SOL bonus, base receipt. `docs/evidence/e2e-core.json`, table on `/proofs`.
- **Privacy probe on final deployed binary (episode 011):** fresh outsider keypair with its own TEE token reads `CaseBook: null`, `PredictionBox: null`, public `Episode: readable`; after finalize both books readable. Payout `$40.71` test USDC + 0.05 SOL bonus. `docs/evidence/web-flow-and-privacy.json`.
- **Lucky-case win path (production episode 016):** chose lucky case 6, opened cases 1–5 across all five offers; final non-lucky open moved to outcome 2 / payout kind 2, ER payout `$3.16` test USDC + `0.05` SOL bonus, base receipt recorded. `docs/evidence/prod-lucky-win.json`, `/episode/16`.
- **Production runs (Vercel):** episode 013 full no-wallet flow with audience prediction, timeout tick auto-open, TAKE `$28.65`, receipt + bonus, 12 tx rows; episode 015 recorded demo run with audience OPEN prediction (`1 sealed / 1 correct`), TAKE `$28.50`, bonus paid, base receipt. Evidence in `docs/evidence/prod-episodes.json`; demo video `docs/demo/banker-demo.mp4` (also served at `/demo/banker-demo.mp4`).
- **Magic Actions + commit_and_undelegate (episode 021 + production episode 022):** `finalize` pays test USDC on the ER, flips both PER books public, then schedules commit_and_undelegate for Episode/CaseBook/PredictionBox. Base tx `B6K1ngJy…` (local ep 021, `$31.53`) and production base tx `5mMnrr48…` (Vercel ep 022, `$31.38`) each processed three undelegations and invoked `RecordEpisode`, writing receipt source `1` + `0.05` SOL bonus; all three accounts are owned by the program on base again. Production ep 022 finalized in **2.839s** with no admin fallback. `docs/evidence/magic-action-episode-21.json`, `docs/evidence/prod-episode-22-magic-action.json`.
- **Deployment:** program upgrade slot `535770992`, SHA-256 `b77cef8b782f9408…` matches onchain dump. `docs/evidence/final-deploy.json`.
- **Verify deeper:** **[PROOFS.md](PROOFS.md)**.

## Product & business angle

BANKER is designed as a repeatable live-show format, not a one-off demo:

- **Repeatable episodes:** one live episode at a time, ~15–60 seconds of real app play per offer window, instant ER moves, deterministic rules, and a public receipt after every show. It can run as a weekly devnet show or streamed segment.
- **Sponsor-funded cases:** a sponsor can fund branded prize cases with a hard, locked maximum liability before the show (locked House liability + vault coverage check). The show produces a clippable result and public proof. In this pilot the HouseVault was prefunded by us; there are no commercial sponsors or real prizes yet.
- **Free audience league:** audience seats are free and the same PredictionBox resolves each round. A future season leaderboard (not built in this pilot) can turn correct calls into retention and sponsor impressions without paid-entry or gambling mechanics.
- **Why the format needs MagicBlock:** hidden cases require private execution (Private ER + PER); the live loop needs cheap instant transactions (ER); fairness needs unbounded randomness (VRF); "the Banker is the market" needs live Oracle data on the rollup; instant prizes need eSPL; proof needs base receipts. Remove any of those and the show either leaks, gets stale, or becomes a backend trust exercise.
- **Roadmap after this pilot (not built, not claimed):** restore trustless base settlement, weekly sponsor episodes, season audience league, clips/distribution, creator-hosted show variants, multi-asset cases, external wallet onboarding, legal review for any real-value variant. Success metrics for a pilot would be returning predictors, episode completion, sponsor renewals, and clip views — not claimed here because this is a devnet pilot.

## Stack & repo map

```
programs/banker/              Anchor 1.2.2 program (Rust) + IDL
apps/web/                     Next.js 16.5.0 + React 19.3.1 app (Vercel root)
  src/app/                    /, /play, /episode/[id], /episode/[id]/watch, /proofs, /judges, /rules, /api/*
  src/components/             StageReplay, ShowStory, EpisodeClient, WatchClient, PlayClient, LiveStack, interface primitives
  src/lib/server/chain.ts     chain helpers, TEE auth, settlement, burners, faucet
  src/app/globals.css         design tokens + responsive layout (no Tailwind)
scripts/                      setup, direct E2E, web-flow + privacy evidence, recovery scripts
config/devnet.json            deployed addresses / mint / vault
judge/                        judge + agent dossier (README, manifest, EVIDENCE, ARCHITECTURE, PROMPT)
video/                        Remotion demo film source + storyboard + voice/score tools
docs/                         as-built docs, evidence, demo film, assets, handoff/changelog
PROOFS.md · LIMITS.md         proof index + pilot scope
docs/demo/banker-demo.mp4     demo film (also in apps/web/public/demo/)
```

**Local development:**

```bash
pnpm install
pnpm --dir apps/web dev          # http://localhost:3000
pnpm --dir apps/web exec tsc --noEmit
pnpm --dir apps/web build
node --import tsx scripts/verify/verify-proofs.ts   # public proof verifier
```

Chain scripts need a funded devnet key and the test-USDC mint key (NOT committed): local defaults are `~/.config/solana/id.json` and `.keys/faucet.json`, or set `ADMIN_KEYPAIR_PATH` / `FAUCET_KEYPAIR_PATH`. `config/devnet.json` contains deployed public addresses and the existing House/mint. With those local keys present:

```bash
node --import tsx scripts/e2e/core.ts          # fresh devnet episode, direct chain
node --import tsx scripts/e2e/web-evidence.ts  # requires apps/web dev server running; writes privacy/evidence JSON
```

Production env names are listed in `.env.example`; Vercel Production has `ADMIN_KEYPAIR_JSON`, `FAUCET_KEYPAIR_JSON`, `APP_URL` set as encrypted secrets, never committed.

## Documentation

- **[judge/README.md](judge/README.md)** — judge & agent dossier; **[judge/manifest.json](judge/manifest.json)** — machine-readable claims/evidence/commands.
- **[JUDGE-GUIDE.md](JUDGE-GUIDE.md)** · **[JUDGE-PROMPT.md](JUDGE-PROMPT.md)** — criteria → proof map, live stack verification, copy-paste skeptical reviewer prompt.
- **[PROOFS.md](PROOFS.md)** — proof index, evidence files and reproduction commands.
- **[LIMITS.md](LIMITS.md)** — pilot scope, trust boundaries, technical notes.
- **[video/README.md](video/README.md)** — 98s film storyboard, voiceover script, audio/score, rebuild + QA pipeline.
- **[docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md](docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md)** — exact architecture, APIs, constants, deployment notes.
- **[docs/04-DELIVERY/CURRENT-STATE.md](docs/04-DELIVERY/CURRENT-STATE.md)** · **[SUBMISSION-FINAL.md](docs/04-DELIVERY/SUBMISSION-FINAL.md)** · **[HANDOFF.md](docs/06-HANDOFF/HANDOFF.md)** · **[CHANGELOG.md](docs/06-HANDOFF/CHANGELOG.md)**.
- **[docs/00-START-HERE.md](docs/00-START-HERE.md)** — clean read order.

## Fonts & icons

- **Type:** Instrument Serif and Instrument Sans, IBM Plex Mono (SIL Open Font License via `next/font`).
- **Icons:** lucide-react (ISC).

## Event

Solana Blitz v11 · Play the Market · MagicBlock. Built on devnet for the hackathon submission deadline 2026-12-22 10:00 UTC. Free entry; no paid chance; test prizes have no cash value.
