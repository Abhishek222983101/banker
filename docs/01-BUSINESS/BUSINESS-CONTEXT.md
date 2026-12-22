---
doc: business-context
status: filled
last_updated: 2026-12-21 21:14 UTC
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# BUSINESS-CONTEXT — MagicBlock Blitz v11 / BANKER

> Business/event context pointer + short version. Full sourced context: `DEEP-CONTEXT.md`, research bundle `01-EVENT.md`, `10-COMPETITOR-INTELLIGENCE.md`, `11-HACKATHON-WINNER-PLAYBOOK.md`, `12-AMBITION-AND-CONCEPTS.md`. Product requirements: `02-PRODUCT/PRD.md`. Verdict: `01-BUSINESS/IDEA-STRESS-TEST.md`.

## Event
- **Solana Blitz v11 — "Play the Market" (Entertainment Finance)**, MagicBlock, online 15–22 Dec 2026. **Hard deadline 2026-12-22 10:00 UTC** (15:30 IST); internal submit **08:00–08:30 UTC**. Build portal event 18, stage blitz.
- **Prizes:** $500 / $250 / $150 / $100 (Wizardio's Choice) USDC. No tracks/partner prizes beyond main.
- **Eligibility:** must integrate MagicBlock **Ephemeral Rollup or VRF**; BANKER targets ER+VRF minimum plus all stack. Judging: creativity, technical depth, how compellingly it showcases what's possible on Solana.
- **Form:** live website, public GitHub repo, pitch/demo URL, explorer integration proof; optional on-chain addresses (program ID/fee vault/relayer — ordinary transfers don't count); ≤3 categories; team Telegram handles; X handle.
- **Theme:** real ownership with game mechanics on top — trade, collect, compete, win assets you own, in fun apps.
- **V10 benchmark:** PNL Royale (1st, PER hidden positions/VRF/cranks/USDC/mainnet), BlowUp (2nd, 3D hot potato ER+VRF), Mid-Rip (3rd, pack rip), ripStokx (Wizardio). Pattern: complete live app + load-bearing primitives + showy hero moment + verified proof + honest limits.

## Opportunity (as of 2026-12-21)
- 92 systematic V11 need finds (not official count) / 276 Luma going: ~39 price-direction/chart, ~24 pack/card/draft/auction, ~11 hidden/social/heist, 3 arcade, 1 original sim, 2 infra, 10 unknown; **no game-show format found**.
- Strongest V11 threats: Exit Liquidity, Lemon Lot, Bagdraft, WickWar, Dealt, Crackpot, Menko, JeanLuka Candle Clash, Tradeup, LastCall, Bluffex, The Insider, SealedArena, LineFi, Crasho, TapMaybe.
- Honest bias: repeat winners/partners/pre-existing products are real, but unknown fresh teams win (BlitzMine V7, BlowUp/PNL Royale V10); beat by product completeness + all-primitive execution + showiness + proof.
- MagicBlock strategic direction: **engine for Entertainment Finance** — real-time, fairness, privacy, free transactions on Solana; open categories include prediction/social trading/skill games with prize pools/everyday payments with chance; all-primitive architecture taught in Bankroll write-up. Consumer proof: Flash Trade ~$300M volume, Slimecoin 150k matches, JungleFun 519 SOL day one, 425k+ ER sessions; Forge/ecosystem winners (bye.fun, One Arena, PolyStation, Setup Rush).

## BANKER business model
- Sponsor-funded branded cases/episodes + clips/audience distribution; free audience predictions + season Champion Points; contestant qualifies free via skill question; no paid chance/house edge; devnet test USDC only with no cash value.
- Post-hackathon path: sponsor pilot episodes, audience league, creator-hosted shows, multi-asset/NFT prizes, mainnet/legal review — roadmap only, not built/traction.
- Why MagicBlock needs it: a flagship consumer format that exercises ER, PER/TEE, VRF, Pricing Oracle, eSPL, Payments API, Session Keys, Hydra, Magic Actions, Ephemeral Accounts, Magic Router in one repeatable 2–3 minute episode.

## Position and status
- Working name **BANKER** (alternatives CASE NINE / THE OFFER / BANKER'S CALL / OPEN CASE); tagline "Six cases. The Banker is the market." Original hidden-case game-show format; avoid TV trademarks.
- Docs complete, **Q-001 owner approval pending**; no app code/deploy/live/proof/video/submission yet. Next: P0.0 setup + P0.2 hard spike gate; pivot Rip & Own if gates fail.
