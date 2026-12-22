---
doc: system-architecture
status: filled
last_updated: 2026-12-21 21:25 UTC
truth: logical architecture; exact SDK APIs/field layout [VERIFY] in P0; stack facts verified 2026-12-21
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# SYSTEM-ARCHITECTURE — BANKER

> **How the show works end to end.** Read §0–§2 before touching code. Requirements: `PRD.md`; technical contracts: `TRD.md`; accounts: `DATA-MODEL.md`; journeys: `WORKFLOWS.md` / `APP-FLOW.md`; threats: `THREAT-MODEL.md`; sequence: `BUILD-PLAN.md`. If this document and a code test disagree, the test wins only when it is on devnet/verified; update this document and record a `DECISIONS.md` entry.
>
> **Rendered diagrams:** `docs/03-SYSTEM/diagrams/SYSTEM-ARCHITECTURE-{01..07}.{svg,png,mmd}` + index in `diagrams/README.md` (master, topology, 3 E2E sequences, failure sequence, state machine).

## 0. Ground truth and constraints

| Fact | Status | Source |
|---|---|---|
| Hard deadline 2026-12-22 10:00 UTC; target submit 08:00–08:30 UTC | `[CONFIRMED]` | Event brief; AGENTS.md |
| Eligibility requires MagicBlock ER or VRF; BANKER uses ER + VRF + PER/TEE + Oracle + eSPL + Payments API + Session Keys + Hydra + Magic Actions + Ephemeral Accounts + Magic Router | `[CONFIRMED]` scope / `[ASSUMED]` all gates pass | PRD; spike gate |
| Devnet only, no paid chance, test USDC/no cash value, sponsor-funded prizes | `[CONFIRMED]` owner safety rules + `[DECISION] D-002/D-006 if approved` | DECISIONS.md |
| All public ERs run validator 2.x; TEE at `devnet-tee.magicblock.app`; PER current program `ACLseo…`; Oracle/VRF/queue IDs in `INTEGRATIONS.md`; docs stale on some items | `[OBSERVED]` live probes 2026-12-21 | `INTEGRATIONS.md`; research 04/09 |
| Anchor 1.0.2 + SDK 0.18.2/0.18.3 baseline | `[DECISION] D-003` | DECISIONS.md; TRD §7 |
| No app code, program, deploy, proof, or submission exists yet | `[OBSERVED]` workspace state | CURRENT-STATE.md |

**Words into formal statements (event judging criteria → architecture):**
- *Creativity* → a live broadcast format with hidden cases + algorithmic market Banker + audience role.
- *Technical depth* → every primitive has a named job, an instruction/account path, a negative test and a `/proofs` artifact.
- *Showcase what's possible on Solana* → one no-wallet episode proves privacy, fairness, real-time speed, market data, and settlement in a single 2–3 minute experience.

## 1. Master architecture

```mermaid
flowchart TB
  subgraph PEOPLE["People and keys"]
    C["Contestant<br/>burner or Phantom + session"]
    A["Audience seat<br/>burner or session"]
    S["Sponsor / operator<br/>House key (server only)"]
    J["Judge / verifier<br/>fresh incognito / independent script"]
  end

  subgraph WEB["apps/web · Next.js 16 on Vercel"]
    UI["Landing + lobby + live stage + audience + result + proofs"]
    API["Next API routes<br/>faucet · episode setup · read models · proofs"]
    OFF["Server-only keys<br/>House / faucet (never in client)"]
  end

  subgraph BASE["Solana devnet · base layer"]
    PROG["Anchor program · banker<br/>base ixs + action handler"]
    CFG["ShowConfig · House (base-settled) · BonusVault · Receipt"]
    BVAULT["Base ATAs / withdraw target"]
  end

  subgraph MB["MagicBlock · Private ER (TEE)"]
    ERPROG["Same Anchor program on TEE<br/>ER/TEE instructions"]
    STATE["Episode (public)<br/>CaseBook (private no-member)<br/>PredictionBox (private no-member)<br/>House (delegated accounting)"]
    ROOM["AudienceRoom<br/>ephemeral, ER-only"]
    CRANK["Hydra one-shot crank<br/>(ER)"]
  end

  subgraph EXT["MagicBlock + Pyth on devnet"]
    VRF["VRF program<br/>scoped callback"]
    ORACLE["Pricing Oracle feeds<br/>Pyth Lazer on ER"]
    TOKEN["eSPL / Token account<br/>HouseVault ↔ contestant"]
    PAY["Payments API<br/>gasless test-USDC (P1)"]
    ROUTER["Magic Router<br/>delegation discovery"]
    SESSION["Session Keys<br/>SessionTokenV2 (P1)"]
    ACTION["Magic Action escrow<br/>post-commit base action"]
  end

  C --> UI
  A --> UI
  S --> API
  J --> UI
  J --> PROG
  UI -->|"base reads/tx · Router discovery"| ROUTER
  ROUTER --> BASE
  UI -->|"TEE reads/tx with per-key token"| ERPROG
  API -->|"operator setup only"| PROG
  API -->|"faucet / test-USDC"| BVAULT
  API --> OFF
  PROG --> CFG
  PROG --> BVAULT
  ERPROG --> STATE
  ERPROG --> ROOM
  ERPROG --> CRANK
  ERPROG --> VRF
  ERPROG --> ORACLE
  ERPROG --> TOKEN
  UI --> PAY
  ERPROG --> SESSION
  ERPROG -->|"commit + post-commit action"| ACTION
  ACTION --> PROG
  ACTION --> CFG
  TOKEN --> BVAULT
  PROG -->|"base-settled state"| STATE
```

**One-sentence data flow:** the operator creates and delegates one episode group on base → the browser drives the live show on the TEE → VRF assigns hidden cases, Oracle prices the Banker offer, contestant/audience act on the ER, eSPL pays the prize once → finalize flips hidden state public and commits with a Magic Action that writes the base receipt/bonus → everyone can independently verify and withdraw.

### 1.1 Primitive job map (what breaks without it)

| Primitive | Job in BANKER | If removed | Proof on `/proofs` |
|---|---|---|---|
| **ER** | ~10ms zero-fee live state: offers, reveals, predictions, reactions, ticks | Every tap costs fee/latency; show cannot feel live | TEE tx sigs + measured latency |
| **PER/TEE + Ephemeral Permission** | CaseBook + PredictionBox no-member privacy; reveal by permission flip; per-seat auth | Contestant/host can read cases or audience copies predictions | Outsider/host/contestant reads null; program computes offer; flip tx |
| **VRF** | Deals case mapping (+ optional twist/audience draw stretch) | Host could choose who gets jackpot | Request/callback sigs, nonce test, recompute assignment |
| **Pricing Oracle** | Live USD value of hidden cases → deterministic Banker offer; market ticker | Banker number is arbitrary; not "the market" | Offer recompute from feeds; freshness/invalid test |
| **eSPL / token** | Sponsor bankroll on ER; instant test-USDC payout at finalize; withdraw to base | Prize isn't instant or tracked onchain | Vault balance/locked liability; payout tx; conservation test |
| **Payments API** | Gasless test-USDC deposit/withdraw for zero-SOL users (P1; fallback faucet) | Newcomers need SOL to withdraw/deposit | Gasless deposit/withdraw tx + base ATA |
| **Session Keys** | One wallet sign → popup-free contestant choices/audience predict/react | Every action prompts a wallet; slower show | SessionTokenV2 PDA + ER tx signed by session; wrong-scope/expired tests |
| **Hydra cranks** | One-shot offer deadline clock with verified caller; auto-open default case | Missing backend can stall show | Crank PDA + Trigger/tick tx; `require_hydra_crank`; timing |
| **Magic Actions** | Terminal commit triggers base `record_episode` receipt + SOL bonus | Base receipt waits on manual base tx | Base tx with action effect; escrow-auth negative test; fallback |
| **Ephemeral Accounts** | AudienceRoom reactions live only on ER, no base rent | Per-episode chat rent/accounts bloat | Create/close sigs; rent refund; absent on base |
| **Magic Router** | Base/public-ER discovery + routing (`getDelegationStatus`/FQDN) | Hardcoded endpoints brittle across validators | Router result + routed tx sig |
| **SOAR** | Optional season achievements (stretch) | No core break | Only if built; otherwise labelled cut |

## 2. Deployment and network topology

```mermaid
flowchart LR
  subgraph U["User device"]
    B["Browser (mobile/desktop)<br/>Next client + burner/Phantom"]
  end

  subgraph V["Vercel (Next.js 16)"]
    A["Route handlers<br/>/api/health · /api/faucet · /api/episodes<br/>/api/proofs · /api/leaderboard · /api/payments"]
    E["Server env secrets:<br/>HOUSE_KEYPAIR · FAUCET_KEYPAIR · KV (optional)"]
  end

  subgraph D["Devnet base"]
    R1["Base RPC<br/>rpc.magicblock.app/devnet"]
    R2["Fallback RPC<br/>api.devnet.solana.com"]
    P["BANKER program<br/>base state + action"]
    RT["Magic Router<br/>devnet-router.magicblock.app"]
  end

  subgraph T["Private ER · TEE"]
    TEE["devnet-tee.magicblock.app<br/>auth token per key"]
    PS["BANKER program + delegated accounts"]
  end

  subgraph X["MagicBlock / Pyth / Token"]
    VRF["VRF ER queue"]
    OR["Pyth Lazer ER feeds"]
    ESPL["eSPL / Token program"]
    HYD["Hydra ER + cranker"]
    SES["Session Keys program"]
  end

  B -->|"HTTPS + signed base tx"| R1
  B -->|"payments withdraw proxy (P1)"| A
  B -->|"challenge/token + ER tx"| TEE
  B -->|"Router discovery"| RT
  A -->|"server-only setup txs"| R1
  A -->|"faucet transfer"| R1
  R1 --> P
  R2 -.-> P
  RT --> R1
  P -->|"commit/action landing"| TEE
  TEE --> PS
  PS --> VRF
  PS --> OR
  PS --> ESPL
  PS --> HYD
  PS --> SES
  B -.->|"reads receipts/history"| R1
```

**Network rules**
- Delegate `House`, `Episode`, `CaseBook`, `PredictionBox` (and `HouseVault` via eSPL) to **one validator**: `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo` (`devnet-tee`). Never mix validators in one writable tx.
- Use TEE RPC directly with per-key auth token for live show; `getDelegationStatus(account)` returns FQDN and health; base reads via base RPC or router. Router does not serve every RPC method (TRD §5); don't construct a router-only `Connection` for simulate/rent/getVersion etc.
- Delegation base tx limited to 1,232 bytes → batch delegations to the same validator. All delegate txs confirmed on base before `activate_episode`.
- Program never delegated; only state accounts.

## 3. Authority model (who can change what)

| Actor / key | Can | Cannot |
|---|---|---|
| **House authority** (server-only admin key) | `init_house` once; fund BonusVault; open episode with fixed catalog + lucky case + contestant (rate-limited), lock via activate; pause new episodes; withdraw unlocked free reserve post-MVP | Read CaseBook/PredictionBox; change catalog/assignment after open; set/alter offer, factor curve, caps for live episode; change contestant choices; pay arbitrary bonus; move locked liability; call `record_episode` directly |
| **Contestant** (burner/Phantom + session) | `start_show`; TAKE/OPEN; finalize nudge; withdraw own ER balance; reveal proof | Open lucky case; act after deadline; repeat decision; read hidden cases; alter offer; claim bonus twice; session for admin/withdraw |
| **Audience seat** (burner/session) | `predict(TAKE|OPEN)` while Offer/before deadline; `react` (P1); read public Episode; view final public CaseBook/PredictionBox | Predict after decision/duplicate; read hidden choices/cases; change outcome; withdraw contestant funds |
| **Any client / backendless payer** | `make_offer` nudge; `arm_clock`; `finalize` on terminal; `client_tick` after deadline+jitter; `settle_receipt`/`abort_refund` after commit; create/close ephemeral room | Act early, skip checks, alter state, choose outcome, redirect payout destination (fixed to contestant) |
| **Hydra cranker** | Scheduled `tick` via verified Trigger | Tick early/manual; other state changes |
| **VRF scoped signer** | `deal_callback` matching pending nonce/phase | Spoof/replay/wrong program/reroll |
| **Magic Action escrow** | `record_episode` via post-commit after terminal, escrow-authenticated | Be invoked directly by wallets; call before terminal; double pay |
| **TEE operator** | Can observe execution inside TEE; infrastructure availability | Program rules/signatures still bind; privacy is against clients/RPC, **not** the TEE operator. Stated in LIMITS. |
| **Judge/verifier** | Read base + post-commit public accounts; outsider TEE reads while live; run scripts | Turn private green early; change state |

**Trust boundary statement:** PER hides state from clients/RPC observers using Intel TDX; it does not remove trust in the TEE operator or attestation workload. No instruction lets host/contestant/audience read hidden accounts before the required flip. The program is always trusted (code is law), deploy authority/upgradeability documented.

## 4. End-to-end sequence — open, deal, offer

```mermaid
sequenceDiagram
  autonumber
  actor H as Sponsor/API (House key)
  actor C as Contestant browser
  actor A as Audience browser
  participant B as Base RPC / program
  participant T as TEE program
  participant V as VRF
  participant O as Oracle ER
  participant Y as Hydra
  participant K as eSPL/Token

  C->>C: generate burner, faucet SOL/test-USDC (rate-limited)
  H->>B: open_episode(id, contestant, lucky_case, catalog[6])
  B->>B: create Episode, CaseBook, PredictionBox, Receipt, phase Created
  H->>B: delegate_group(House, Episode, CaseBook, PredictionBox → TEE)
  Note over B,T: batched base txs ≤1,232 B each, all same TEE validator
  C->>T: activate_episode (House delegated, check HouseVault balance ≥ locked + liability + reserve)
  T->>K: read HouseVault balance (delegated to TEE)
  T->>T: House.has_active=true, locked_liability += Σ caps, phase Sealed
  C->>T: init_permissions (program PDA CPIs)
  T->>T: CaseBook + PredictionBox is_private=true, members=[], permission rent from pre-funded data PDAs
  C->>T: start_show(client_seed)
  T->>V: ER VRF request (queue allowlisted, callback program/discriminator, nonce in callback args)
  V-->>T: deal_callback(randomness, nonce) (scoped identity, later tx)
  T->>T: checks pending nonce/phase, permutes catalog into CaseBook, deal_digest, phase OfferPending
  C->>T: make_offer()
  T->>O: read pinned SOL/other feeds on ER, validate owner/key/exponent/posted_slot/price/freshness
  O-->>T: validated prices
  T->>T: compute capped values + remaining EV + factor_bps, offer ≤ safe cap, deadline_ts/slot
  C->>T: arm_clock()
  T->>Y: create one-shot crank scheduled tick at deadline slot (sponsor House pre-funded)
  T-->>C: phase Offer (poll read, offer/cases/countdown)
  T-->>A: public Episode reads (offer, deadline, ticker, counts)
```

## 5. End-to-end sequence — predictions, decision, reveal

```mermaid
sequenceDiagram
  autonumber
  actor A as Audience seat
  actor C as Contestant
  participant T as TEE program
  participant DB as CaseBook (private)
  participant PB as PredictionBox (private)
  participant E as Episode (public)
  participant O as Oracle ER
  participant K as HouseVault (eSPL)

  A->>T: predict(TAKE|OPEN) (session or burner, before decision)
  T->>PB: store choice[round][seat], no read for clients
  T->>E: assign public seat owner if new, audience_predicted[round]++
  Note over PB,T: choices stay sealed, tx signer pubkey is public, choice is not

  alt CONTESTANT TAKES
    C->>T: contestant_choice(TAKE, 0)
    T->>E: payout_amount=offer, payout_kind=Offer, phase Accepted, copy resolved round codes, reveal all remaining contents? (full reveal at finalize)
  else CONTESTANT OPENS CASE (+ more than 2 remaining)
    C->>T: contestant_choice(OPEN, case_idx)
    T->>DB: read hidden slot, clear remaining bit, set revealed bit
    T->>O: read validated prices
    T->>E: copy asset/qty/cap/value to revealed_cases[case_idx], next phase OfferPending, copy resolved round codes
    C->>T: make_offer() → phase Offer next round
  else CONTESTANT OPENS AT 2 REMAINING (last case)
    C->>T: contestant_choice(OPEN, other_idx)
    T->>DB: read hidden lucky + other
    T->>O: validated prices for lucky value
    T->>E: payout_amount=min(lucky value, cap), payout_kind=LuckyCase, phase WonLastCase, copy resolved codes
  else TIMEOUT
    Y->>T: Trigger → tick(position) [require_hydra_crank]
    or A->>T: client_tick after deadline_ts+jitter
    T->>T: auto-open lowest openable case, same reveal/resolve path
  end
  E-->>A: public outcome codes for resolved round (not future rounds, not pubkey→choice mapping beyond own result)
  Note over E,PB: At finalize, permission flip makes PredictionBox and CaseBook fully public for verification
```

> **Privacy nuance:** Episode stores public `seat_owners` so a browser can find its seat after reload, but audience **choices** stay encrypted-by-inaccessibility in `PredictionBox`; results for a resolved round are exposed only as per-seat correctness codes in Episode. This does not leak someone else's future-round choice. Full raw choices become public at finalize.

## 6. End-to-end sequence — finalize, settle, withdraw

```mermaid
sequenceDiagram
  autonumber
  actor C as Contestant / any client
  actor W as Winner wallet
  participant T as TEE program
  participant K as HouseVault (eSPL/token)
  participant E as Episode + CaseBook + PredictionBox + House
  participant M as Magic Program (commit + action)
  participant B as Base program
  participant R as EpisodeReceipt / BonusVault
  participant P as Payments API (P1)

  C->>T: finalize() (phase Accepted or WonLastCase, !payout_paid)
  T->>K: verify vault balance, SPL CPI transfer payout to contestant token account (same TEE, delegated)
  T->>K: guarded payout_paid=true only on success, House.locked_liability -= liability_locked, House.total_paid_out += payout
  T->>E: copy remaining hidden contents to public revealed_cases, flip CaseBook + PredictionBox is_private=false, store finalized_ts
  T->>T: close AudienceRoom (rent refund House), cancel active crank
  T->>M: MagicIntentBundleBuilder commit_and_undelegate([House, Episode, CaseBook, PredictionBox]) + post-commit action record_episode
  M->>B: base commit lands (accounts undelegated, state visible)
  M->>B: record_episode action (escrow-auth, verify committed Finalized + digest + payout_paid)
  B->>R: write EpisodeReceipt (source=MagicAction), pay SOL bonus once from BonusVault (bonus_paid=true)
  B-->>C: base receipt observed (must check tx err null + receipt account, not commit alone)
  alt Magic Action stripped/failed
    C->>B: settle_receipt(episode_id) permissionless after commit observed
    B->>R: verify committed Finalized/paid, write Receipt (source=fallback), pay SOL bonus once, idempotent
  end
  C->>P: withdraw test USDC from ER balance to base ATA (gasless, P1)
  P-->>W: base ATA balance observed + pending/queued/settled tx
  Note over C,R: Proof distinguishes ER payout, commit landing, action vs fallback receipt, withdraw
```

## 7. Timeout / abort / failure sequence

```mermaid
sequenceDiagram
  autonumber
  actor C as Any client
  participant T as TEE program
  participant V as VRF
  participant O as Oracle
  participant Y as Hydra
  participant M as Magic Program
  participant B as Base program

  alt Hydra timeout tick
    Y->>T: Trigger(scheduled tick) → tick(position)
    T->>T: require_hydra_crank(expected crank/position), if deadline reached auto-open lowest openable case
  else Client fallback tick
    C->>T: client_tick() when now ≥ deadline_ts + jitter (0–3s)
    T->>T: same timeout auto-open, early call reverts
  end
  Note over T: timeout advances show, not an abort unless unrecoverable

  alt VRF never lands
    C->>T: abort_show(VrfTimeout) after grace (crank cancel, permissions public)
    T->>M: commit_and_undelegate([House, Episode, CaseBook, PredictionBox]), House release liability, phase Aborted
    M->>B: committed Aborted state + House liability released
    C->>B: abort_refund(episode_id) → Aborted Receipt, no payout/bonus, idempotent
  else Oracle stale/invalid
    T-->>C: make_offer fails closed, phase Paused, UI shows feed age + Retry
    C->>T: abort_show(OracleUnavailable) after grace
    T->>M: commit+undelegate, release liability, phase Aborted
    C->>B: abort_refund → receipt only
  else Magic Action missing
    M->>B: commit lands without action effect
    C->>B: settle_receipt(episode_id) (verify committed Finalized, payout already on ER)
    B-->>C: fallback Receipt + bonus once
  end
```

**Never claim:** "commit succeeded so action/payout happened". Observe base tx `err == null`, Receipt account, ER token balance, base ATA separately.

## 8. Transaction routing table

| Flow | Actor / signer | Writable accounts | Destination | Preconditions | Confirmation / effect | Failure path |
|---|---|---|---|---|---|---|
| Init house/config | admin | Config, House, BonusVault | Base RPC | fresh, devnet | base tx confirmed | retry |
| Fund bonus/vault | admin/server | BonusVault / HouseVault | Base/ER token | devnet | balance observed | retry |
| Open episode | House authority (server) | House, Episode, CaseBook, PredictionBox, Receipt | Base RPC | `!has_active`; valid catalog | accounts created; phase Created | reject/rollback (no state) |
| Delegate group | payer (any) | House, Episode, CaseBook, PredictionBox | Base RPC | accounts owned; same TEE validator; batch ≤1,232 B | base confirmed; router `isDelegated` true / fqdn | retry batch; no live start until all delegated |
| Ensure HouseVault delegated | server/admin via eSPL | HouseVault token acct | eSPL / ER flow | devnet test mint | eSPL balance visible on TEE | P0 verify; fallback base vault only if documented |
| Activate episode | payer (any) | House, HouseVault, Episode | TEE RPC | delegated; `vault.amount ≥ locked+liability+reserve`; `!has_active` | House lock/active; phase Sealed/Permissions | fail closed; operator tops up/aborts pre-show |
| Init permissions | payer; PDA signs | Episode, CaseBook, PredictionBox, perms/vaults | TEE RPC | pre-funded permission rent; delegated | private no-member permissions; idempotent once | retry; if second call, reject benignly |
| VRF request | contestant S/sess | Episode, VRF program/queue (injected accounts) | TEE RPC (devnet-tee) | phase Sealed; queue allowlisted; nonce++ | request sig; pending; phase Dealing | timeout → abort gate |
| VRF callback | scoped VRF identity | Episode, CaseBook | TEE program callback | pending nonce/phase | assignment done; phase OfferPending | no retry callback; timeout abort |
| Make offer | any signer payer | Episode, CaseBook, Oracle feeds, House, HouseVault | TEE RPC | OfferPending; Oracle healthy; safe cap | offer+deadline stored; phase Offer | fail closed → Paused/retry/abort |
| Arm clock | any signer payer | Episode, House, Hydra program | TEE RPC | phase Offer; per-round crank; pre-funded rent | crank PDA stored; one-shot schedule | Hydra fail → client tick still works (cut label) |
| Predict | audience S/sess | Episode, PredictionBox | TEE RPC | Offer; before deadline; seat available; unique | sealed choice stored; count++ | inline error/race refresh |
| React (P1) | audience S/sess | Episode, AudienceRoom | TEE RPC | room active; live | count++ | non-blocking offline label |
| Contestant TAKE/OPEN | contestant S/sess | Episode, CaseBook, PredictionBox, House, HouseVault, Oracle | TEE RPC | Offer; before deadline; valid choice/case | reveal/accept; phases; payout locked | deadline race → refresh; timeout auto-open |
| Hydra tick | public cranker (verified) | Episode, CaseBook, PredictionBox, Oracle, House, scheduled metas | TEE RPC via Hydra Trigger | expected crank/position; deadline reached | auto-open default; advance | client tick after deadline |
| Client tick | any payer | same minus Hydra | TEE RPC | now ≥ deadline_ts + jitter | auto-open default; advance | early rejected |
| Finalize | any payer; fixed contestant payout | Episode, CaseBook, PredictionBox, House, HouseVault, contestant token acct, AudienceRoom, permissions, Magic context/actions | TEE RPC | terminal; !paid; vault sufficient; token accounts delegated same TEE | ER transfer once; House release; public flip; commit+action | retry finalize; action stripped → base settle; vault missing → pause/honest error |
| Base receipt/action | escrow (action) / any (fallback) | Receipt, BonusVault, contestant, committed accounts read | Base RPC | undelegated committed; receipt absent; paid flag | Receipt + bonus once | retry idempotent; verify digest |
| Abort show | any (after grace) / admin pre-start | House, Episode, CaseBook, PredictionBox, permissions, crank | TEE RPC | pre-terminal; grace | phase Aborted; House release; public flip; commit+undelegate | retry; base abort_refund receipt |
| Abort refund/receipt | any payer | Receipt | Base RPC | committed Aborted; House released | Aborted receipt only | retry idempotent |
| Withdraw test USDC | contestant | ER balance/authority, base ATA | Payments API / eSPL fallback | balance >0 | queued→settled; base balance observed | keep ER balance; retry; honest pending |
| Router discovery | any client/server | read-only | Magic Router | — | `isDelegated`, `fqdn`, routes | fallback base status/known TEE endpoint |

## 9. Module design (deep modules; seams)

| Module | Responsibility | Public interface / seam | Must not leak |
|---|---|---|---|
| `programs/banker` (Rust/Anchor) | Accounts, state machine, permissions, offer math, VRF/Hydra/action handlers, payouts, invariants | Anchor IDL + instruction set + emitted events | Host control; raw private state reads; unsafe arithmetic |
| `packages/chain` (TS) | Constants/PDA derivation/IDL types/formatters + **offer math mirror** for client/verifier | `deriveEpisodePda`, `deriveCaseBookPda`, `getPhase`, `formatMicroUsdc`, `computeOfferFromPrices` side-by-side with Rust tests | Artifact/IDL data; no server secrets |
| `apps/web` (Next app) | Screens, state derivation, burner/session/Phantom, direct TEE/base reads, `BankerStage`, proof UI | Route components + hooks (`useEpisode`, `useBurner`, `useOffer`, `useAudienceSeat`) | Private key to server, outcome logic in frontend |
| `apps/web/app/api` (server) | `/api/faucet`, `/api/episodes` setup, public read models, `/api/proofs`, `/api/leaderboard`, `/api/health`, `/api/payments` proxy | HTTP contracts in TRD §8 | House/faucet keys, hidden account reads, authoritative outcomes |
| `scripts/sim` | Python offer/economy simulation, strategy comparison, caps/conservation; writes report JSON | `offer_sim.py`, versioned result in docs/evidence | Not runtime |
| `scripts/e2e` | Devnet spike scripts, bot episode, audience bots, failure injection, privacy test, Playwright/axe | `spike-*.ts`, `devnet-episode.ts`, `privacy-test.ts` | Never fake tx sig; records real evidence |
| `scripts/verify` | Independent recompute of offer/assignment/payout/receipt; reads chain directly | `verify-episode.ts` | Trusting our server/cache |
| `scripts/ops` | Seed/deploy, proofs sync, faucet budget, docs check/handoff | `seed.ts`, `proof-sync.ts`, `check-docs.mjs` | Hand-edited green proof rows |
| `tools/shoot.mjs` | 390/1440 screenshots + optionally axe | CLI | — |
| `docs/reference` | Toolkit/setup/21st references, not runtime | — | Secrets |

**Deep-module seams (codebase-design):** `programs/banker` keeps all invariants; `packages/chain` is the only place PDAs/offer-math formatting live; web UI calls hooks and doesn't re-implement PDA seeds/offer math; scripts use the same shared mirror; tests compare Rust vs TS vs Python on vectors. This avoids three off-by-one copies.

## 10. State machine (canonical; details in WORKFLOWS §3)

```mermaid
stateDiagram-v2
  [*] --> Created: open_episode (base, nobody knows assignment yet)
  Created --> Delegated: delegate_group (House+Episode+CaseBook+PredictionBox → TEE)
  Delegated --> Sealed: activate_episode (vault lock/check) + init_permissions (private/no-member)
  Sealed --> Dealing: start_show / VRF request
  Dealing --> OfferPending: deal_callback (valid nonce)
  Dealing --> Aborted: VRF timeout / abort_show
  OfferPending --> Offer: make_offer (Oracle + curve + deadline)
  Offer --> OfferPending: OPEN(idx) reveal; next offer
  Offer --> Accepted: TAKE (payout=offer)
  Offer --> WonLastCase: OPEN at 2 remaining (lucky wins)
  Offer --> OfferPending: tick/client_tick auto-open default
  Offer --> Paused: Oracle invalid (make_offer fails closed)
  Paused --> Offer: feed healthy + re-issue offer (same round, no extra offer count)
  Paused --> Aborted: grace elapsed
  Accepted --> Finalized: finalize (payout once + flip public + commit+action)
  WonLastCase --> Finalized: finalize
  Aborted --> [*]: commit+undelegate + Receipt (abort_refund)
  Finalized --> [*]: base Receipt observed (action or settle_receipt fallback)
```

Guards: legal phase, signer/session, deadline, vault balance, nonce, masks, no double pay. `Paused` keeps round/offer count; recovery only with healthy Oracle within offer window or abort. Finalized is stored before commit; base receipt separate.

## 11. Failure, fallback and cut boundaries

| Risk | Fallback / failure path | Honest label on proof |
|---|---|---|
| VRF callback fails/times out | Wait grace → `abort_show` + abort receipt; no payout | VRF timeout test evidence |
| Oracle stale/invalid | `make_offer` fails closed → Paused → retry or abort after grace | Negative staleness test |
| Hydra fails | permissionless `client_tick` after deadline + jitter | "Hydra cut / fallback tick used" |
| Magic Action stripped/fails | base `settle_receipt` after commit observation; bonus/receipt once | receipt source=fallback; never green "action ran" |
| Payments API fails | server faucet + eSPL/withdraw fallback; base ATA test | "gasless cut; faucet/eSPL path" |
| eSPL wiring fights | fallback base vault payout path if needed; preserve eSPL for deposit/withdraw? document exact | label actual path; never claim instant ER eSPL if base-settled |
| SessionTokenV2 fails | burner signs each ER tx; session cut | "session cut; burner used" |
| Ephemeral Account fails | audience reactions disabled; predictions stay | "reactions cut; predictions kept" |
| Verification seats too many | seats cap 16 (label); spectator mode | UI shows n/16 |
| TEE unavailable/fails hard gate | concept cannot prove privacy; pivot Rip & Own within ~2.5h | do not fake privacy |

**Cut order (never silent; update LIMITS.md + proof):** SOAR/twist/audience prize draw → Payments API → AudienceRoom reactions → Hydra → Magic Action (keep base settle) → PER for prediction box (keep PER for CaseBook) → Session Keys → 6 cases→4 / offers→2 → stage animation. **Never cut:** hidden cases privacy, VRF deal, Oracle offer, TAKE/OPEN, eSPL/token payout, base receipt, abort/refund, no-wallet path, proof page, early submission.

## 12. Requirement traceability

| PRD feature | Architecture module(s) | Phase | Proof / test |
|---|---|---|---|
| F-01 landing/stage | `apps/web/components/landing`, stage, `/api/episodes` read | P2 | screenshots 390/1440, axe, no fake data check |
| F-02 no-wallet bootstrap | burner hook, `/api/faucet`, KV/rate limit | P2 | incognito Playwright, faucet caps tests |
| F-03 lobby/qualify | `/play`, API open orchestration, base open | P2 | browser E2E |
| F-04 VRF deal | `start_show`, `deal_callback`, `packages/chain` replay | P0/P1 | spike #3, nonce tests, deal sig |
| F-05 sealed case/predictions | PER init/update, CaseBook/PredictionBox | P0/P1 | spike #2 outsider null + flip |
| F-06 live stage | `/episode/[id]`, `useEpisode`, `make_offer`, choice | P2 | full episode E2E |
| F-07 audience | `/watch`, `predict`, seat logic, `useAudienceSeat` | P2 | prediction E2E + late/dup tests |
| F-08 Oracle offers | `make_offer`, offer math mirror, sim | P0/P1 | spike #4, offer recompute, staleness test |
| F-09 ER loop + session | TEE tx client, gum-sdk, session auth | P0/P1 | spike #1/#8, session negative tests |
| F-10 Hydra clock/fallback | `arm_clock`, `tick`, `client_tick` | P1 | spike #6, timing + early-tick test |
| F-11 eSPL bankroll/payout | `House`, `HouseVault`, `activate/finalize`, withdraw | P0/P1 | spike #5, conservation fuzz, payout E2E |
| F-12 Ephemeral room | `create_room`, `react`, `AudienceRoom` | P1 | spike #9 refund + base absence |
| F-13 Magic Action/fallback | `finalize` action + `settle_receipt` | P1 | spike #7 auth negative + fallback test |
| F-14 proof wall | `proofs.json`, `/proofs`, API, proof-sync | P3 | link checks; no dead rows |
| F-15 result/recap/share | result route, receipt read, `WithdrawPanel` | P2/P3 | E2E |
| F-16 points/leaderboard | Episode result codes, `/api/leaderboard`, `/leaderboard` | P1/P2 | deterministic points test |
| F-17 Payments API | `/api/payments/*`, flows | P1 (P0 spike) | gasless tx or cut label |
| F-18 Router | `getDelegationStatus` hooks, API | P1 | routed sig + router status evidence |
| F-19 rules/limits/docs | `/rules`, `LIMITS.md`, README, docs | P0/P3 | check-docs + incognito links |
| F-20 SOAR | stretch only | Stretch | not claimed unless built |

## 13. Observability, performance and ops

- **Evidence registry** `proofs.json` + `/proofs`; each row maps integration/claim to artifact; `scripts/ops/proof-sync.ts` checks links/status and writes; `tools/check-docs.mjs` validates docs.
- **Client tx log** per episode: step, instruction, signature, destination (base/TEE), status (submitted/confirmed/observed), timing; `/episode/[id]/proof` reads from receipts + proofs registry, not local-only.
- **Measured numbers:** ER action latency p50/p95, VRF request→callback p50/p95, TEE read, Hydra tick scheduled→actual, E2E settlement duration, gas/fees (ER zero; base fees), faucet latency. Report in README/proof/video only if measured; mark sample size.
- **Health checks:** `/api/health` verifies base RPC, TEE reachable/auth-lite? (can't without token; check endpoint), program ID, vault balances, faucet budget, live episode state age. Never exposes secrets.
- **Alerts/limits:** faucet budget server-side cap; rate limits; stage shows stale state + age; no hidden failure.
- **Performance budgets (PRD/TDR):** see TRD §10; check with Playwright screenshots, bundle sizes, `impeccable detect` clean at each UI phase, axe 0 serious/critical.
- **Ops runbook:** deploy program → seed → verify vault/balance → open episode → run browser + scripted E2E → proof-sync → video → submit; rollback Vercel; never upgrade program silently after proofs.
- **Docs truth loop:** after each sub-phase update `CURRENT-STATE`, `BUILD-PLAN`, `DECISIONS`, `OPEN-QUESTIONS`, `PROOFS`, `SESSION-LOG`, `state.json`.

## 14. Open architectural risks (watch list)

1. **House delegation/commit across episodes** — House must be undelegated after each episode for base reads, then re-delegated next episode. Verify delegation session fees, commit counts, propagation, and eSPL HouseVault staying writable in P0/P1. If re-delegation/HouseVault is too fragile, fallback to base-layer vault payout + eSPL only for sponsor deposits/withdrawals; log decision/cut.
2. **All accounts in one TEE delegation group** — base tx size limit 1,232 B → batch delegations; ensure all complete before activation; verify `getDelegationStatus` for each.
3. **PredictionBox/Episode commit size** — target <2KB each; test serialized sizes and commit; fallback shard boxes/episode results.
4. **Server setup key** — operator-only key power is limited by program; if server compromise concerns judges, explain/no-wallet flow and permissionless recovery; consider client-owned House next.
5. **Hydra scheduling/clock** — ER slots not guaranteed wall clock; calibrate and show actual observed jitter; never promise exact seconds.
6. **Availability** — TEE/RPC outage can pause live show; document trust/liveness limits honestly.
7. **Time** — all of the above are gated by P0 spike; if five hard gates do not pass within ~2.5h, pivot to Rip & Own.
