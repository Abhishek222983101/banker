---
doc: open-questions
status: filled
last_updated: 2026-12-21 21:10 UTC
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# OPEN-QUESTIONS

| ID | Question | Why it matters | Owner | Needed by | Status |
|---|---|---|---|---|---|
| Q-001 | **Confirm concept: BANKER (primary, live onchain game show with all MagicBlock primitives) OR Rip & Own (safer official Draft night + owned cards + sell floor) OR other?** | Blocks all app code; docs are frozen-if-approved and ready | Owner | **Immediate (now)** | **OPEN — docs complete; agent recommends BANKER conditional on P0 hard gates** |
| Q-002 | Which X account, Telegram, GitHub repo/org, and devnet deploy wallet will submit/deploy? Is Build login (wallet + Telegram) working? | Login failure at deadline is fatal; repo/addresses/X leaderboard use this | Owner | P0.0 first 15 min | OPEN |
| Q-003 | Where will the app be hosted (Vercel via web/GitHub import, other)? | Form requires live website; Vercel CLI missing; primary = GitHub import | Owner | P0.0/P0.1 | OPEN |
| Q-004 | Final project name (BANKER vs CASE NINE / THE OFFER / BANKER'S CALL / OPEN CASE), emerald/baize/brass accent approval, team handles? | Branding + README + form + UI tokens | Owner | P0.0 (name) / P2.1 (tokens) | OPEN — docs use BANKER + emerald proposal `[ASSUMED]`; Bunker-shell/fonts/no-gradient confirmed |
| Q-005 | If BANKER: confirm 6 cases, test-USDC sponsor bankroll (example 100 test USDC caps), factor curve `[6000,7200,8200,9000,9600]`, 0.05 SOL champion bonus, 1 contestant + 16 prediction seats, no paid entry | Changes program config, vault, UI copy | Agent simulates P0.3; owner confirms | P0.3 | OPEN — defaults documented in PRD/DATA-MODEL/SYSTEM-ARCH; tune after simulation |
| Q-006 | If BANKER: which all-primitive integrations are non-negotiable vs cut-if-behind (default cut order in BUILD-PLAN/SYSTEM-ARCH; never cut hidden cases/VRF/Oracle offer/eSPL payout/proof) | Time risk vs "integrate everything" ambition | Owner/agent | P0.3 | OPEN — default cut order documented |
| Q-007 | If BANKER: devnet test USDC mint source/faucet + confirm Payments API gasless eligibility; fallback funded burner/server faucet | Affects zero-SOL onboarding and eSPL flow | Agent spikes in P0; owner approves token mint if needed | P0.2/P0.3 | OPEN |
| Q-008 | Any prior code/work reused or cross-submission to CoinGecko Long Tail? Disclose provenance | Avoid provenance problems | Owner | Before submit (P4.2) | OPEN — agent expects none; research docs only |
| Q-009 | Approve D-011 architecture refinements (one CaseBook/PredictionBox, single active House episode delegated to TEE, server setup-only, abort release semantics) and design D-008? | Freeze architecture/config for P0/P1; reduces ambiguity | Owner | With Q-001/P0.3 | OPEN — `[ASSUMED]`; may be implicitly accepted if owner says "build BANKER now" |

## Defaults if owner says "just build" / no answer beyond Q-001
- Q-002/Q-003: owner must still provide login/repo/wallet/host; agent cannot invent. If Build login blocks only, build and retry; do not fake submission.
- Q-004: BANKER + emerald/baize/brass tokens; team handles = owner's known GitHub/X from owner; do not invent.
- Q-005: 6 cases, caps sum 100 test USDC, curve `[6000,7200,8200,9000,9600]`, 0.05 SOL bonus, 16 prediction seats, 5 offer rounds, 1 active House episode — tuned by P0.3 simulation and updated everywhere.
- Q-006: all-primitive MVP per cut order; cuts labelled in `LIMITS.md` + `/proofs`.
- Q-007: spike Payments API; if not eligible cut honestly; mint throwaway 6-decimal devnet test mint if no canonical faucet; faucet with server key + caps.
- Q-008: no prior app code; only research docs; disclose AI assistance if required by event rules (not in UI credits).
- Q-009: accept D-011 if P0/P1 gates pass; any reversal recorded in DECISIONS + LIMITS.

## Resolution log
- 2026-12-21 21:10 UTC: no answers yet; docs prepared to unblock immediate P0 on owner confirmation.

## Known unverified items to close (also TRD §13)
Exact installed SDK 0.18.2/0.18.3 API names; multi-asset feed IDs/exponents (fallback SOL-only); test-USDC mint/decimals/faucet/Payments eligibility; TEE auth challenge flow/latency; eSPL HouseVault delegation/payout flow; PredictionBox/Episode commit sizes; Hydra slot↔wall-clock calibration; Vercel/GitHub/deploy wallet/Build login; Node22 tool compatibility; 21st licences before publish.

## Resolution log — final build (2026-12-22)
- **Q-001 resolved:** owner delegated full concept choice and execution; BANKER built.
- **Q-002/Q-003 resolved for build:** repo `Abhishek222983101/banker`, Vercel project `banker-web`, live URL `https://banker-web-beryl.vercel.app`; deploy wallet default key. Build portal login/submission, X handle, Telegram, and team-member handles remain **owner-side at submit**; do not invent.
- **Q-004 resolved:** name `BANKER`; emerald/baize/brass tokens and Bunker-family shell shipped.
- **Q-005/Q-009 resolved as built:** 6 cases, caps sum 100 test USDC, 0.05 SOL bonus, 16 seats, 5 rounds, single active episode, actual curve 96→60% as cases open (D-014); House base-only, Episode/CaseBook/PredictionBox delegated.
- **Q-006 resolved:** cuts documented in `LIMITS.md` (Magic Actions, Hydra, SessionTokenV2, Ephemeral AudienceRoom, Payments API, Router, multi-asset Oracle, leaderboard, durable sig storage).
- **Q-007 resolved:** our own 6-decimal test-USDC mint; server faucet + embedded burner; Payments API not used.
- **Q-008:** no prior app code/cross-submission; research docs + owner reference prototypes/21st components credited.
- Build login check still not performed by agent (no credentials supplied); owner must log in and submit. Demo video + submission draft provided in `docs/04-DELIVERY/SUBMISSION-FINAL.md`.
