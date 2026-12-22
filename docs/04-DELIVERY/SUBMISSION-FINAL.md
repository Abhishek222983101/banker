---
doc: submission-final
status: ready-for-owner
last_updated: 2026-12-22 00:55 UTC
---

# SUBMISSION — final fields (copy/paste)

> **Owner action required:** Build portal login (wallet + Telegram/OTP) was not performed by the agent (no credentials). Replace `<owner handles>` placeholders with the real X/Telegram/team details; do not invent. Submit by 08:00–08:30 UTC; hard deadline 10:00 UTC. Screenshot the confirmation into `docs/evidence/`.

## Fields

| Field | Value |
|---|---|
| Event | Solana Blitz v11 — Play the Market (Entertainment Finance), MagicBlock |
| Project name | **BANKER** |
| Short description | BANKER is a live onchain game show: six prize cases sealed in a MagicBlock TEE, a Banker whose offers come from live Oracle prices on the ER, a contestant choosing TAKE or OPEN, and a free audience predicting every move. Devnet pilot; free entry; sponsor-funded test-USDC prizes have no cash value. |
| Tagline | **Six cases. The Banker is the market.** |
| Website | https://banker-web-beryl.vercel.app |
| Play link | https://banker-web-beryl.vercel.app/play |
| GitHub repo | https://github.com/Abhishek222983101/banker |
| Proof wall | https://banker-web-beryl.vercel.app/proofs |
| Judge room | https://banker-web-beryl.vercel.app/judges (paper guide `JUDGE-GUIDE.md`, reviewer prompt `JUDGE-PROMPT.md`) |
| Public proof verifier | `node --import tsx scripts/verify/verify-proofs.ts` (no admin key, 68/68 required checks at last run) |
| Rules & limits | https://banker-web-beryl.vercel.app/rules |
| Demo video | https://banker-web-beryl.vercel.app/demo/banker-demo.mp4 (file: `docs/demo/banker-demo.mp4`) |
| Program ID (devnet) | `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` — https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet |
| On-chain addresses | Program `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`; ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ`; House `5e5VWwMAjbHqzcgpN5BueFJ9QGqT7mdZMkCpuqHmSR9S`; BonusVault `ASYxZafD4A2busg8ton1hxVo3aZeoV6s2nZNQDMGBM5j`; HouseVault ATA `GBwxiQMs58UbnTNTA7Knu7dKeHxBnzCU9dhVJcEdXajf`; test USDC mint `82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc` |
| Categories (≤3; use exact portal labels) | **Games**; **Consumer / DeFi** (or nearest available consumer/app label); **Privacy** if offered |
| Team handles | `<owner name / GitHub / X / Telegram>` (fill real; unknown to agent) |
| Project X / Telegram | `<owner to complete>` (not created by agent) |
| Build portal login | `<owner to verify with wallet + Telegram/OTP>` |
| Video | 60–90s captioned demo of real app; uploaded to Vercel static path + committed `docs/demo/`. If portal requires YouTube, owner uploads the same MP4 unlisted/public and swaps the link. |

## Additional info block (paste; matches LIMITS/PROOFS)

```
BANKER — Solana Blitz v11 (Play the Market)
Live: https://banker-web-beryl.vercel.app
Play: https://banker-web-beryl.vercel.app/play
Proofs: https://banker-web-beryl.vercel.app/proofs
Judges (verify criteria, matrix, cuts): https://banker-web-beryl.vercel.app/judges
Verifier: node --import tsx scripts/verify/verify-proofs.ts (no admin key; 68/68 checks)
Rules & limits: https://banker-web-beryl.vercel.app/rules
Code: https://github.com/Abhishek222983101/banker
Video: https://banker-web-beryl.vercel.app/demo/banker-demo.mp4
Program (devnet): HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX

Try in 60 seconds (no wallet extension): open /play, answer one free question, pick a lucky case, click Open the show. The app creates an embedded devnet burner, drips devnet SOL, opens the episode, delegates Episode/CaseBook/PredictionBox to MagicBlock's Private ER (TEE), creates private no-member PER accounts, and requests a MagicBlock VRF deal. When the Banker posts an offer, hold TAKE or pick OPEN and a sealed case. Open Audience view (/episode/<id>/watch) in another tab or phone to lock free TAKE/OPEN predictions each round. Predictions stay sealed until the move resolves.

What runs in one episode:
- Ephemeral Rollup / Private ER: live show state, offers, reveals, predictions and payout execute on MagicBlock's TEE rollup.
- Ephemeral Permissions (PER): CaseBook + PredictionBox are private no-member accounts. A fresh outsider keypair with its own TEE token reads both as null while live; finalize flips both public. Public Episode aggregates stay readable. Evidence: docs/evidence/web-flow-and-privacy.json (episode 011).
- MagicBlock VRF: ER request + callback shuffle the six cases into the private case book with a recorded nonce.
- Pricing Oracle: pinned Pyth Lazer SOL/USD PriceUpdateV2 on the TEE; program validates owner/feed/freshness/range/exponent, caps each case value, computes remaining EV and a deterministic offer. No admin input changes an offer.
- eSPL test USDC: HouseVault custody on the ER; finalize pays the contestant exactly once and sets payout_paid. Liability is locked at open and HouseVault coverage is checked at activate.
- Base receipt + 0.05 devnet SOL champion bonus: operator-attested admin_finalize_episode writes the public receipt after ER finalize.
- Permissionless timeout fallback: after the 20s decision window, client_tick auto-opens the lowest openable case and the next offer is priced.
- Audience: free sealed TAKE/OPEN predictions in the shared TEE PredictionBox; 16 seats; resolved per round; public at finalize.

Canonical proof: episode 007 has 7 base devnet transactions + 16 ER signatures, 5 offers, 6 predictions (4 correct), TAKE at $10.27 test USDC, 0.05 SOL bonus, base receipt. Episode 011 (final deployed binary) re-verified outsider privacy (null/null live -> readable after finalize), payout $40.71, bonus paid. Episode 013 was a full production no-wallet run on Vercel including audience prediction, timeout tick, TAKE $28.65, receipt and 12 tx rows. Episode 015 is the 58-second recorded demo run: audience OPEN prediction landed (1 sealed / 1 correct), contestant OPEN → next offer → TAKE $28.50, base receipt + 0.05 SOL bonus paid. Episode 016 production run covered the other terminal path: held lucky case 6, opened cases 1–5 across five offers, final non-lucky open triggered outcome 2 / payout kind 2 with ER payout $3.16 + 0.05 SOL bonus. Evidence: docs/evidence/prod-episodes.json and docs/evidence/prod-lucky-win.json; video: /demo/banker-demo.mp4. Final program upgrade slot 535682182; local/onchain binary hash matches; 7 Rust unit consistency tests pass.

Honest limits/cuts (full list in LIMITS.md and /rules#limits):
- Devnet only. Free entry. Sponsor-funded test-USDC prizes and devnet SOL have no cash value. No paid chance. Not affiliated with any TV format.
- Magic Actions commit+undelegate was cut because the SDK builder failed on this ER stack. ER finalize does the payout and permission flips; the base receipt is operator-attested (settlement_source=4), not an onchain Magic Action. Emergency recovery is admin_cancel_episode.
- Hydra crank, SessionTokenV2, separate Ephemeral AudienceRoom, Payments API, Magic Router, multi-asset Oracle catalog, leaderboard/clips/sponsor admin are not wired; no claims are made for them. Timeout uses client_tick; browser uses embedded devnet burner cookie + TEE auth; audience shares Episode+PredictionBox; direct devnet RPC.
- TEE privacy is hardware operator trust, not ZK. The operator admin key drives setup, offer nudges, finalization and emergency cancel; it cannot edit hidden cases, the offer formula, contestant choices, or pay arbitrary amounts.
- ER signatures are rollup signatures verified via TEE RPC, not Solana base transactions. Base transactions open on Solana Explorer. The proof page labels both.

Stack: Anchor 1.2.2 program + ephemeral-rollups-sdk 0.20.2 + pyth-solana-receiver-sdk 2.0.0; Next.js 16.5.0/React 19.3.1 app on Vercel; public repo includes as-built docs, evidence JSON, scripts and honest limits. Free devnet pilot; real-value prizes would need legal review and trustless settlement.
```

## 60-second pitch (for notes / Q&A)

- **What it is:** A live hidden-case game-show format native to MagicBlock: TEE-sealed cases, VRF shuffle, live-market-priced Banker, free sealed audience predictions, instant eSPL payout, public receipt.
- **Why it wins:** The format makes privacy, market data, randomness and fast settlement *the show itself* rather than badge integrations. A producer can't peek; the Banker can't be arbitrary; the audience plays along without paying; every claim has a transaction or evidence file.
- **What is real:** working devnet program + production app + fresh browser E2E + outsider privacy proof + reproducible scripts + honest limits.
- **Known gap we state first:** Magic Actions commit/undelegate was cut; base receipt is operator-attested; no Hydra/Session/Payments/Router/Ephemeral Accounts; TEE operator trust; devnet test value only.
- **Next 30 days (not built):** restore trustless settlement, sponsor pilot episodes, real wallet/session onboarding, multi-asset catalog, durable audience league, legal review for any real-value variant.

## Pre-submit verification (agent done / owner to confirm)

- [x] Live site public/incognito at desktop + mobile; no auth wall.
- [x] No-wallet flow works on production (episode 013).
- [x] Repo public with README first screen, LIMITS, PROOFS, live/proof/links after final push.
- [x] Program explorer address + base receipt + ER evidence + privacy evidence + deploy hash JSON.
- [x] `/rules` formula/curve/caps match deployed code; `/proofs` separates base vs ER and marks operator-attested/core cuts; `/judges` shows criteria map + honest 6-verified/6-cut MagicBlock matrix; `JUDGE-GUIDE.md`/`JUDGE-PROMPT.md` + `scripts/verify/verify-proofs.ts` pass 68/68 public checks (no admin key).
- [x] No secrets in repo; keys only Vercel Production env / ignored files.
- [ ] Owner fills real X/Telegram/team handles and verifies video plays incognito (or replaces with YouTube upload).
- [ ] Owner logs into Build portal, pastes fields, submits, saves confirmation screenshot/text.
- [ ] Owner rotates devnet admin/faucet keys after the event.
