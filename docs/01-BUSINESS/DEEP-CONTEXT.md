---
doc: deep-context
status: filled
last_updated: 2026-12-21 18:40 UTC
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# DEEP-CONTEXT — MagicBlock Solana Blitz v11

Full sourced copy: `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/01-EVENT.md` and sibling files. Below is the condensed project context.

## Event [CONFIRMED]
- **Solana Blitz v11**, theme **Play the Market** (Entertainment Finance), MagicBlock, online 15–22 Dec 2026.
- **Hard deadline 2026-12-22 10:00 UTC** (15:30 IST / 05:00 EST). Build portal event id `18`, stage `blitz`.
- **Prizes: $500 / $250 / $150 / $100 USDC** (Wizardio's Choice). No tracks/partner prizes.
- **Eligibility:** every submission must integrate MagicBlock's **Ephemeral Rollup or VRF**.
- **Judging:** creativity, technical depth, how compellingly it showcases what's possible on Solana.
- **Form requires:** project name, description, website, accessible GitHub repo, pitch/demo URL, explorer integration proof; optional on-chain addresses (program/relayer/fee vault — ordinary transfers don't count), up to 3 categories, team Telegram handles, additional info, X handle.
- Cross-submission to CoinGecko Long Tail is explicitly allowed if theme + MagicBlock stack fit.
- Solo or team; register on Luma; submit on Build (wallet + Telegram login).

## Theme [CONFIRMED]
"Real ownership with game mechanics on top. Users trade, collect, compete and win assets they actually own, in apps that are fun to use."

## Benchmark [CONFIRMED + analysis]
V10 had 102 projects. Winners: **PNL Royale** (trading battle royale; PER hidden positions, crank cuts, VRF storms, USDC, mainnet), **BlowUp** (3D hot-potato, ER+VRF), **Mid-Rip** (pack rip with falling-price sealed rest), **ripStokx** (tokenized-stock packs). Pattern: complete live app + every primitive load-bearing + strong visual hero moment + verifiable proof/measured numbers + honest limits.

## V11 field [OBSERVED sample, 2026-12-21]
- 90 GitHub repos mentioning "Blitz v11" in README created since Dec 1 (not official count); 276 Luma registrations; likely 100+ entries.
- Saturated: 60s SOL/BTC up-down/long-short, chart-drawing/prediction, pack rips/battles, hidden-hand trading games.
- Thin: Draft night (Bagdraft strong; no keep/sell market), Vault heist (Crackpot strong), original market mechanisms (bank run/IPO/all-pay auction).
- Top-quality bar: Exit Liquidity, Lemon Lot, Bagdraft, WickWar, Dealt, Crackpot, Menko, JeanLuka Candle Clash, Tradeup, LastCall, Bluffex, The Insider, SealedArena, LineFi, Kerbgate, Sushi Sabotage.
- Full detail: research bundle `03-V11-FIELD-AND-GAPS.md`.

## Deep research round 2 (2026-12-21 ~19:00–19:40 UTC) [CONFIRMED/analysis]
- Read owner links: Felix Rieseberg **Ambition Prompt** (Speed/Altitude/Depth/Range, four-part depth prompt) and Ved Thakar **Hackathon Winners Playbook** (606 winning projects, 18 hackathons; 2026 meta: agents 31%, voice 22%, hardware 13% but 1/3 grand prizes, 3D 21%, "X for Y" one-liners, sponsor-first). Full texts saved in research `raw/playbook/`.
- Read MagicBlock strategic sources: Oct 28 "Entertainment Finance is already running on MagicBlock" ($300M Flash Trade volume, 150k Slimecoin matches, 519 SOL JungleFun day one, 425k+ ER sessions; open areas: prediction markets, social trading, trading competitions, skill games with prize pools, BNPM), Nov/Aug recaps, Dec 1 **Bankroll** all-in-one build (ER + Ephemeral Accounts + VRF + eSPL + Payments API), Solana RFS Entertainment Finance brief, Colosseum World's Fair/Frontier winners, Solana Mobile CLOCK IN, MagicBlock Forge/ecosystem apps.
- Built **competitor intelligence**: honest MagicBlock bias/repeat-winner/partner evidence (Priyanshu/devsh_/lisabeyy repeats; Loofta/OOBE/Alerith/CapturGO pre-existing/partners) + fresh unknown winners (BlitzMine V7, BlowUp/PNL Royale V10) → bias real but not closed; beat with product completeness + all primitives + showiness + proof.
- Systematic V11 registry: **92 repos** (90 README hits + 2) classified: 39 price-direction/chart, 24 packs/cards/draft/auctions, 11 hidden/social/heist, 3 arcade, 1 original sim, 10 unknown; **0 game-show format found**.
- Scored 12 high-ambition concepts. **Primary pick: BANKER** — live onchain game show ("Deal or No Deal for real onchain prizes: hidden cases in PER/TEE, Banker offers from live Oracle markets, audience predictions, real eSPL payouts, Hydra clock, Magic Actions, Ephemeral Accounts, Session Keys, Payments API, Router"). All primitives load-bearing; showy; product model = sponsor-funded live show network; no V11 direct clone.
- Fallbacks: **Rip & Own** (official Draft night + owned cards + sell floor), **The Break** (live group-break show for tokenized cards), **Bank Run** (hidden RUN/STAY wildcard).
- Full architecture/build plan: research `13-BANKER-ARCHITECTURE-AND-BUILD.md`. No app code yet; awaiting Q-001 confirmation.

## Recommendation [DECISION PENDING]
Primary: **BANKER** (see above). Fallback 1: **Rip & Own**. Fallback 2: **The Break**. Wildcard: **Bank Run**.

No app code until owner confirms the idea and first workflow.
