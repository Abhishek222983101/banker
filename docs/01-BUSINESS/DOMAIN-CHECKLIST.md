---
doc: domain-checklist
status: filled
last_updated: 2026-12-21 21:14 UTC
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# DOMAIN-CHECKLIST — MagicBlock Blitz v11 / BANKER

Use before P0, each phase gate, and submit. Tick only what is true with an opening artifact. `[CONFIRMED]` event/owner facts; `[OBSERVED]` verified; `[ASSUMED]` pending.

## Event eligibility & submission
- [ ] Must integrate MagicBlock **ER or VRF** — BANKER hard-loads **ER + VRF + PER + Oracle + eSPL** minimum (`[CONFIRMED]`; proof in P0/P1).
- [ ] Devnet only (`[DECISION] D-002`); no mainnet funds unless owner confirms cluster/funds/review time.
- [ ] Free entry / no paid chance / sponsor-funded prizes / test USDC no cash value / skill qualification (`[DECISION] D-006 if BANKER`; rules/UX copy).
- [ ] Original name/branding; no TV trademark ("Deal or No Deal", etc.).
- [ ] Live website URL, public GitHub repo, pitch/demo video URL, explorer integration proof (program ID + real integration tx) (`[CONFIRMED]` form).
- [ ] Program ID + real fee vault/relayer/app wallet addresses included as on-chain addresses only if real (ordinary transfers don't count).
- [ ] ≤3 categories, real team Telegram handles, X handle, login tested; submit target 08:00–08:30 UTC, hard 10:00 UTC.
- [ ] Incognito check of live site/video/repo/proof at 390/1440 after submit.

## Product rules & fairness (PRD)
- [ ] Six cases, one lucky case, one contestant, 16 prediction seats (labelled); 5 offer rounds (`[ASSUMED Q-005]` pending sim/owner).
- [ ] Free lobby qualification; contestant never pays to enter; no house edge/wager framing.
- [ ] Sponsor catalog fixed before open; VRF assigns mapping; no admin mutation after deal.
- [ ] Banker offer deterministic from hidden case values + live Oracle + public curve + caps; fail closed on stale/invalid feed.
- [ ] TAKE/OPEN with timeout auto-open default; TAKE or last-case lucky win only terminal paths.
- [ ] eSPL/test-USDC payout once; House liability locked/solvency checked; base receipt + SOL bonus once via action/fallback.
- [ ] Abort/refund path permissionless, no payout, no stuck state.
- [ ] Audience predictions free, sealed before decision, one per seat/pubkey/round, revealed correctness after decision; bots labelled; points non-financial.
- [ ] TEE trust assumption in LIMITS; no "trustless/private ZK" overclaim; test-USDC no cash value visible.
- [ ] Every claimed primitive has a real job/proof or honest cut label; no fake "all integrated".

## Design domain (owner confirmed shell; BANKER proposal)
- [ ] Neutral light shell `#fafafa`/white, hairlines, corner brackets, fonts Allo + Instrument Serif + IBM Plex Mono; no purple/gradients/glows/emoji/fake stats; no casino clichés; no TV marks.
- [ ] One rich stage moment (deep baize/cream/brass, flat, not gradient); accent emerald <5% outside stage; Q-004 approval pending.
- [ ] Four number kinds distinct: Market/Offer/Sealed/Paid; tags live/replay/demo/stale/cut/BOT/DEVNET.
- [ ] One filled primary button per screen; 44–48px targets (56px stage decisions); focus ring, WCAG AA, axe 0 serious/critical, reduced motion; 390/1440 screenshots.
- [ ] 21st components adapted/re-tokened (no stock look); licences checked before publish; visible attribution links; no key values logged.

## Technical / security domain
- [ ] Anchor 1.0.2 + SDK 0.18.2/0.18.3 pins; all episode accounts on one TEE validator; `#[ephemeral]`/`MagicIntentBundleBuilder`; no stale docs APIs (PER `ACLseo…`, scoped VRF, Oracle ER copy/key/owner/exponent/freshness).
- [ ] No-member PER `is_private:true, members:[]` before terminal; flip public before commit; outsider/host/contestant reads null; no private plaintext commit before flip.
- [ ] VRF nonce correlation/scoped callback/no reroll; Oracle sanity/exponent `[VERIFY]`/stale fail closed; Hydra auth or honest cut/fallback; action escrow auth + fallback.
- [ ] Contestant/audience auth + SessionTokenV2 scope; admin can't read cases/change offer/pay arbitrary; HouseVault only program CPI; conservation to last unit; double-pay/precision/rounding tests.
- [ ] Secrets never in code/logs/docs/client/git; env names only `.env.example`; devnet guard on server; faucet caps; no paid API in dev/test loops.
- [ ] No wallet extension needed for full episode/audience; faucet/burner works incognito; every error has retry/honest state.
- [ ] Proof wall generated from evidence; all links open; cuts in LIMITS; independent verifier; second fresh E2E at P3.3.
- [ ] No AI attribution in UI/README credits/commit trailers unless owner says; owner GitHub noreply identity set before commits.

## Handoff / truth discipline
- [ ] `CURRENT-STATE` says real vs planned vs cut vs unverified; `DECISIONS` has reversals; `OPEN-QUESTIONS` up to date; `CHANGELOG` user-visible; `SESSION-LOG` + `state.json` updated end of session.
- [ ] Never edit `docs/05-SESSIONS/PROMPT-LOG.md`; never mark done when mocked/untested; no fabricated signatures/numbers/testimonials.
- [ ] Deadline buffer: P4 submit by 08:00–08:30 UTC; hard 10:00 UTC untouched.

## Current checkpoint (2026-12-21 21:14 UTC)
- Docs/research/setup/mirror/21st fetched: done.
- **Unchecked (not built):** all app/program/deploy/proof/video/submission items above; owner Q-001/Q-002/Q-003/Q-004/Q-005/Q-007; P0 spikes; simulation; UI validation.
- **Next checklist use:** P0.0 owner gates → P0.2 spike gate → P0.3 config freeze → P1/P2/P3/P4 gates.
