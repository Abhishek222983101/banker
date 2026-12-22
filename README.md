# BANKER
### Six cases. The Banker is the market.

**Live:** https://banker-web-beryl.vercel.app  
**Proof wall:** https://banker-web-beryl.vercel.app/proofs  
**Judge room:** https://banker-web-beryl.vercel.app/judges · **Judge guide:** [JUDGE-GUIDE.md](JUDGE-GUIDE.md)  
**Rules & limits:** https://banker-web-beryl.vercel.app/rules  
**Demo video:** [docs/demo/banker-demo.mp4](docs/demo/banker-demo.mp4) · also served at `https://banker-web-beryl.vercel.app/demo/banker-demo.mp4`  
**Program (devnet):** `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` — [Solana Explorer](https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet)  
**Repo:** https://github.com/Abhishek222983101/banker

![BANKER live stage on devnet](docs/assets/banker-live-stage.png)

BANKER is a live onchain game show built for **Solana Blitz v11 — Play the Market (Entertainment Finance) on MagicBlock**. Six prize cases are sealed inside a MagicBlock Private ER (TEE) with no-member Ephemeral Permissions. MagicBlock VRF shuffles the case catalog. The Banker is not a producer with a hunch: every offer is a deterministic formula over the hidden cases' live USD values from a pinned Pyth Lazer SOL/USD feed on the TEE. The contestant chooses **TAKE** or **OPEN**; a free audience locks sealed **TAKE / OPEN** predictions each round. A win pays devnet test USDC once from a program-controlled eSPL vault on the rollup, then an operator-attested base receipt records the outcome and pays a `0.05` devnet SOL champion bonus.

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

The verifier hashes onchain program bytes against `docs/evidence/final-deploy.json`, checks House constants, confirms all canonical base transactions and base receipts on devnet, validates the outsider privacy probe, checks production episodes 013/015/016 receipts, compares demo video copies, verifies offer math vectors and checks the exported Rust test capture and live production health.

**MagicBlock integration, honest version:** 6 products are load-bearing and verified — **Ephemeral Rollup, Private ER/TEE, Ephemeral Permissions, VRF, Pricing Oracle, eSPL**. **6 products are cut and explicitly labelled** — Magic Actions commit/action (operator-attested base receipt replacement), Hydra crank (`client_tick` fallback), SessionTokenV2 (embedded burner + TEE auth), separate Ephemeral AudienceRoom (shared private PredictionBox), Payments API, Magic Router. No fake badges; details in `LIMITS.md`, `/proofs`, `/judges`, and the matrix below.

## What runs in one episode

| MagicBlock primitive | Load-bearing job in BANKER | Status | Evidence |
|---|---|---|---|
| **Ephemeral Rollup** | Runs the live show loop on the TEE rollup: offers, choices, reveals, predictions, payout. | ✅ Verified | `/proofs#vrf-er`, `docs/evidence/e2e-core.json` |
| **Private ER (TEE) + Ephemeral Permissions** | `CaseBook` + `PredictionBox` are private no-member accounts; an outsider reads `null` while live; finalize flips both public. Aggregate `Episode` stays public. | ✅ Verified | `docs/evidence/web-flow-and-privacy.json` (episode 011); `/proofs#privacy` |
| **VRF** | Requests the shuffle on the ER; callback writes the six-case mapping to the sealed case book with a recorded deal nonce. | ✅ Verified | `docs/evidence/e2e-core.json`; `/proofs#vrf-er` |
| **Pricing Oracle** | Reads pinned Pyth Lazer SOL/USD `PriceUpdateV2` with owner/feed/freshness/range/exponent validation; drives case values and deterministic offers. | ✅ Verified | `/rules#formula`; `/proofs#oracle` |
| **eSPL / test USDC** | HouseVault custody on the ER; `finalize` pays the contestant once and sets `payout_paid`. | ✅ Verified | `/proofs#espl`; `docs/evidence/e2e-core.json` |
| **Base receipt + SOL bonus** | Operator-attested `admin_finalize_episode` writes outcome/counts/digest and pays 0.05 devnet SOL. | ✅ Verified | [episode 007 receipt tx](https://explorer.solana.com/tx/2ngkGXKzHZHPrPJCzqwrH8H6MarwXa4EJyDjRKqmo64THjF8Cjv1dNiKhuaA74WqyACafzvzQX739rsyFddrLoXz?cluster=devnet) |
| **Permissionless timeout fallback** | After 20s with no move, `client_tick` auto-opens the lowest openable case and the next offer is priced. | ✅ Verified | Tested locally (episode 009) and in production (episode 013) |

### Honest cuts — not claimed

- **Magic Actions commit+undelegate:** the SDK `MagicIntentBundleBuilder` path failed (`Custom 3007` / `InvalidInstructionData`) on this ER stack. Settlement uses ER payout/permission flips plus an **operator-attested** base `admin_finalize_episode` (`settlement_source = 4`), not an onchain Magic Action.
- **Hydra crank:** not wired; permissionless `client_tick` is the deadline engine.
- **SessionTokenV2:** not wired; embedded devnet burner cookie + TEE auth token.
- **Ephemeral Accounts / AudienceRoom:** not wired; the audience shares the same `Episode` + `PredictionBox` (16 seats).
- **Payments API, Magic Router, paid entry:** not used; entry and predictions are free.
- **Multi-asset Oracle / leaderboard / clips / sponsor admin:** not built; SOL/USD only.
- TEE privacy is hardware-operator trust, not zero-knowledge proof. The operator admin key runs setup, makes offers available, finalizes, and can cancel a stuck episode; it cannot change hidden contents, the offer formula, the contestant's move, or pay arbitrary amounts.
- Full list: **[LIMITS.md](LIMITS.md)** and **[docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md](docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md)**.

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
- **Deployment:** program upgrade slot `535682182`, SHA-256 `a9f9f6e7dfed7d30…` matches onchain dump. `docs/evidence/final-deploy.json`.
- **Verify deeper:** **[PROOFS.md](PROOFS.md)**.

## Product & business angle

BANKER is designed as a repeatable live-show format, not a one-off demo:

- **Repeatable episodes:** one live episode at a time, ~15–60 seconds of real app play per offer window, instant ER moves, deterministic rules, and a public receipt after every show. It can run as a weekly devnet show or streamed segment.
- **Sponsor-funded cases:** a sponsor can fund branded prize cases with a hard, locked maximum liability before the show (locked House liability + vault coverage check). The show produces a clippable result and public proof. In this pilot the HouseVault was prefunded by us; there are no commercial sponsors or real prizes yet.
- **Free audience league:** audience seats are free and the same PredictionBox resolves each round. A future season leaderboard (not built in this pilot) can turn correct calls into retention and sponsor impressions without paid-entry or gambling mechanics.
- **Why the format needs MagicBlock:** hidden cases require private execution (Private ER + PER); the live loop needs cheap instant transactions (ER); fairness needs unbounded randomness (VRF); "the Banker is the market" needs live Oracle data on the rollup; instant prizes need eSPL; proof needs base receipts. Remove any of those and the show either leaks, gets stale, or becomes a backend trust exercise.
- **Roadmap after this pilot (not built, not claimed):** restore trustless settlement via Magic Actions/commit, weekly sponsor episodes, season audience league, clips/distribution, creator-hosted show variants, multi-asset cases, real wallet/session onboarding, legal review for any real-value variant. Success metrics for a pilot would be returning predictors, episode completion, sponsor renewals, and clip views — not claimed here because this is a devnet pilot.

## Stack & repo map

```
programs/banker/              Anchor 1.2.2 program (Rust) + IDL
apps/web/                     Next.js 16.5.0 + React 19.3.1 app (Vercel root)
  src/app/                    /, /play, /episode/[id], /episode/[id]/watch, /proofs, /rules, /api/*
  src/components/             StageReplay, EpisodeClient, WatchClient, PlayClient, 21st-adapted primitives
  src/lib/server/chain.ts     chain helpers, TEE auth, settlement, burners, faucet
  src/app/globals.css         design tokens + responsive layout (no Tailwind)
scripts/                      setup, direct E2E, web-flow + privacy evidence, recovery scripts
config/devnet.json            deployed addresses / mint / vault
docs/                         research, product/architecture docs, as-built doc, evidence, design specs
PROOFS.md · LIMITS.md         proof index + honest limits
docs/demo/banker-demo.mp4     demo video (also in apps/web/public/demo/)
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

- **[JUDGE-GUIDE.md](JUDGE-GUIDE.md)** · **[JUDGE-PROMPT.md](JUDGE-PROMPT.md)** — judge verification guide, criteria map, integration matrix, copy-paste skeptical reviewer prompt; live at `/judges`.
- **[docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md](docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md)** — exact shipped architecture, API/state flow, deployment notes, deviations.
- **[docs/03-SYSTEM/DESIGN-SYSTEM.md](docs/03-SYSTEM/DESIGN-SYSTEM.md)** / **UI-UX Brief** / **LANDING-SPEC** — visual direction: Bunker-family daylight shell, hairlines, Allo/Instrument Serif/IBM Plex Mono, deep baize/brass stage.
- **[docs/02-PRODUCT/PRD.md](docs/02-PRODUCT/PRD.md)** [WORKFLOWS](docs/02-PRODUCT/WORKFLOWS.md) [APP-FLOW](docs/02-PRODUCT/APP-FLOW.md) — product intent (as-built notes point here).
- **[docs/00-START-HERE.md](docs/00-START-HERE.md)** — read order and state.
- **[docs/06-HANDOFF/HANDOFF.md](docs/06-HANDOFF/HANDOFF.md)** · **[CHANGELOG](docs/06-HANDOFF/CHANGELOG.md)** · **[DECISIONS](docs/04-DELIVERY/DECISIONS.md)** — handoff and decision log.

## UI credits & licences

The interface is built on open-source parts and selected community components adapted from 21st.dev, re-tokenized and reduced for BANKER. Thank you to the authors.

- **Fonts:** Allo (SIL Open Font License; `apps/web/src/app/fonts/Allo-OFL.txt`), Instrument Serif and IBM Plex Mono (SIL OFL via Google Fonts/`next/font`).
- **Icons:** lucide-react (ISC).
- **Shell inspiration:** the owner's Bunker / Qorescope / Innomax reference prototypes (family shell + typography, not copied brand content).
- **21st.dev adapted components** (code reduced and re-styled to our tokens; source pages for licence/link-back):
  - **Trading Number Ticker** — shadcnspace — https://21st.dev/@shadcnspace/components/number-ticker-07 → `OfferTicker.tsx`
  - **Hold to Confirm** — ddoemonn — https://21st.dev/@ddoemonn/components/hold-to-confirm → `HoldButton.tsx`
  - **Rubber Stamp** — xevrion — https://21st.dev/@xevrion/components/xevrion-rubber-stamp → `ReceiptStamp.tsx`
  - **Ticket Card** — ham7a311 — https://21st.dev/@ham7a311/components/ticket-card → `TicketCard.tsx`
- Other fetched 21st wishlist components were reviewed and rejected/rewritten and no code from them is bundled (see `docs/03-SYSTEM/COMPONENTS-21ST.md`).

## Event

Solana Blitz v11 · Play the Market · MagicBlock. Built on devnet for the hackathon submission deadline 2026-12-22 10:00 UTC. Free entry; no paid chance; test prizes have no cash value.
