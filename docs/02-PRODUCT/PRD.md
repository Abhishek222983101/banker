---
doc: prd
status: filled
last_updated: 2026-12-21 20:50 UTC
canonical_concept: BANKER
decision: Q-001 pending owner; all rules below are frozen-if-approved
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# PRD — BANKER

> **Six Documents #1.** Product requirements for a live, onchain game show. Technical contracts live in `docs/03-SYSTEM/TRD.md`; screen paths in `docs/02-PRODUCT/APP-FLOW.md`; implementation sequence in `docs/04-DELIVERY/BUILD-PLAN.md`.
>
> **Truth labels:** `[CONFIRMED]` from owner/event/verified sources · `[OBSERVED]` in live sources or machine checks · `[ASSUMED]` agent inference awaiting owner/simulation · `[UNKNOWN]` open question. Numbers marked `[ASSUMED]` are proposals, not launch claims. Read `IDEA-STRESS-TEST.md` for why this concept beats the field only if the P0 gate passes.

## 1. Product name and one-sentence idea

**BANKER** (working name; owner may choose CASE NINE / THE OFFER / BANKER'S CALL / OPEN CASE — Q-004).

> **BANKER is a live onchain game show where a contestant opens hidden prize cases to beat a Banker whose offers are priced from live markets — and the audience predicts every decision from their phones.**

**Tagline:** *Deal or No Deal for real onchain prizes. The Banker is the market. The cases are sealed in a TEE. The audience plays along.*

*(For public copy after legal/IP review, avoid naming any trademarked TV format. "Hidden-case Banker show" is the generic category.)*

**Product category:** live interactive game show / Entertainment Finance consumer format. **MVP surface:** one polished devnet episode + audience view + proof wall + landing. **Post-hackathon path:** sponsor-funded live show network with weekly episodes, season leaderboard, clips, branded cases, creator-hosted shows.

## 2. Target users

| User | Who they are | What they need | Job to be done |
|---|---|---|---|
| **Contestant** (primary player) | Crypto-native viewer or curious newcomer; phone browser, no wallet extension required | A fair, tense 2–3 minute game with instant moves and a real prize they can keep | "Let me beat the Banker with my own decisions — and trust that nobody peeked." |
| **Audience member** | Viewer with a phone and the episode link; may know nothing about Solana | Watch live, predict each TAKE/OPEN free, react, climb a season leaderboard | "Let me play along from my seat without paying or installing anything." |
| **Sponsor / show operator** | Protocol, tokenized-asset issuer, collector brand, creator host | Fund a branded prize case/episode, get measurable attention, clips, audience participation | "Give me a live format my brand can own that produces clips and real onchain usage." |
| **Judge / verifier** | Hackathon judge or skeptical user with 3 minutes | See the demo moment, try it in incognito, verify every claim opens | "Show me the show actually works and that no one can cheat it." |
| **Developer / future operator** | MagicBlock ecosystem dev, Forge applicant, creator-host | A clear architecture and proof that the stack can run a flagship consumer format | "Can I run or extend my own episode on this engine?" |

## 3. Problem and current workaround

**Problem.**
- A TV hidden-case game show only works because a **producer** seals the cases. Onchain games have no trusted producer: putting contents in a normal account lets the contestant, host or audience read them; putting them in a backend database means trusting the operator.
- A **Banker** on TV is an arbitrary producer's number. Onchain, a fair, live, market-linked offer needs a price feed read inside the same fast execution environment as the game state.
- A **live audience** needs thousands of cheap, instant, private-in-the-moment moves (predictions, reactions) that do not pay base-layer rent/fees per tap.
- A **prize payout** must feel instant on the show, yet settle into a durable receipt anyone can verify on Solana.
- New users should not need SOL or a wallet extension before their first prediction or case.

**Current workaround.**
- Most V11 entries are one-player or small-table games: price-direction duels (~39/92 sampled repos), pack/card/draft/auction games (~24/92), hidden-hand/heist games (~11/92). Closest hidden-information products (Crackpot, Menko, Lemon Lot, Dealt) are mechanics, not a broadcast format; the strongest polished builds (Bagdraft, Exit Liquidity, WickWar) have no live audience show layer (`[OBSERVED]` `10-COMPETITOR-INTELLIGENCE.md`; not an official entry count).
- Web2 game shows use offchain producers and payment processors; they cannot prove fairness or give the audience onchain ownership/receipts.
- TV/watch-party formats have no native way for a remote audience to play along with real settled outcomes.

**Why now / why MagicBlock.**
- All public MagicBlock ERs now run validator 2.x (`[OBSERVED]` 2026-12-21 probes), with ER, PER/TEE, VRF, Pricing Oracle, eSPL, Payments API, Session Keys, Hydra, Magic Actions, Ephemeral Accounts and Magic Router live.
- MagicBlock's stated strategy is **Entertainment Finance** — real-time, fair, private, fee-free consumer experiences on Solana. BANKER is a flagship use of the whole stack in one repeatable format.
- Free entry + sponsor-funded prizes + skill qualification keeps the pilot clearly non-gambling; all prizes are **devnet test USDC** with **no cash value** (`[CONFIRMED]` hackathon safety framing proposed in `DECISIONS.md D-006`; legal review not done).

## 4. Goal and success measures

### 4.1 Product goal
Prove that a **live onchain game show** can run end to end on devnet with:
1. hidden case contents and sealed audience predictions no outsider/host/contestant can read,
2. fair VRF-dealt cases and an Oracle-priced deterministic Banker offer that moves with the market,
3. instant ER play with popup-free decisions and verified Hydra show clock/fallback,
4. a real eSPL payout + base-layer receipt/champion bonus + withdrawable test USDC,
5. a fresh incognito user can play or join the audience in under 60 seconds without a wallet extension,
6. every primitive claim has a signature, test, or explicit cut label on `/proofs`.

### 4.2 Success measures (targets, not facts) `[ASSUMED]`

| Measure | Why it matters | MVP target |
|---|---|---|
| Fresh no-wallet completion | Product actually works for judges | 1 full episode in incognito, 390 and 1440, with no extension |
| Hidden-state proof | Trust claim | 100% of outsider/host/contestant peek attempts return null or denied; verified with fresh TEE key |
| Full episode with all hard primitives | Technical depth | 1 recorded episode with every non-cut row in `/proofs` → passing signature/test |
| Offer viability | Game is not trivial/broken | 10,000 simulated plays: take-rate between 25% and 75% under mixed strategies; no strategy wins >85% of EV; house never insolvent |
| Speed | Show feels live | ER action → client state under 1.0s p50 on devnet (target; measure honestly); VRF callback and tick latency recorded |
| Start time | Onboarding friction | Audience join → first prediction under 20s p50; contestant ready under 60s without extension |
| Proof completeness | Judges can verify | 0 unverified claims presented as verified; every cut/limit labelled in `LIMITS.md` |
| Submission | Hard deadline | Live URL, public repo, demo video, explorer proof and program address submitted by **2026-12-22 08:00–08:30 UTC** |

**North-star product metric after hackathon (not an MVP claim):** weekly episodes with returning audience predictors and at least one sponsor-funded prize per episode. Tracked as hypothesis in submission/business docs, not displayed as fake traction.

## 5. Core features and priorities

Priority definitions: **P0** = must ship for a valid episode; **P1** = required for full-stack MVP/expected V11 bar; **P2** = ship if P0/P1 are green; **Stretch** = only after all proof/video work is done.

| ID | Feature | User benefit | Priority | Notes / acceptance anchor |
|---|---|---|---|---|
| **F-01** | **Landing + replay/stage hero** (`/`) | Understand format in 10s; see the one signature stage moment | P0 | `BankerStage` renders live/replay/empty/demo state with honest tag; no fake dashboard |
| **F-02** | **No-wallet identity + bootstrap** | Start with no extension/no SOL | P0 | Burner key client-side, server faucet drip rate-limited; optional Phantom; Payments API gasless path P1 |
| **F-03** | **Lobby + free qualification + lucky case pick** (`/play`) | Contestant starts an episode fairly | P0 | Free skill question/qualify (or demo play); choose lucky case; create/join episode; sponsor/House funded |
| **F-04** | **VRF deal** | Nobody chooses case contents | P0 | ER scoped request/callback, nonce correlation, timeout/abort; all 6 cases assigned once |
| **F-05** | **Sealed case book + predictions** | No one can peek; audience can't copy | P0 | `CaseBook` + `PredictionBox` private no-member PER on TEE; TEE outsider test on `/proofs` |
| **F-06** | **Live contestant stage** (`/episode/[id]`) | Play a tense show with clear controls | P0 | Offer board, cases, TAKE/OPEN, case pick, countdown, reveal, result state, explorer drawer |
| **F-07** | **Audience room** (`/episode/[id]/watch`) | Watch, predict free, react | P0 (predictions) / P1 (reactions) | 16 capped prediction seats (labelled); unlimited spectators for room/reactions; no wallet extension |
| **F-08** | **Oracle-priced Banker offers** | Banker is the market, not a producer | P0 | Reads ER Pyth Lazer SOL/USD + P0-verified asset feeds; pinned key/owner/freshness/exponent/sanity; deterministic factor curve; offer ≤ liability |
| **F-09** | **Instant ER episode loop + SessionTokenV2** | Moves feel instant, no popups | P0 (ER loop) / P1 (session key) | Delegated Episode/CaseBook/PredictionBox on TEE; scoped session accepted on ER; privileged paths wallet-only |
| **F-10** | **Hydra offer clock + permissionless fallback** | Show never stalls on a missing backend | P1 | One-shot Hydra crank per deadline with `require_hydra_crank`; `client_tick` after deadline + jitter; timeout auto-opens default case |
| **F-11** | **eSPL test-USDC bankroll + payout** | Real, instant prize with tracked liability | P0 (vault + base/USDC payout) / P1 (ER eSPL) | Sponsor funds test USDC; liability locked; payout once on terminal; withdrawable; conservation checked |
| **F-12** | **Audience reactions + Ephemeral Accounts** | Live room without base rent | P1 | `AudienceRoom` ER-only ephemeral account; close/refund at finalize; absent on base |
| **F-13** | **Magic Action settlement + fallback** | Instant base receipt and SOL champion bonus | P1 | `commit_and_undelegate` + authenticated `#[action]`; independent base observation; permissionless `settle_receipt` fallback idempotent |
| **F-14** | **Proof wall + episode proof** (`/proofs`, `/episode/[id]/proof`) | Verify every claim | P0 | Every pill opens block explorer / test / script / labelled cut; includes privacy test |
| **F-15** | **Result, recap, share** (`/episode/[id]` terminal state) | Peak-end + distribution | P0 | Winner, payout, full reveal, audience leaderboard delta, copy/share recap, proof links |
| **F-16** | **Season Champion Points + leaderboard** (`/leaderboard`) | Audience returns | P1 | Correct predictions = points; ties split; no financial stake; bot labels; `SOAR` optional stretch |
| **F-17** | **Gasless Payments API** | Zero-SOL test USDC on/off-ramp | P1 (P0 spike) | Prefer hosted Payments API gasless deposit/withdraw; fallback server faucet + burner funded; verify before claiming |
| **F-18** | **Magic Router discovery** | Correct routing without hardcoded endpoints | P1 | Use `getDelegationStatus`/`getRoutes`/`getBlockhashForAccounts`; TEE calls use authenticated TEE RPC; proof routed tx |
| **F-19** | **Rules + limits + public docs** | Honest product | P0 | `/rules`, `LIMITS.md`, `README.md` first screen, `docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md`, attribution |
| **F-20** | **SOAR achievements / stretch** | Season identity | Stretch | Only if core + proof + video green; never a checkbox claim |

**Cut order if behind (from `13-BANKER-ARCHITECTURE-AND-BUILD.md`, must be recorded in `LIMITS.md`):** SOAR/optional twist/audience prize draw → Payments API gasless path → reactions/Ephemeral Accounts → Hydra → Magic Action (use base `settle_receipt`) → PER for predictions (keep PER for cases) → SessionTokenV2 → 6 cases to 4 / 3 offers to 2 → stage animation. **Never cut:** hidden cases privacy, VRF deal, Oracle-derived offer, TAKE/OPEN loop, eSPL payout, base receipt, abort/refund, no-wallet path, proof page, early submission.

## 6. Out of scope for version one

- Real money, mainnet, cash value, token sale, custody of real user assets, fiat on-ramp, KYC/AML/geofencing/legal licensing.
- Paid entry, paid predictions, house edge, cash-out wagering, or any mechanic where entry fees fund prizes.
- Unbounded audience prediction seats, multi-contestant episodes, teams, tournaments, creator-hosted episodes, sponsor self-serve dashboard.
- Arbitrary custom prize catalogs/NFTs/tokenized stocks; MVP uses sponsor-configured asset-quantity case catalog valued in USD and paid in devnet test USDC.
- Production-grade SOAR integration (optional stretch only), mobile app stores, native apps, real-time video/voice streaming infrastructure. The show can be filmed from browser + screen capture for demo.
- AI Banker voice/LLM-generated offers. Banker text lines may be deterministic presentation presets; **no LLM in the offer math or outcome path**.
- Mainnet deployment, audit, bug bounty, DAO governance, tokenomics.
- Persistent offchain user accounts/database beyond minimal rate-limit/faucet cache/read cache. Onchain state is source of truth; no backend game server owns outcomes.

## 7. User stories

| ID | As a… | I want… | So I can… |
|---|---|---|---|
| US-01 | Contestant | open a show link, pick a lucky case and qualify for free without installing a wallet | start playing in under a minute |
| US-02 | Contestant | know my case contents are sealed until opened and that nobody — not the host, not the Banker — can peek | trust the game |
| US-03 | Contestant | see a clear offer that changes as live prices move and know the formula is deterministic | decide TAKE vs OPEN on skill/judgment |
| US-04 | Contestant | open cases and pick my own next case with instant response and no repeated wallet popups | feel the tension of a live show |
| US-05 | Contestant | take an offer or win the last case and immediately see my test-USDC balance + a base receipt/bonus | trust the prize is real on devnet |
| US-06 | Contestant | have a timeout/default path so the show never hangs if I disconnect | know the game can finish fairly |
| US-07 | Audience member | join the episode from my phone without a wallet/SOL, predict TAKE/OPEN for free before the contestant decides, and react | play along and feel part of the show |
| US-08 | Audience member | see whether my prediction was correct, my Champion Points, and a leaderboard | come back next episode |
| US-09 | Audience member | not have my sealed prediction copied by the contestant or other audience members before the decision | preserve fairness |
| US-10 | Sponsor/operator | fund a branded case set/episode with test USDC, know my maximum liability, and get a verified receipt | run an episode without losing control of the vault |
| US-11 | Sponsor/operator | see which decisions/primitives worked and where proof lives | evaluate renewal |
| US-12 | Judge | try the demo or play/audience roles from a fresh incognito browser, and open every claim as a tx/test | verify it actually works |
| US-13 | Judge | read a short honest `LIMITS.md` and see cuts labelled | assess technical honesty |
| US-14 | Operator/developer | recover abandoned episodes and refund/void prizes without a privileged server | avoid stuck funds |
| US-15 | Audience member with a burner | later withdraw my test USDC to my wallet/base ATA | own what I win |
| US-16 | Host/client | fall back to permissionless tick/settlement if Hydra/Magic Action doesn't cooperate | keep the show live |

## 8. Frozen-if-approved game rules and fairness invariants

### 8.1 Setup and cast
- **One human contestant** per episode; **six hidden cases**; **one lucky case** chosen at lobby; **audience of any size** can watch (MVP prediction seats capped at **16**, clearly labelled; unlimited room spectators in P1).
- **Free entry:** contestant qualifies via a short free skill question/selection flow (devnet pilot can use "Play" after qualify); **no purchase necessary**; prizes sponsored.
- Contestant picks `lucky_case ∈ {0..5}`. The other five cases are "openable"; the lucky case is held until the end unless the rules say otherwise (no peeking at lucky case).
- Sponsor configures the six-case catalog before open: each case maps to an asset feed + quantity + USD cap. VRF assigns the six catalog entries to the six case indexes after the show starts. **No admin instruction can alter `CaseBook` after callback.**
- Sponsor's `HouseVault` is funded with devnet test USDC ≥ sum of case caps + buffer. `open_episode` locks `liability = Σ case_cap`. `HouseVault` must satisfy `balance ≥ locked_liability + rent_reserve`. Test USDC has no cash value; stated on site and docs.

### 8.2 Episode phases and offers
1. **Open/lobby** (base): contestant/operator creates episode, picks lucky case, case catalog committed in instruction, House funds/locks liability; Episode/CaseBook/PredictionBox created and delegated to TEE; permissions initialized private/no-members for CaseBook and PredictionBox.
2. **Deal** (ER/TEE): `start_show` sends scoped VRF request from ER queue; callback binds pending nonce and assigns the six catalog entries to case indexes using randomness. `Phase = OfferPending`; `offer_count = 0`.
3. **Offer** (ER/TEE): `make_offer` reads hidden cases + live Oracle prices; computes each case's capped USD value and `remaining_ev = Σ value(remaining)`; picks `factor_bps` by remaining count `n ∈ {6,5,4,3,2}`; `offer = floor(remaining_ev × factor_bps / 10_000)`; caps `offer ≤ safe_house_cap = min(liability_locked, HouseVault balance − reserve_units)`; sets decision deadline; phase `Offer`. Formula constants are public and versioned in ShowConfig.
   - As-built deployed curve (2026-12-22): the onchain array is `[6000, 7200, 8200, 9000, 9600]` indexed by `remaining - 2`, so **n=6→9600 bps, n=5→9000, n=4→8200, n=3→7200, n=2→6000**. Offers open near EV (96%) and tighten to 60% in the two-case endgame. Offer is recomputed at each new offer from **then-current** prices, not carried over.
   - Oracle validation: only ER copy; pinned feed key/owner; exponent from canonical feed list (**not** account exponent; SOL/USD exponent -8 observed); `posted_slot > 0`; positive/sane price within configured bounds; `publish_time` freshness ≤ configured max age; checked integer math; fail closed → no offer, show can be aborted after grace.
4. **Decision window**: while `Phase = Offer`, before deadline, contestant chooses **TAKE** (accept offer) or **OPEN(case_idx)** where `case_idx` is an unrevealed, non-lucky remaining case. Contestant may use wallet or scoped SessionTokenV2. A TAKE/OPEN after deadline reverts; `tick` handles timeout.
5. **Reveal / next offer**: On OPEN, program copies the case's asset qty + live USD value + cap to public Episode, sets revealed mask, increments offers, and transitions to `OfferPending` for the next `make_offer` (or computes next offer in the same instruction if accounts allow). On TAKE: `Phase = Accepted`, `payout_amount = offer`; show is terminal. On OPEN when only one case remains (lucky case alone): `Phase = WonLastCase`, `payout_amount = value(lucky case)` capped; terminal.
6. **Audience predictions**: during `Phase = Offer`, before the contestant's decision, an audience seat records one sealed `TAKE|OPEN` prediction for that round in private `PredictionBox`. After the contestant's decision is applied, the program copies that round's per-seat correctness (and choice) into public Episode; predictions become visible then. One prediction per seat/pubkey per round; duplicate rejected. No audience money at stake; correct predictors earn Champion Points (1 point per correct; ties/edge policies in `DATA-MODEL`).
7. **Audience reactions** (P1): during live show, audience session updates ER-only `AudienceRoom` counters/chat snippets; no base state; closed/refunded at finalize.
8. **Timeout**: if no contestant decision by deadline, Hydra `tick` (authenticated) or permissionless `client_tick` after `deadline_ts + jitter` auto-opens the **default case** = lowest-index unrevealed non-lucky case (or pre-designated `default_open_case` stored at lobby [ASSUMED: lowest index for simplicity]). Timeout reveal proceeds exactly like OPEN; no penalty beyond losing the choice. If all remaining cases exhausted, `WonLastCase`.
9. **Finale**: terminal contestant/operator/anyone calls `finalize` on ER: transfers `payout_amount` test USDC from HouseVault to contestant's delegated test-USDC token account exactly once; updates Episode result; copies final round prediction results; flips CaseBook + PredictionBox permissions public; closes `AudienceRoom` (refund rent to House); cancels/retires active crank; calls `commit_and_undelegate` on Episode + CaseBook + PredictionBox with post-commit **Magic Action** `record_episode` (writes `EpisodeReceipt`, releases exact locked liability + pays devnet SOL champion bonus to contestant from BonusVault). Action is idempotent and escrow-authenticated.
10. **Base reconciliation**: after undelegation lands on base, anyone (prefer client/Hydra) observes base receipt. If the Magic Action was stripped/failed, permissionless `settle_receipt(episode_id)` verifies committed Episode state is terminal/undelegated/paid, writes the Receipt and pays SOL bonus idempotently. **Liability was already released by `finalize` in the committed House state; `settle_receipt` never releases it again and never pays test USDC again.** `/proofs` shows the ER payout tx, committed House release, and base receipt/action observation separately.
11. **Abort/refund**: if VRF doesn't land / callback fails / Oracle unavailable / pre-start stall, anyone may call `abort_show` on ER after grace timeout (cancel crank, flip permissions public, mark Aborted, release liability in House, commit+undelegate); base `abort_refund` writes an idempotent Aborted Receipt (no payout/bonus) once committed state is observed. If episode never opened/terminal, permissionless cleanup after deadline. No USDC payout on abort; no one loses own funds because entry is free.
12. **Withdraw**: contestant can withdraw test USDC from their ER balance to base ATA via Payments API gasless withdraw or eSPL/faucet fallback; recorded in `/proofs` when verified.

### 8.3 Fairness invariants (must hold; testable)
- **INV-01 Privacy:** Before reveal/finalize, `CaseBook` and `PredictionBox` reads by host/contestant/audience/fresh outsider with own TEE token return null/denied. Only program can read via CPI/account context. `is_private=true, members=[]` (source §PER). After finalize they are public and verifiable.
- **INV-02 Deal fairness:** Each episode has one VRF request with unique nonce; callback rejects duplicate/wrong/expired nonce; assignment deterministic from callback randomness; no host choose/reroll after callback. If timeout, re-request allowed only while no callback committed; old nonce superseded.
- **INV-03 Offer integrity:** Offer computed only from hidden case values via pinned Oracle feeds + versioned factor curve + caps; no admin/host input changes it; stale/invalid Oracle fails closed; offer never exceeds safe vault/liability bound.
- **INV-04 Conservation:** `HouseVault` test-USDC balance never decreases except by a finalized payout or admin withdraw of unlocked free balance (never while active); each episode pays at most once; `paid` flag checked; `locked_liability` decreases only by matching payout (finalize) or abort release (no balance change); `settle_receipt`/`abort_refund` idempotent and never re-release liability; SOL bonus paid at most once.
- **INV-05 Decision fairness:** Contestant signer must equal episode contestant (or valid session scoped to contestant/program/expiry); only one decision per phase/offer; after deadline only tick/cleanup; audience prediction only before decision and once per seat per round.
- **INV-06 One decision path:** TAKE and OPEN are mutually exclusive; accepted offer is terminal; no case opens after TAKE; a case can be opened once; `remaining_mask`/`revealed_mask` consistency enforced.
- **INV-07 Liveness/refund:** Any episode can reach terminal or abort without a backend: timeout tick auto-opens; finalize/settle permissionless; abort/refund permissionless after grace; no privileged server owns user funds.
- **INV-08 Honest proof:** A commit/undelegation does **not** imply the Magic Action ran; `/proofs` distinguishes landed commit from observed receipt/payout. ER tx confirmations and base receipts are independently observed.
- **INV-09 TEE trust honesty:** PER protects against clients/RPC observers; TEE operator can read during execution. No "trustless privacy" claim. TEE attestation verified where possible; limits in `LIMITS.md`.
- **INV-10 No fake data:** Bot audience members labelled `BOT`; all displayed live numbers are chain/RPC reads with age; demo/replay states labelled `DEMO`/`REPLAY`; no invented stats or testimonials.

### 8.4 Offer math (canonical expression)

```
for each remaining case i:
  raw_price_i = validated ER Oracle price for feed_i (pinned key/owner, canonical exponent)
  value_i_micro_usd = min( floor(qty_i * raw_price_i / 10^(qty_decimals_i - exponent_i - 6)), cap_i_micro_usd )
remaining_ev = Σ_{i ∈ remaining} value_i_micro_usd          (u128 checked)
factor_bps  = FACTOR_BPS[remaining_count]                    (u16; [6000,7200,8200,9000,9600] proposed)
offer_micro_usdc = min( floor(remaining_ev * factor_bps / 10_000), safe_house_cap )
```

- USD values use 6-decimal micro-USD units; test USDC has 6 decimals; all arithmetic checked `u128`, stored `u64` after bound checks ([VERIFY] exact token mint decimals and feed exponent at P0).
- `cap_i` per case bounds sponsor liability; `safe_house_cap` derived from `HouseVault` balance and `locked_liability`.
- Payout on TAKE = offer; payout on `WonLastCase` = capped value of lucky case; no other USDC payouts. Champion SOL bonus is fixed in `ShowConfig` (proposed 0.05 devnet SOL [ASSUMED, Q-005], sponsored from `BonusVault`).

## 9. Acceptance criteria (Given / When / Then)

| ID | Given | When | Then |
|---|---|---|---|
| **AC-01** | A funded show is open on devnet and TEE permissions initialized | A fresh outsider key obtains its own TEE token and reads CaseBook/PredictionBox | Read returns null/denied; a program-owned instruction can still compute offer from CaseBook |
| **AC-02** | An open episode is ready | `start_show` is called on ER | Exactly one VRF request is pending with nonce; duplicate request reverts; callback with correct nonce assigns all 6 case contents and phase advances; wrong nonce/replay reverts |
| **AC-03** | VRF callback landed; ER Oracle feeds healthy | `make_offer` is called | Offer is computed from hidden case values, stored in Episode, and matches an independent recomputation from Chain data/Oracle inputs (within documented rounding); fresh info shown in UI |
| **AC-04** | Offer is live | Oracle price feed is stale or invalid in a test | `make_offer`/offer refresh fails closed with a clear error; no offer based on stale/zero price; abort/retry path available |
| **AC-05** | Offer is live before deadline | Contestant submits OPEN(idx) via burner/session | Non-lucky unrevealed case reveals asset/qty/USD value on public Episode in <1s p50; mask updates; new offer can be made; wrong signer/after deadline/double-open/lucky-open revert |
| **AC-06** | Offer is live before deadline | Contestant submits TAKE | Episode enters Accepted terminal state with payout amount; later OPEN/TAKE reverts; finalize pays exactly once |
| **AC-07** | Episode reaches WonLastCase or Accepted | `finalize` is called and base commit lands | Payout is present in contestant's ER token account once; CaseBook/PredictionBox readable publicly; receipt/action effect observed on base or fallback `settle_receipt` writes it idempotently; replaying finalize/settle does not double pay |
| **AC-08** | Terminal episode is committed/undelegated | Client waits beyond action window without Magic Action effect | Permissionless `settle_receipt` writes receipt/pays SOL bonus once (liability already released in committed House, not again); proof distinguishes action vs fallback |
| **AC-09** | Episode is live and before decision | Audience seat submits TAKE prediction twice / after decision | First valid submission stored; duplicate and late submissions revert; contestant cannot read predictions before deciding |
| **AC-10** | Contestant has decided round r | Round r resolves | Program writes correct/incorrect status for r's predictions to public Episode; future-round predictions remain hidden |
| **AC-11** | Episode is in Offer phase and deadline passes | Hydra crank fires (or client calls after deadline + jitter) | Timeout auto-opens default unrevealed non-lucky case once; Hydra path verifies `require_hydra_crank`; unauthorized early tick reverts; no stuck state |
| **AC-12** | VRF never lands or show aborts pre-terminal | Grace timeout elapses; anyone calls abort path | Episode marks Aborted, permissions become public, crank retired, base liability released once; no payout; next episode can open |
| **AC-13** | House vault has liability L and balance B ≥ L + reserve | A payout is attempted above safe cap or vault lacks balance | Instruction fails closed; no overdraft; invariant `B - paid ≥ L - released` holds in fuzz/conservation tests |
| **AC-14** | Fresh browser has no wallet extension and no SOL | User opens landing and walks through contestant / audience flow | Burner created client-side; faucet tops it; user completes a full episode (with labelled bots if alone) without installing anything; no secret in network/logs |
| **AC-15** | Judge opens `/proofs` and any integration row | They click the row | It opens a real explorer signature or test/script output; unbuilt/cut features labelled unverified/cut; no dead proof links |
| **AC-16** | User has won test USDC on ER | They request withdraw to base via Payments API/faucet fallback | Withdraw tx settles and base ATA balance reflects amount; otherwise UI shows honest pending/fallback state and recorded tx |
| **AC-17** | Hydra/Magic Action/Payments API/Session key are cut during build | Judge views `/rules`, `/proofs`, README | Cut is explicitly labelled with what remains load-bearing; never claimed as integrated |
| **AC-18** | Landing/site opened at 390px and 1440px | Automated axe/contrast/keyboard checks run | 0 serious/critical axe issues; text contrast ≥4.5:1; no horizontal overflow; keyboard reaches primary actions; reduced-motion respected |

## 10. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-01 | **Devnet only.** No mainnet calls/funds. All keys/faucet secrets server-side or ignored `.keys/`; never client bundles/docs/logs. |
| NFR-02 | **Performance budgets:** landing LCP ≤2.5s on fast 4G target; interactive action feedback ≤400ms optimistic/local, chain truth ≤2s p95 devnet; page skeleton <100ms; no blocking spinners without text. |
| NFR-03 | **Reliability:** no unbounded waits; every async step has timeout/retry/permissionless fallback; UI shows phase + last-good state; failed RPC never shows fake success. |
| NFR-04 | **Accessibility:** WCAG 2.2 AA; targets ≥44px; focus ring 2px `--signal`; state not by colour alone; live regions for offer/phase/results; reduced-motion path for reveal/countdown/ticker. |
| NFR-05 | **Privacy/security:** secrets never printed; faucet rate limits; TEE auth tokens held only in client memory/short-lived storage as needed; no PII; TEE trust assumption and operator risk documented. |
| NFR-06 | **Responsive:** 390 px phone baseline and 1440 desktop; audience controls thumb-reachable; contestant stage readable at arm's length. |
| NFR-07 | **Honest observability:** `/proofs` verifies artifact existence/status; logs viewer errors; client shows tx signature and explorer links; no invented metrics. |
| NFR-08 | **Maintainability:** canonical names/IDs in `docs/03-SYSTEM/CANON.md`; program IDs from SDK constants/deploy script; state/API changes update architecture docs; tests + fuzz + E2E scripts in repo. |
| NFR-09 | **Deadline budget:** target submit 08:00–08:30 UTC; P4 video/submission protected; cut features before quality gates. |

## 11. Build status and truth (as of this document)

**Built:** docs/research/setup only. No app code, program, deploy wallet, GitHub repo, hosting, proof, video, or submission. See `docs/04-DELIVERY/CURRENT-STATE.md`. **Blocking:** Q-001 concept confirmation + Q-002/Q-003 setup details. On confirmation, P0 begins with the 9-point spike gate.

## 12. Open questions

See `docs/04-DELIVERY/OPEN-QUESTIONS.md`. Most relevant: Q-001 (approve BANKER), Q-002 (GitHub/X/deploy wallet/login), Q-003 (hosting), Q-004 (final name/team), Q-005 (6 cases/test-USDC/cap/factor/SOL bonus), Q-006 (non-negotiable integrations/cuts), Q-007 (test USDC mint/faucet + Payments API eligibility), Q-008 (provenance disclosure).

## 13. Traceability

| Six-document | This workspace |
|---|---|
| #1 PRD | this file |
| #2 TRD | `docs/03-SYSTEM/TRD.md` |
| #3 App Flow | `docs/02-PRODUCT/APP-FLOW.md`, `docs/02-PRODUCT/WORKFLOWS.md` |
| #4 UI/UX Brief | `docs/03-SYSTEM/UI-UX-BRIEF.md`, `docs/03-SYSTEM/DESIGN-SYSTEM.md`, `docs/03-SYSTEM/LANDING-SPEC.md` |
| #5 Backend Schema | `docs/03-SYSTEM/DATA-MODEL.md` |
| #6 Implementation Plan | `docs/04-DELIVERY/BUILD-PLAN.md` |
| Architecture proof | `docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md`, `docs/03-SYSTEM/THREAT-MODEL.md`, `docs/04-DELIVERY/SUBMISSION-KIT.md` |
