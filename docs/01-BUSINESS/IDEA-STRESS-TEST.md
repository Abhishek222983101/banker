---
doc: idea-stress-test
status: filled
last_updated: 2026-12-21 20:45 UTC
truth: [CONFIRMED] sources in research bundle; scores are [ASSUMED] judgment
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# Is BANKER genuinely better than the field?

**Short answer.** On **ceiling**, yes: BANKER has the strongest combined score on the four things V11 judges and MagicBlock's own strategy reward — a format nobody in the 92-repo V11 sample has, immediate mass-market legibility, broadcast-grade showiness, and a coherent job for every MagicBlock primitive. On **risk-adjusted floor**, it is not automatically better: it has the highest execution variance in the top tier, and a broken all-primitive demo would lose to a complete, smaller build like Lemon Lot, Bagdraft or WickWar.

**Verdict:** Build **BANKER** *if and only if* the P0 spike gate passes. Approve it as the primary concept now; keep **Rip & Own** as a time-boxed fallback. Do not treat "mostly works" as passing: a game show must feel alive on the first run.

**Confidence:** high on the format gap and the all-primitive fit; medium on 13-hour execution; judgment scores below are explicitly `[ASSUMED]`, not measured outcomes.

---

## 1. What "better" has to mean here

V11 judges on **creativity, technical depth, and how compellingly a project showcases what is possible on Solana** (`[CONFIRMED]` event brief, research `01-EVENT.md`). The strongest V11 projects already meet a high bar on proof, no-wallet onboarding and 5+ primitives (`[OBSERVED]` 92-repo sample, `10-COMPETITOR-INTELLIGENCE.md`). "Better" therefore cannot mean "more features". It means better on the weighted criteria below.

| Criterion | Weight | Why it decides V11 |
|---|---:|---|
| Novelty + gap vs 92-repo field | 15% | A fourth pack-rip or fortieth price-direction game is invisible |
| Instant clarity / mass format | 15% | Judges get one scan; familiar format lowers explanation tax |
| Showiness / demo moment | 20% | "Wait, do that again" is what gets remembered and clipped |
| Technical depth + all-primitive coherence | 20% | MagicBlock wants a flag-bearer, not a checkbox integration |
| Product need / post-hackathon loop | 10% | Sponsored shows, audience return loop, Forge path |
| Risk-adjusted feasibility in ~13h | 15% | An unfinished idea scores zero; environment + stack risk |
| Verifiability / proof quality | 5% | Claims must open; but table stakes for the top teams |

**Scoring model:** each project 1–5 on each criterion; weighted sum out of 5. These are structured judgments from public repos/evidence and this build's machine-verified stack research, **not** judge predictions.

---

## 2. Head-to-head scorecard

| Project | Novelty | Clarity | Showiness | Tech depth | Product | Feasibility | Proof | Weighted | Main reason |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **BANKER** | **5** | **5** | **5** | **5** | **5** | 2.5 | **5** | **4.63** | Highest ceiling; only format with a job for the whole stack; hardest to ship |
| WickWar | 3.5 | 4 | 4.5 | 4.5 | 3.5 | 3.5 | 4.5 | **4.03** | Live mainnet stakes, real memecoins, measured Hydra ticks, strong fight UX |
| Menko | 4 | 4 | 3.5 | 4.5 | 3 | 4 | 4 | **3.90** | Strong spy-proof PER + card battle; crowded cards lane, no show layer |
| Bagdraft | 3.5 | 3.5 | 4 | 4.5 | 3.5 | 3.5 | 5 | **3.88** | Most complete V11 execution; official draft prompt + full tx table; crowded draft, no audience |
| Lemon Lot | 4 | 4 | 3.5 | 4 | 3 | 4 | 4.5 | **3.83** | Clear hidden-hand market, live Pyth, full proof; another hidden-hand game, no show |
| Exit Liquidity | 4 | 3 | 3.5 | 4.8 | 3 | 3.5 | 5 | **3.79** | Deepest verifier/privacy work; dense to explain, no stage/product loop |
| Tradeup | 3.5 | 4 | 3.5 | 4 | 3.5 | 4 | 4.5 | **3.70** | Real card ownership + VRF tiers + recompute proof; single-player machine |
| Dealt | 3.5 | 4 | 3.5 | 4 | 2.5 | 4 | 4.5 | **3.70** | Clean hidden-hands loop; price-direction adjacent, small product |
| Crackpot | 4 | 4.5 | 3 | 4 | 2.5 | 4 | 4.5 | **3.75** | Official idea #5 executed well; vault-guess niche, no audience |
| Crasho | 4.5 | 3.5 | 5 | 4.5 | 2.5 | 2 | 2 | **3.75** | Showy 3D heist + full stack; late build, proof/product unproven |
| LastCall | 4 | 4 | 3 | 3 | 3.5 | 3.5 | 4 | **3.48** | Crisp ER auction mechanic; ER-only, narrow collectible auction |

Sources: competitor profiles and repo evidence in `10-COMPETITOR-INTELLIGENCE.md`; field registry in its appendix. Bang-for-buck notes:
- BANKER's gap is not "we do hidden cases" — Crackpot and Menko already do sealed PER state well. The gap is **broadcast game-show format + live market Banker + audience + sponsor loop**, none of which appears in the 92-repo V11 sample.
- BANKER's **technical depth score assumes all primitive jobs are real**. If 4–5 of them are cut, its tech depth falls toward 4 and its weighted score falls toward ~4.2 — still top-tier, but no longer a category of one.
- WickWar, Bagdraft and Exit Liquidity are the threats most likely to beat an unfinished BANKER because their proofs are already concrete and their scope is narrower.

---

## 3. Why BANKER is stronger on the things that win

### 3.1 The format gap is real in the sampled field
The 92 repos systematically classified from Dec 1–21 split into ~39 price-direction/chart games, ~24 packs/cards/draft/auctions, ~11 hidden/social/heist games, 3 arcade, 1 original sim, 2 payments/infra and 10 unknown. **No game-show/broadcast format was found** (`[OBSERVED]` sample; not an official entry list). Closest neighbours:
- **Crackpot** — sealed secret row guessed by players; a vault puzzle, not a show.
- **Lemon Lot** — hidden used-car lots with swaps and price reveal; a market game, not a broadcast.
- **LastCall** — live auction with clock extension; a bidding mechanic, not a format.
- **Menko** — sealed card slams; a card battle, not a show.

BANKER is adjacent to the **validated hidden-information arms race** (PER is the strongest V11 technical signal) while owning a **consumer format** those projects do not have.

### 3.2 It is instantly legible without being a clone
A judge can understand the entire game in one sentence: "Six sealed cases, a Banker who makes offers priced from live markets, and an audience that predicts every decision." The rules are familiar enough to need no tutorial, but every familiar prop does real onchain work:
- sealed cases → no-member PER,
- deal → ER VRF with scoped callback,
- Banker offer → live ER Pricing Oracle + deterministic formula,
- instant moves → ER + SessionTokenV2,
- show clock → Hydra,
- payout → eSPL + base Magic Action receipt/bonus,
- audience predictions/reactions → PER prediction box + Ephemeral Accounts,
- zero-SOL start → Payments API,
- routing → Magic Router.

### 3.3 Showiness is structural, not decoration
The show *is* the product: six sculpted cases, a named Banker, an offer board that moves with markets, slow-mo reveals, audience prediction chips flipping, and a receipt stamp at the end. That makes the 90-second demo inherently edit-friendly. Bunker/Menlo-style flat products can be excellent games but rarely produce a clip that reads without narration. BANKER produces one from the first case open.

### 3.4 It answers "why does MagicBlock need this?"
MagicBlock's public position is the engine for Entertainment Finance: real-time, fairness, privacy, free transactions on Solana. BANKER is a **flagship format** that exercises the whole stack in one repeatable 2–3 minute episode and is fundable as a live show network:
- sponsors fund branded prize cases,
- free audience predictions build a season leaderboard,
- clips distribute the show,
- contestants qualify by free skill challenge (no paid chance),
- episodes repeat weekly and create recurring ER/VRF/PER/USDC flow.

This is stronger than a one-off game because it can become a Forge/startup wedge, not just a hackathon repo.

### 3.5 The all-primitive integration is coherent, not a checklist
Every primitive has a **named job** in one episode and produces a visible artifact on `/proofs` (see `13-BANKER-ARCHITECTURE-AND-BUILD.md` §2 and `docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md`). Compare with the best V11 teams: Exit Liquidity, Bagdraft and WickWar run 5–8 surfaces well; none runs a broadcast layer. BANKER's risk is breadth, not coherence.

---

## 4. Where BANKER is genuinely worse

| Weakness | Why it matters | Mitigation / kill criterion |
|---|---|---|
| **Execution variance** | 9 spike gates + all-primitive wiring + broadcast UI in ~13h is the largest scope in the field. A missing payout or privacy hole is fatal. | P0 gate before show logic; phased P1–P4; explicit cut order; pivot to Rip & Own if core gates fail in ~2.5h. |
| **Hidden-state overlap** | Judges may think "another PER guessing game" if the pitch leads with secrecy. | Lead with **live game show + Banker is the market + audience plays along**; privacy is the mechanism proof, not the whole identity. |
| **PER trust ceiling** | PER is TEE (Intel TDX), not ZK. Operator trust assumption must be stated honestly. | Publish TEE threat model, outsider test with fresh key, no "trustless privacy" overclaim. |
| **Offer curve can be boring or exploitable** | If early offers are too high → always take; if too low → always open; if formula leaks value or exceeds liability → unfair/insolvent. | Simulate 10k shows before code; tune factor curve; cap offer ≤ vault liability; show live USD values only after reveal or aggregate expected value without leaking per-case contents. |
| **Audience cold start** | A live show with no audience is just a single-player clicker; judges may see bot seats. | Open audience link, no-wallet join, 3 bots labelled `BOT`; prediction UI works at n=0 with honest counts; record a real human + bot audience in the demo. |
| **Regulatory / IP perception** | Game shows + prizes + chance can look like gambling or a TV clone. | Free entry, sponsor-funded prizes, skill qualification, devnet test USDC, no cash value; original name/BANKER branding, no "Deal or No Deal" marks; legal review only if ever real-money. |
| **No-wallet technical friction** | Burner key + faucet + TEE token + session key + eSPL accounts can break in incognito. | Single client bootstrap, server faucet rate-limited, magic link audience join, no wallet extension required, preflight test at 390/1440; fresh incognito as P2 gate. |
| **Time** | Any slip moves the finish line closer to the 10:00 UTC hard deadline. | Target submit 08:00–08:30 UTC; P3 proof + P4 video are not optional; cut features, never cut proof or core loop. |
| **Front-end visuals** | A half-styled "dashboard" would destroy the show premise. | Neutral Bunker shell + one deep stage moment; use 21st parts re-tokened; stage CSS/Canvas, no 3D engine; polish via skills + screenshots. |

**Failure modes and response:**
1. **Spike fails on PER/TEE or VRF/Oracle on TEE** → pivot to simpler all-primitive subset or Rip & Own; do not fake privacy.
2. **Spike passes but P1 overruns by >1.5h** → cut stretch primitives in the documented order (Hydra/Magic Action etc.) and ship a complete fewer-primitive show. Note cuts in `LIMITS.md`.
3. **Offer math fails simulation** → simplify to fixed-quantity case catalog with Oracle valuation and a conservative factor curve; keep Oracle load-bearing via live USD valuation, not the decision rule.
4. **Stage UI not cohesive at P2 gate** → freeze features and spend the reserved polish hour; the stage must look like a show, not atable.

---

## 5. Competitive objections a judge may raise — and the answer

| Objection | Honest answer + proof to show |
|---|---|
| "Isn't this just Crackpot/Lemon Lot with briefcases?" | Those are sealed-secret games; BANKER is a repeatable live show with algorithmic market offers, audience predictions and sponsor prizes. Proof: same-secret different product; watch the 90s episode. |
| "Why not a normal web app with hidden cases in a database?" | A database requires trusting the producer; onchain cases need PER/TEE, fast decisions need ER, fair assignment needs VRF, live offers need Oracle, payouts need eSPL/Actions. Proof: try-to-peek test + tx receipts. |
| "Is the audience fake?" | Bots are labelled `BOT`; human join link; show real counts and prediction receipts; empty state is honest. Proof: audience prediction txs + leaderboard. |
| "Is this gambling?" | Devnet pilot; free entry, sponsor-funded prizes, skill qualification, no cash value. Proof: `/rules`, `LIMITS.md`, footer. |
| "Do all those primitives actually matter?" | Every row in the integration map names what breaks without it and links a signature/test. Proof: `/proofs` verified count. |
| "Vaporware?" | One live devnet episode from fresh browser, tx signatures, fallback paths, recorded demo, public repo. Proof: `/proofs`, README first screen. |
| "Gaming the sponsor?" | It is a flagship use of MagicBlock's own strategic thesis (Entertainment Finance) and all its products; honest limits, real sponsor model. |

---

## 6. Decision rule

**Approve BANKER now** (at ~20:45 UTC, 12/21) and enter P0. The decision is reversible only on evidence, not vibes.

- **Go:** P0 spike gate passes its five hard gates (delegation/ER write; PER no-member hidden from fresh outsider; VRF ER request/callback on TEE; Oracle feed validated on TEE; eSPL payout transfer) inside ~2.5h, and the show/offer simulation is viable.
- **Conditional-go with cuts:** hard gates pass but stretch primitives (Hydra crank, Magic Action, SessionTokenV2, Ephemeral Account, Payments API) fail/slow → continue BANKER with the documented cuts, label honestly, and keep the core loop robust.
- **Pivot:** any hard gate fails or P1 vertical slice is not on devnet by the P1 deadline → switch to **Rip & Own** (official Draft night + owned cards + sell floor), reusing the same vault/ER/VRF/Oracle/UI shell work where possible.
- **Do not:** burn hours on a dead integration, fake hidden privacy, or submit without a fresh end-to-end episode and working proof links.

**Question to owner (Q-001):** approve BUILD **BANKER** under these rules, or override with Rip & Own. Default agent recommendation: **approve BANKER**.

---

## 7. Sources

- V11 field, 92-repo registry, 20 deep profiles, bias history, Forge/Colosseum benchmarks: `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/10-COMPETITOR-INTELLIGENCE.md`.
- 606-winner playbook, Ambition Prompt, Bankroll lessons: `11-HACKATHON-WINNER-PLAYBOOK.md`.
- 12 concept scores, BANKER thesis: `12-AMBITION-AND-CONCEPTS.md`.
- BANKER rules, primitive map, accounts, routing, UI, phases, cuts: `13-BANKER-ARCHITECTURE-AND-BUILD.md`.
- Verified stack / traps: `04-TECH-STACK.md`, `05-PATTERNS-GOTCHAS.md`, workspace `docs/03-SYSTEM/INTEGRATIONS.md`.
