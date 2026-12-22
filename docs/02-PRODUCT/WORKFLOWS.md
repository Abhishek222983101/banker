---
doc: workflows
status: filled
last_updated: 2026-12-21 20:55 UTC
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# WORKFLOWS — BANKER

> **Six Documents #3 (journey half).** Process view of every actor journey. Screen-by-screen trigger/validation/loading/success/error detail is in `APP-FLOW.md`. Onchain accounts/instructions in `DATA-MODEL.md` and `SYSTEM-ARCHITECTURE.md`. Gates in `BUILD-PLAN.md`. Rendered journey + workflow diagrams: `docs/03-SYSTEM/diagrams/WORKFLOWS-{01,02}.{svg,png}`.

## 0. Workflow index and actors

| Actor | May trigger | Cannot do |
|---|---|---|
| **Sponsor / House admin** | One-time `init_house`; `open_episode` with catalog; fund `HouseVault` / `BonusVault`; pause new episodes | Change `CaseBook` after VRF callback; read hidden contents; alter offers; withdraw locked liability |
| **Contestant** | Qualify; choose lucky case; start show; TAKE/OPEN; finalize; withdraw winnings | Open lucky case; act after deadline; act twice per offer; read cases/predictions; change catalog |
| **Audience member** | Join room; predict TAKE/OPEN before decision; react; withdraw any won prize (if eligible) | Predict after decision; predict twice per round; read hidden predictions; change contestant choice |
| **Host/client UI** | Present; permissionless `make_offer`/`finalize`; `client_tick` after deadline + jitter; observe base action | Choose outcomes; privileged admin mutations; override permission/phase |
| **Hydra cranker** | Scheduled `tick` at deadline via Hydra Trigger | Tick early/outside `require_hydra_crank`; change prices |
| **VRF callback signer** | Scoped `deal_callback` with matching nonce | Spoof callback, replay, or call wrong program |
| **Verifier / judge** | Read public state; attempt outsider privacy read on TEE; open explorer/test links; run E2E/verify scripts | Read private accounts before finalization |

## 1. Journey map

```mermaid
flowchart LR
  L[/Landing /] -->|"Play a case"| Q[/Lobby + qualify/]
  L -->|"Join audience"| A[/Audience watch/]
  L -->|"Replay"| R[/recorded episode proof/]
  Q -->|"pick lucky case, create"| E[/Live episode/]
  E -->|"TAKE / OPEN / timeout"| E
  E -->|"terminal + finalize"| RES[/Result recap/]
  E -->|"join link"| A
  A -->|"predict before decision"| A
  A -->|"after decision"| RES
  RES -->|"Verify"| P[/Proofs + receipt/]
  L -->|"Proof"| P
  L -->|"Leaderboard"| LB[/Season points/]
  A --> LB
  E -.->|"VRF timeout / Oracle fail / abort"| X[/Aborted + refund/]
  X --> P
```

## 2. Primary journeys

### J-01 — First visit: understand the show in 10 seconds
- **Trigger:** someone opens `/` (shared link, X post, submission URL, QR at live show).
- **Precondition:** none; no wallet required.
- **Happy path:**
  1. Hero loads with one-line pitch and `BankerStage` in `replay`, `live`, `empty` or `demo` state (honest tag). The stage is the one rich visual: six cases, Banker offer board, ticker strip, audience prediction bar.
  2. Visitor can interact with the recorded/live stage: select a case/open, see reveal + offer recompute in a replay; "Try to peek" links to `/proofs#privacy` or runs a real TEE read if an episode is live.
  3. Scroll follows Bunker structure: stack strip → how an episode runs (deal → offer → decision → settle) → three load-bearing jobs (sealed, priced, settled) → 90-second judge tour → why now → "the Banker's rule" → sponsors/builders → FAQ → final CTA → footer.
  4. Primary CTA routes to `/play`; quiet secondary routes to `/episode/<current>/watch` if a live episode exists, otherwise "See the proof".
- **Alternate/exit:** proof link, GitHub, rules, FAQ.
- **Failure:** if live/replay API fails → stage renders labelled `DEMO` or `EMPTY` with retry; no fake live numbers. If WebGL/canvas fails → static cases/offer with text equivalent.
- **Outcome:** visitor knows the format, sees one real signature moment, and has one obvious next action.
- **Acceptance:** AC-01, AC-15, AC-18; landing gate in `BUILD-PLAN P2`.

### J-02 — Contestant opens a full episode (no wallet extension)
- **Trigger:** "Play a case" on `/` or direct `/play`.
- **Precondition:** House funded with test USDC; faucet server running; episode capacity available.
- **Happy path:**
  1. **First-use bootstrap** (`/play`): client generates burner keypair locally if no wallet; shows address and balance; server faucet `/api/faucet` drips devnet SOL + test USDC once per wallet/IP/day (rate-limited). Optional Phantom connect for existing users. Nothing secret sent to server.
  2. **Qualify:** answer short free skill question (e.g., "Which choice risks more?") or press "Continue as invited guest" for the pilot; qualifies without payment. `F-03`.
  3. **Pick a lucky case:** six case backs; choose `lucky_case`; clear rule: "Your lucky case stays sealed until the end." Confirm.
  4. **Create/open:** client calls `/api/episode/create` (server sponsors setup using House key, no outcome power) or builds base tx directly; `open_episode` creates Episode/CaseBook/PredictionBox, locks liability, delegates to TEE, initializes no-member permissions. Shows stepper: Funded → Sealed → Dealt. Every step has a tx chip/explorer link; failure reason plain.
  5. **Deal:** UI calls/auto-nudges `start_show` on TEE; VRF pending state shows "Dealing cases…" with VRF request signature; callback arrives → "Dealt. Nobody can peek." Optionally show outsider-peek button (returns null).
  6. **Live show:** `arm_clock` (Hydra) and `make_offer`; stage enters Offer with live offer board + countdown + ticker strip + audience bar. Phase is driven by chain state; if nobody calls make_offer, client calls it permissionlessly.
  7. **Decide:** big **TAKE THE OFFER** (hold-to-confirm) and **OPEN A CASE** (then pick a non-lucky case). With SessionTokenV2 (P1), first decision may prompt one wallet/session approval, later moves sign silently with session key; burner users sign locally without popups. During the decision, UI updates `Offer`/cases/countdown from chain.
  8. **Open loop:** on OPEN, staged reveal animation (lid lift) uses on-chain reveal data only; new offer is computed from remaining hidden cases + live prices; repeat until TAKE, final OPEN leaves lucky case, or timeout (auto-open).
  9. **TAKE/Win:** terminal state shows "Offer accepted" or "Lucky case wins"; triggers `finalize` (permissionless, client auto-calls); payout appears in test-USDC balance; permission flip + commit + Magic Action receipt/bonus observed. If Magic Action missing, client calls base `settle_receipt` after commit landing.
  10. **Peak-end:** result screen with payout, full case reveal, live offer history, your choices, audience prediction score, tx/proof links, recap share text, "Play again / Watch next / Withdraw / View proof".
- **Timeout/abort branches:** no decision → `tick` auto-opens default case; VRF no callback → after grace abort/refund; Oracle stale → show paused; if grace expires abort/refund; all surfaced with plain reason and tx link.
- **Postcondition:** base receipt exists, liability released, all case contents public, contestant has withdrawable test USDC (or abort recorded).
- **Acceptance:** AC-01–AC-08, AC-11–AC-14.

### J-03 — Audience member joins free, predicts and reacts
- **Trigger:** "Join audience" on landing, `/play` invite, or share link `/episode/[id]/watch`.
- **Precondition:** episode exists and phase is before terminal; audience seats may be capped at 16 predictions (displayed live: "Seats 12/16"); unlimited spectators.
- **Happy path:**
  1. Route opens mobile-first audience view: big **TAKE** / **OPEN** prediction buttons, cases status, countdown, offer board, live prediction count. If no burner exists → create locally + faucet SOL for session token/reaction (faucet P1); if gasless/Payments needed, fallback to read-only spectator (no SOL needed to watch). Prediction instruction on TEE may be free on ER but account/session setup may need SOL; P0 faucet handles.
  2. If a prediction seat is available, choose **TAKE** or **OPEN** before contestant decision; submission goes to private `PredictionBox`; UI confirms "Sealed. Your pick is hidden until the decision." Optional reaction buttons (P1, Ephemeral Account room): clap, gasp, "open it" etc.; counts update live.
  3. When contestant decides, program reveals correctness for that round; audience chips flip; correct seats earn +1 Champion Points; wrong show "Not this time"; spectator can predict next round in the same episode until seats/rounds end.
  4. Final result screen: your accuracy, points, leaderboard position (if `/leaderboard` live), share link, sponsor/prize note, proof link (prediction box made public at finalize).
- **Alternate paths:** prediction seats full → spectator mode with reactions and "challenge a friend" share; decision already made → next round available; episode terminal → result recap; no burner and faucet unavailable → read-only mode with honest line, no fake submit.
- **Failure branches:** duplicate/late/wrong-signer reverts mapped to plain inline error and refreshed phase; RPC stale → last-good state with "stale Ns" and retry; TEE auth fail → re-auth token silently once, else spectator fallback.
- **Postcondition:** prediction record sealed, points updated publicly, no financial stake.
- **Acceptance:** AC-09, AC-10, AC-14.

### J-04 — Settlement, proof and withdrawal
- **Trigger:** episode reaches terminal (`Accepted` or `WonLastCase`) or is aborted.
- **Steps:**
  1. Client calls `finalize` on TEE; program flips CaseBook/PredictionBox public, closes AudienceRoom, transfers payout once, commits+undelegates Episode/CaseBook/PredictionBox with Magic Action. UI shows pending commit state.
  2. Poll base RPC for undelegation/commit; observe `EpisodeReceipt`/action effect (`settle_receipt` fallback if action stripped/failed after grace). Show "Settled on base" only after independent observation; never equate commit success with action success.
  3. `/episode/[id]` result updates with receipt signature + explorer links; `/proofs` row counts update; `LIMITS.md`/cut labels remain honest.
  4. **Withdraw:** contestant clicks "Withdraw test USDC to wallet/base ATA". Preferred: Payments API gasless withdraw; fallback: eSPL/faucet/server burner. Pending/queued states shown; only claim settled after base ATA balance observed. If withdraw fails, balance remains on ER and tx/error shown.
- **Failure branches:** missing/closed token account → held/retry path per Bankroll pattern; base RPC lag → show "confirming" + age, retry; action missing → fallback; commit not landing → retry finalize from terminal state.
- **Acceptance:** AC-07, AC-08, AC-16, AC-17.

### J-05 — Timeout, VRF failure, Oracle failure, abort
- **Trigger:** deadline passes; VRF pending beyond grace; Oracle read invalid; pre-start stall; unrecoverable loop.
- **Happy path (timeout):** any client (small 0–3s jitter to avoid races) calls `client_tick` after `deadline_ts + jitter`; opens default case; advances; show continues. If Hydra fires first, verify `require_hydra_crank`; client tick then no-ops or reverts benignly.
- **VRF failure:** pending beyond `VRF_TIMEOUT`; any client calls `abort_show` on ER (or if callback never landed in time); remaining unopened evidence public; commit+undelegate; House liability released in the committed abort state; base `abort_refund` writes an idempotent Aborted Receipt; UI shows "Show voided — no prize; no one paid to enter."
- **Oracle failure:** `make_offer` fails closed; show paused with error; after `ORACLE_GRACE` abort path available; never settle stale price.
- **Pre-start stall:** anyone closes/undelegates and releases liability after open deadline.
- **No backend dependency:** all recovery calls permissionless and idempotent; tests cover repeated calls, early ticks, unauthorized tick, wrong nonce, abort twice.
- **Acceptance:** AC-04, AC-11, AC-12, AC-13.

### J-06 — Judge tour (90 seconds, no wallet)
- **Entry:** landing "90-second tour" or `/proofs`.
- **Path:** 1) Stage replay/live — see show flagship moment. 2) `/play` or pre-created demo episode — start/see live no-wallet flow. 3) Audience `/episode/[id]/watch` — predict free, see sealed state. 4) `/proofs` — every integration row, privacy test, E2E evidence. 5) README first screen + 90s video + live URL.
- **Outcome:** judge can verify claims without trusting our narrative.
- **Acceptance:** AC-01, AC-14, AC-15, incognito link check.

### J-07 — Sponsor funds and opens an episode (operator path)
- **MVP interface:** operator script/CLI + admin route not exposed to public; no sponsor self-serve UI in v1.
- **Steps:** admin `init_house(config, bonus_vault)` once; sponsor mints/obtains devnet test USDC (faucet/burner); funds `HouseVault` ≥ Σ case caps + buffer; approves catalog (6 `{feed, qty, cap_usd, label}`) via `open_episode`; locks liability; creates/delegates episode accounts; bonus vault funded in devnet SOL.
- **Guardrails:** cannot alter catalog after deal; cannot read cases; cannot unilaterally pay/abort a live fair show; can pause *new* episodes; admin cannot withdraw locked liability.
- **Outcome:** episode ready, liabilities tracked, receipt/proof template created.

### J-08 — Verify/replay a finished episode (public)
- **Trigger:** `/proofs` or `/episode/[id]/proof` link.
- **Steps:** read Receipt (public base) → read committed Episode/CaseBook/PredictionBox → recompute offer from historical Oracle snapshots? (MVP: link to offer transaction inputs/signature + offchain recompute script from captured feed accounts; not trust a server) → compare payout/transfer + receipt; read VRF callback sig; view prediction reveal; run local verifier `scripts/verify-episode` for conservation/recompute.
- **Failure labels:** if something could not be independently verified, row says `not verified`/`cut`, never green.
- **Outcome:** full public audit trail.

## 3. Episode workflow state machine

```mermaid
stateDiagram-v2
  [*] --> Created: open_episode (liability locked)
  Created --> Delegated: delegate Episode/CaseBook/PredictionBox to TEE
  Delegated --> Sealed: init_permissions (private/no members)
  Sealed --> Dealing: start_show / VRF request (nonce)
  Dealing --> OfferPending: deal_callback (valid nonce)
  Dealing --> Aborted: VRF timeout / cancel
  OfferPending --> Offer: make_offer (Oracle, factor curve, deadline)
  Offer --> OfferPending: OPEN(idx) -> reveal, masks, next offer
  Offer --> Accepted: TAKE -> payout_amount = offer
  Offer --> WonLastCase: OPEN at 2 -> lucky case wins
  Offer --> OfferPending: timeout tick -> auto-open default
  Offer --> Paused: Oracle invalid (fail closed)
  Paused --> Offer: feed healthy + retry only if same deadline allows (implementation choice)
  Paused --> Aborted: grace elapsed
  Accepted --> Finalized: finalize (payout once, flip perms, commit+action)
  WonLastCase --> Finalized: finalize
  Aborted --> Refunded: abort_show commit (House liability released) + base abort_refund Receipt
  Finalized --> Settled: base receipt observed / settle_receipt fallback
  Finalized --> Finalized: repeat finalize is rejected/no-op
  Settled --> [*]
  Refunded --> [*]
```

**Transition guards (source of truth: program):**
- Only `Offer` accepts TAKE/OPEN, and only before deadline with contestant signer/session.
- `OPEN` requires unrevealed non-lucky index; `TAKE` requires no prior terminal.
- `tick` allowed only via Hydra `require_hydra_crank` for active crank, or permissionless `client_tick` when `Clock.unix_timestamp >= deadline_ts + jitter`.
- `make_offer` only in `OfferPending`; Oracle healthy; offer ≤ safe cap.
- `finalize` only terminal; transfers payout exactly once; permissions public; commit+undelegate.
- `abort_show` only pre-terminal and after grace unless pre-start; idempotent guard.
- Base `settle_receipt`/`abort_refund` only once, only on undelegated committed state.

## 4. Cross-cutting workflows

### 4.1 Data refresh and live truth
- Client subscribes/polls chain/TEE every 1–2s during live show; pauses when tab hidden; derives UI phase from account data, not local timers alone. Countdown computed from onchain `deadline_ts` + measured clock offset (honest ±1s).
- Optimistic animation only for local press (button feedback) — never fabricated outcomes or balances. All displayed values carry `DataTag` (`live`, `replay`, `demo`, `stale`, `cut`).
- Transaction toasts: pending → confirmed with signature → observed effect (e.g. receipt) as separate step.

### 4.2 Failure recovery matrix
| Failure | User sees | Automatic action | Manual/fallback |
|---|---|---|---|
| VRF request pending > threshold | "Dealing… still waiting on VRF" + request sig | poll; auto retry only if policy permits and no callback committed | "Void episode" after grace → abort/refund |
| Oracle invalid/stale | "Market feed stale — show paused" + age | retry health check | retry make_offer; abort after grace |
| Hydra not firing | countdown reaches 0; "Opening default case…" | client_tick with 0–3s jitter | any browser can tick; sponsor abort if unrecoverable |
| Magic Action stripped | "Settled without action — finalizing receipt" | observe base, then settle_receipt | permissionless settle; proof distinguishes |
| Commit not landing | "Settling on base…" + pending | poll getSignatureStatus/base owner | retry finalize/settle; honest stuck state impossible to hide |
| Faucet exhausted | "Faucet limit reached; try again at HH:MM or connect wallet" | optional Phantom/embedded path | admin top-up; no payment required |
| Prediction seat full | "16/16 prediction seats taken; watching as spectator" | reactions still available | share link/next episode |
| TEE auth fails | "Session expired — reconnecting" | refresh token once | spectator replay/read-only |
| AudienceRoom unavailable | "Reactions offline" | non-blocking; predictions still work | none needed |

### 4.3 Secrets and identities
- Burner private key generated and stored client-side only (encrypted/localStorage or session memory per spec); never sent to our API/logs. Server sees pubkey only. Faucet key and house/admin keys server-side environment or `.keys/` ignored; never in client bundle. Session key scoped to BANKER program, contestant/audience authority, expiry ≤1 week; withdrawals/admin wallet-only.
- Audience predictions bound to pubkey/seat; bots generated by E2E script with keys not reused for sponsor/house.

### 4.4 Observability / proof writes
Every onchain action produces a typed event/record appended in `docs/evidence/notes`/`proofs.json` (phase P1+). `/proofs` is generated from `proofs.json` + live checks; no hand-typed green rows. Each row: integration, claim, artifact type, signature/test path, observed status, limitation. Update `CURRENT-STATE` and `BUILD-LOG` per phase.

## 5. Workflow acceptance summary

| Journey | Required before demo | Gate |
|---|---|---|
| J-01 landing | Hero stage, section map, mobile/desktop, no fake numbers | P2 gate / design audit |
| J-02 contestant episode | Full no-wallet episode; TAKE or last-case close; payout; proof | P1 + P2 gate |
| J-03 audience | Prediction before decision; reveal correctness; points | P2 gate |
| J-04 settlement/withdraw | Independent base observation; fallback; withdraw truth | P3 gate |
| J-05 failure/abort | Tests for timeout, bad Oracle, abort/refund | P1/P3 tests |
| J-06 judge tour | Fresh incognito at 390/1440 | P3/P4 |
| J-07 sponsor path | House funded/open liability tracked (script ok) | P1 scripted E2E |
| J-08 public verify | Verifier reads receipts and recomputes | P3 proof |
