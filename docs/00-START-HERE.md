---
doc: start-here
status: final-build
last_updated: 2026-12-22 01:05 UTC
---
# MagicBlock Blitz v11: start here

**BANKER** — a live onchain game show built for **Solana Blitz v11 — Play the Market (Entertainment Finance), MagicBlock**. Hard deadline **2026-12-22 10:00 UTC**; target submit 08:00–08:30 UTC.

## Current state (2026-12-22 01:05 UTC)

| | |
|---|---|
| Stage | **Built, devnet-deployed, Vercel-deployed, verified end-to-end**; awaiting owner Build-portal login/submit + real X/Telegram/team handles |
| Live app | https://banker-web-beryl.vercel.app |
| Play | https://banker-web-beryl.vercel.app/play |
| Proofs | https://banker-web-beryl.vercel.app/proofs |
| Judge room | https://banker-web-beryl.vercel.app/judges · `JUDGE-GUIDE.md` / `JUDGE-PROMPT.md` (public verifier 68/68 checks) |
| Rules & limits | https://banker-web-beryl.vercel.app/rules |
| Repo | https://github.com/Abhishek222983101/banker |
| Demo video | `docs/demo/banker-demo.mp4` · https://banker-web-beryl.vercel.app/demo/banker-demo.mp4 |
| Program (devnet) | `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` — slot 535682182; SHA-256 prefix `a9f9f6e7dfed7d30` matches dump |
| Submission draft | `docs/04-DELIVERY/SUBMISSION-FINAL.md` (copy/paste; owner completes handles + login + submit) |
| Time left | ~8.5 h to 10:00 UTC; target 08:00–08:30 UTC |

## Read first

1. `README.md` — live links, what works, honest cuts, run commands, UI credits.
2. `LIMITS.md` — cuts, TEE/operator trust, devnet/test-value disclaimers, production gaps.
3. `PROOFS.md` — proof index: canonical episode 007 evidence, privacy probe episode 011, production episodes 013/015/016, final-deploy hash, Rust unit tests. `JUDGE-GUIDE.md` / `JUDGE-PROMPT.md` / `/judges` — judge verification room + copy-paste reviewer prompt; `node --import tsx scripts/verify/verify-proofs.ts` (68/68 checks, no admin key).
4. `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` — exact shipped program/API/UI flow, constants, deployment notes, deviations.
5. `docs/04-DELIVERY/CURRENT-STATE.md` · `DECISIONS.md` (D-012 onward) · `OPEN-QUESTIONS.md` (resolution log) · `docs/06-HANDOFF/HANDOFF.md` · `CHANGELOG.md`.
6. `docs/04-DELIVERY/SUBMISSION-FINAL.md` · `SUBMISSION-KIT.md` (pre-build plan; final note points to final fields).

Pre-build specs (`docs/01-BUSINESS`, `02-PRODUCT`, `03-SYSTEM`, `BUILD-PLAN.md`) remain as design history and carry an **AS-BUILT NOTE**; where they differ, the as-built docs above win.

## What shipped

- **Program (`programs/banker/src/lib.rs`):** Anchor 1.2.2 + ephemeral-rollups-sdk 0.20.2 + pyth-solana-receiver-sdk 2.0.0, deployed devnet. Base House/BonusVault; TEE Episode/CaseBook/PredictionBox; base EpisodeReceipt. Private ER/TEE, no-member PER + public flip, VRF deal, Pricing Oracle SOL/USD, eSPL HouseVault single payout, permissionless `client_tick` timeout, admin finalize attestation, emergency cancel. Debug instructions removed before final deploy.
- **App (`apps/web`):** Next.js 16.5.0 + React 19.3.1; Bunker-family daylight shell + deep baize/brass stage; Allo/Instrument Serif/IBM Plex Mono; `/`, `/play`, `/episode/[id]`, `/episode/[id]/watch`, `/proofs`, `/rules`; APIs for session/faucet/episode lifecycle. Embedded burner cookie + devnet faucet + TEE auth, mobile + desktop, no wallet extension.
- **Evidence:** episode 007 full base+ER run (`docs/evidence/e2e-core.json`); episode 011 final-binary privacy probe (`web-flow-and-privacy.json`: outsider CaseBook/PredictionBox null while live, readable after finalize; payout $40.71 + bonus); local episode 009 browser E2E; production episodes 013/015 Vercel flows (audience prediction, timeout tick, TAKE $28.65/$28.50, receipts + tx rows; episode 015 audience 1/1 correct); deploy hash/slot (`final-deploy.json`); 58.2s captioned demo video.
- **Cuts (honest):** Magic Actions commit/undelegate (base receipt is operator-attested source 4), Hydra crank (`client_tick` instead), SessionTokenV2 (embedded burner), separate Ephemeral AudienceRoom (shared Episode+PredictionBox), Payments API/Router (free direct RPC), multi-asset Oracle, leaderboard/clips/sponsor admin, durable signature DB. TEE is operator-trust privacy, not ZK. Devnet only; test USDC/devnet SOL have no cash value.

## Hard rules still in force

1. Never commit/log/print private keys, seeds, env secrets or `.keys/`. Provided devnet keys are for testing only; rotate admin/faucet/test-USDC mint authority after the event.
2. Every claim must match `LIMITS.md` and `/proofs`; no fake privacy/proof/payout; label cuts explicitly.
3. Free entry, devnet only, no paid chance, test prizes no value, original branding.
4. Owner-side remaining: Build portal login (wallet + Telegram/OTP), real X/Telegram/team handles, final submit, confirmation screenshot, post-event key rotation. Do not invent handles.
5. Keep production deploy stable through judging; only fix broken links/live issues after submit.

## Key paths

- Live workspace: `/home/arch-nitro/magicblock-blitz-v11/`
- Authoritative docs: `README.md`, `LIMITS.md`, `PROOFS.md`, `docs/04-DELIVERY/{IMPLEMENTATION-AS-BUILT,CURRENT-STATE,SUBMISSION-FINAL,DECISIONS}.md`, `docs/06-HANDOFF/{HANDOFF,CHANGELOG}.md`
- Evidence: `docs/evidence/*.json`; demo `docs/demo/banker-demo.mp4` (+ `apps/web/public/demo/`), screenshots `docs/assets/`
- Program/scripts: `programs/banker/src/lib.rs`, `scripts/e2e/core.ts`, `scripts/e2e/web-evidence.ts`, `scripts/ops/setup.ts`, `config/devnet.json`
- Research bundle: `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/`
- Notebook: `docs/state.json`; old session log `docs/05-SESSIONS/SESSION-LOG.md` (not edited)
