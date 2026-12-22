---
doc: submission-final
status: ready-for-owner
last_updated: 2026-12-22 06:50 UTC
---

# SUBMISSION — final fields (copy/paste)

> **Owner action:** Build portal login (wallet + Telegram/OTP) was not performed by the agent (no credentials). Replace `<owner handles>` with real X/Telegram/team details. Submit by 08:00–08:30 UTC; hard deadline 10:00 UTC; save confirmation.

## Fields

| Field | Value |
|---|---|
| Event | Solana Blitz v11 — Play the Market (Entertainment Finance), MagicBlock |
| Project name | **BANKER** |
| Short description | BANKER is a live onchain game show: six prize cases sealed in a MagicBlock TEE, a Banker whose offers are priced from live Oracle data on the ER, a contestant choosing TAKE or OPEN, and a free audience predicting every move. Devnet pilot; free entry; sponsor-funded test-USDC prizes have no cash value. |
| Tagline | **Six cases. The Banker is the market.** |
| Website | https://banker-web-beryl.vercel.app |
| Play | https://banker-web-beryl.vercel.app/play |
| Judge room | https://banker-web-beryl.vercel.app/judges |
| Proof wall | https://banker-web-beryl.vercel.app/proofs |
| Rules & scope | https://banker-web-beryl.vercel.app/rules |
| Demo film (2:57, voiced, captioned, scored) | https://banker-web-beryl.vercel.app/demo/banker-demo.mp4 · `docs/demo/banker-demo.mp4` |
| Repo | https://github.com/Abhishek222983101/banker |
| Judge dossier | `judge/README.md` · `judge/manifest.json` · `JUDGE-GUIDE.md` · `JUDGE-PROMPT.md` |
| Public verifier | `node --import tsx scripts/verify/verify-proofs.ts` (no admin key, **74/74 required checks**) |
| Program (devnet) | `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` — [Explorer](https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet) |
| Addresses | ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ`; House `5e5VWwMAjbHqzcgpN5BueFJ9QGqT7mdZMkCpuqHmSR9S`; BonusVault `ASYxZafD4A2busg8ton1hxVo3aZeoV6s2nZNQDMGBM5j`; HouseVault `GBwxiQMs58UbnTNTA7Knu7dKeHxBnzCU9dhVJcEdXajf`; test USDC mint `82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc` |
| Categories (≤3) | **Games**; **Consumer / DeFi** (nearest consumer/app label); **Privacy** if offered |
| Team handles | `<owner name / GitHub / X / Telegram>` — owner fills real values; do not invent |
| Project X / Telegram | `<owner to complete>` |
| Build login | `<owner: wallet + Telegram/OTP>` |

## Additional info block (paste)

```
BANKER — Solana Blitz v11 (Play the Market)
Live: https://banker-web-beryl.vercel.app
Play: https://banker-web-beryl.vercel.app/play
Judge room: https://banker-web-beryl.vercel.app/judges
Proofs: https://banker-web-beryl.vercel.app/proofs
Rules & scope: https://banker-web-beryl.vercel.app/rules
Repo: https://github.com/Abhishek222983101/banker
Film (2:57, voiced + captioned): https://banker-web-beryl.vercel.app/demo/banker-demo.mp4
Program (devnet): HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX

WHAT IT IS
BANKER is a live onchain game show built on MagicBlock. Six prize cases are shuffled by MagicBlock VRF and sealed inside a Private ER/TEE behind no-member Ephemeral Permissions. The Banker is not a producer typing numbers: every offer is a deterministic formula over the hidden case book and a pinned Pyth Lazer SOL/USD feed, computed on the TEE. A contestant holds TAKE or opens a sealed case to force a reprice; a free audience locks sealed TAKE/OPEN predictions from their phones before every move. At close, test USDC pays once on the rollup, both books flip public, and `finalize` schedules `commit_and_undelegate` for the three show accounts with a post-undelegate Magic Action that writes the base receipt (source 1) plus a 0.05 devnet SOL champion bonus in the same base transaction.

TRY IT IN 60 SECONDS
Open /play, answer one free qualification question, pick a lucky case, click Open the show. An embedded devnet burner + faucet creates a seat with no wallet extension. Device A plays the contestant stage; open /episode/<id>/watch in a second tab or phone to lock free audience predictions. When the offer is live, hold TAKE or pick a sealed, non-lucky case to OPEN.

MAGICBLOCK STACK LIVE IN THIS BUILD
- Ephemeral Rollup: live offers, choices, reveals, predictions and payout on the rollup.
- Private ER / TEE: executes sealed CaseBook and PredictionBox logic inside the TEE.
- Ephemeral Permissions: no-member private CaseBook + PredictionBox; finalize flips both public. A fresh outsider keypair reads null/null while live and both become readable after finalize (Episode 011 evidence).
- MagicBlock VRF: ER request + callback shuffle the six cases; deal nonce recorded.
- Pricing Oracle: pinned Pyth Lazer SOL/USD feed validated for owner/feed/freshness/bounds/exponent; deterministic Banker offer; no host override.
- eSPL / test USDC: HouseVault custody on ER pays once and sets payout_paid; liability locked at open and vault coverage checked at activate.
- Magic Actions + commit_and_undelegate: finalize schedules commit_and_undelegate with a post-undelegate record_episode action bound to the program action-authority PDA/escrow; the base transaction undelegates Episode/CaseBook/PredictionBox, writes receipt source 1 and pays the 0.05 SOL bonus once. Evidence: episode 021 base action tx B6K1ngJy…, docs/evidence/magic-action-episode-21.json.
- Magic Router: live JSON-RPC getRoutes + getDelegationStatus discovery shown at /judges and /api/router.
- Payments API: live health + HouseVault balance/delegation check on devnet-private shown at /judges and /api/payments.
- Permissionless client_tick timeout after 20s; emergency abort_show + admin_cancel_episode recovery.

PROOF AND VERIFICATION
Canonical episode 007: 7 base devnet transactions + 16 ER signatures, 5 offers, 6 predictions (4 correct), TAKE at $10.27 test USDC, 0.05 SOL bonus, base receipt. Episode 011 final-binary privacy probe: outsider reads null/null live → readable after finalize; payout $40.71 + bonus. Episode 013 production: audience prediction + timeout tick + TAKE $28.65 + receipt + 12 tx rows. Episode 015: recorded demo run, audience 1/1 correct, TAKE $28.50 + bonus. Episode 016: lucky-case win path across five OPENs, outcome 2, $3.16 + bonus. Episode 017/018: local UI re-tests, 0 console errors. Episode 021: Magic Actions live run — TAKE $31.53 test USDC, TEE finalize, base tx `B6K1ngJy…` ran ProcessUndelegation ×3 + RecordEpisode, receipt source 1 + 0.05 SOL bonus, all three accounts undelegated to the program on base. Episode 020 verified the source-4 fallback path. Production Vercel episode 022 repeated the Magic Action path end-to-end: finalize completed in 2.839s, base tx `5mMnrr48…` ran ProcessUndelegation ×3 + RecordEpisode, receipt source 1 + 0.05 SOL bonus, all three accounts owned by program on base, no admin fallback. Evidence `docs/evidence/prod-episode-22-magic-action.json`. Public verifier `node --import tsx scripts/verify/verify-proofs.ts` passes 74/74 required checks with no admin key and no writes — it hashes onchain program bytes against the recorded build, verifies base tx confirmations and receipts, privacy JSON, episode 021 Magic Action base tx/receipt/undelegations, offer vectors, Rust tests, production health, Magic Router and Payments API live checks. Program upgrade slot 535770992; onchain/local binary SHA-256 `b77cef8b782f9408…` matches.

TRUST & BOUNDARIES
- Devnet only. Free entry. Sponsor-funded test-USDC prizes + devnet SOL have no cash value. No paid chance. Not affiliated with any TV format.
- Privacy is MagicBlock TEE hardware/operator trust + PER enforcement, not ZK. The operator admin key drives setup, offer nudges, finalization and emergency cancel; it cannot edit hidden cases, change the offer formula, make the contestant's move, or pay arbitrary amounts.
- The base receipt is written automatically by the post-undelegate Magic Action (settlement_source = 1, episode 021) in the base transaction that undelegates all three show accounts and pays the bonus. `admin_finalize_episode` (settlement_source = 4) remains the fallback used by older episodes or a stripped/failed action. ER payout and permission flips are separate ER transactions confirmed via TEE RPC. ER signatures are rollup signatures, not base transactions.
- Embedded burner + devnet faucet is demo onboarding UX; no real funds or private keys are shipped in client code/repo.

BUSINESS / USE CASE
BANKER is a repeatable live-show format: sponsor-funded branded prize cases with locked maximum liability, a free audience prediction league surface, public receipts, and clips-friendly rounds. Pilot is devnet/test value; production roadmap includes hardening base settlement with an independent proof bridge and removing the admin fallback, durable indexing, external wallet onboarding, wider Oracle catalog, legal review and sponsor tooling.
```

## 60-second pitch

- **Format:** hidden cases sealed in a TEE + live-market Banker + free audience play-along + instant payout + public proof.
- **MagicBlock fit:** TEE hides cases/picks, ER makes the show fast/free, VRF deals fairly, Oracle makes the Banker literal, eSPL pays instantly, Magic Actions + commit_and_undelegate settle the receipt atomically on base, and Magic Router + Payments API give live routing/vault proof.
- **Why it wins:** a broadcast format absent from the V11 field, a complete production product, real privacy proof, Magic Actions base settlement verified live, both TAKE and lucky-case paths tested, and a public 74-check verifier that anyone can run without keys.
- **Trust:** devnet test value only, free entry, no paid chance, operator boundaries stated.

## Pre-submit checklist

- [x] Live site public/incognito desktop + mobile; no auth wall; `/judges`, `/proofs`, `/rules`, `/episode/15`, `/episode/16` verified.
- [x] No-wallet flow works on production (episode 013/015) and local re-tests (017/018).
- [x] Repo public; README, judge dossier, `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md`, `PROOFS.md`, `LIMITS.md`, `manifest.json`, video source present.
- [x] Program explorer address + base receipts + ER evidence + Magic Action episode 021 base tx/receipt/undelegations + privacy probe + deploy hash + 7 Rust tests + 74/74 verifier.
- [x] `/rules` formula/curve/caps match deployed code; `/proofs` separates base vs ER and links episode 021 Magic Action; `/judges` shows criteria map, 9-product live stack matrix, live Magic Router + Payments API panels.
- [x] Demo film 2:57 voiced/captioned/scored at `/demo/banker-demo.mp4` + repo copies.
- [x] No secrets in repo or client; env secrets only in Vercel Production.
- [ ] Owner fills real X/Telegram/team handles and Build portal login.
- [ ] Owner submits, saves confirmation screenshot/text, rotates devnet keys after event.
