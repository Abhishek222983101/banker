---
doc: start-here
status: final
last_updated: 2026-12-22 05:50 UTC
---
# BANKER — start here

**BANKER** — a live onchain game show built for **Solana Blitz v11 — Play the Market**, on MagicBlock. Devnet only. Free entry. Test prizes have no cash value.

## Live

| | |
|---|---|
| App | https://banker-web-beryl.vercel.app |
| Play | https://banker-web-beryl.vercel.app/play |
| Judge room | https://banker-web-beryl.vercel.app/judges |
| Proof wall | https://banker-web-beryl.vercel.app/proofs |
| Rules & scope | https://banker-web-beryl.vercel.app/rules |
| Demo film | `https://banker-web-beryl.vercel.app/demo/banker-demo.mp4` · `docs/demo/banker-demo.mp4` (2:57, voiced + captioned + scored) |
| Repo | https://github.com/Abhishek222983101/banker |
| Program (devnet) | `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` · slot `535770992` · hash `b77cef8b782f9408…` |

## Read in this order

1. **`judge/README.md`** — the dossier for judges/agents: live links, 90-second path, one-command verifier, stack matrix, proof assets, business angle.
2. **`README.md`** — public front door: idea, play flow, stack, proof summary, business angle, commands.
3. **`JUDGE-GUIDE.md`** + **`JUDGE-PROMPT.md`** — criteria → proof map, live stack verification, copy-paste skeptical reviewer prompt.
4. **`PROOFS.md`** + **`LIMITS.md`** — evidence index, reproduction commands, pilot scope & trust notes.
5. **`docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md`** — exact architecture, API flow, constants, deployment notes.
6. **`docs/04-DELIVERY/CURRENT-STATE.md`** · **`SUBMISSION-FINAL.md`** · **`docs/06-HANDOFF/HANDOFF.md`** · **`CHANGELOG.md`**.
7. **`video/README.md`** — storyboard, voiceover script, audio/score, render/QA pipeline. **`judge/manifest.json`** — machine-readable claims/evidence/commands.

## What is live

- **Program:** Anchor 1.2.2 + ephemeral-rollups-sdk 0.20.2 + pyth-solana-receiver-sdk 2.0.0; base `House`/`BonusVault`, TEE `Episode`/`CaseBook`/`PredictionBox`, base `EpisodeReceipt`. 7 Rust unit tests pass.
- **MagicBlock stack live in this build:** Ephemeral Rollup, Private ER/TEE, Ephemeral Permissions, VRF, Pricing Oracle, eSPL/test USDC, **Magic Actions** (`finalize` → `commit_and_undelegate` + post-undelegate `record_episode` base receipt/bonus, episode 021 source 1), **Magic Router** (live JSON-RPC route discovery at `/api/router` + judge room), **Payments API** (live health/balance/delegation check at `/api/payments` + judge room), permissionless timeout fallback, emergency recovery.
- **App (`apps/web`):** Next.js 16.5 / React 19.3; Instrument Serif + Instrument Sans + IBM Plex Mono; daylight studio shell + baize/brass stage with auto-dealing VRF replay, interactive 4-beat story, real product gallery, `/play`, `/episode/[id]`, `/episode/[id]/watch`, `/proofs`, `/judges`, `/rules`; no wallet extension for onboarding.
- **Evidence:** canonical episode 007 (7 base txs + 16 ER sigs); privacy probe episode 011 (outsider `null/null` live → readable after finalize); production Vercel runs 013/015/016/017/018 (TAKE + timeout + audience + lucky-case win + UI re-tests); **Magic Action runs episode 021 + production Vercel episode 022** (base tx `B6K1ngJy…` / `5mMnrr48…`, receipt source 1, 3 undelegations, 2.839s finalize); deploy hash/slot JSON; 7 Rust tests; 98s voiced demo.
- **Verifier:** `node --import tsx scripts/verify/verify-proofs.ts` → **74/74 required checks passed** (no admin key, no writes).
- **Owner-only remaining:** Build portal login (wallet + Telegram/OTP), real X/Telegram/team handles, final submit + confirmation, post-event key rotation.
