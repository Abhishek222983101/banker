---
doc: app-flow
status: proposed-ready-for-Q001
last_updated: 2026-12-21 21:00 UTC
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# APP-FLOW — BANKER

> **Six Documents #3 (screen/action half).** Every screen, path, action state and navigation rule. Journeys and failure recovery are in `WORKFLOWS.md`; visuals in `LANDING-SPEC.md` / `DESIGN-SYSTEM.md`; components in `COMPONENTS-21ST.md`.

## 1. Entry points

| Entry | Route / source | First screen | Who |
|---|---|---|---|
| Landing / launch link | `/` | Landing hero stage | Everyone |
| Direct contestant link | `/play` | Lobby/qualify | Contestant, judge |
| Audience invite link | `/episode/[id]/watch` (also QR at live show) | Audience watch | Audience |
| Live episode link | `/episode/[id]` | Live show/result | Contestant, spectator, judge |
| Proof link | `/proofs`, `/episode/[id]/proof` | Proof wall / episode proof | Judge, verifier |
| Leaderboard | `/leaderboard` | Season Champion Points | Audience, contestant |
| Rules/limits | `/rules`, `/LIMITS` (GitHub) | Rules page | Everyone |
| Recorded replay | `/episode/[id]` terminal state or landing stage `REPLAY` | Result/replay | Everyone |
| Deep links | `/episode/[id]?round=2`, `/proofs#privacy`, `/how` anchors | Same route, scrolled/highlighted | Judges |
| External | GitHub README, demo video, X post, submission form | Repo/video/live URL | Judges |

Every route works at 390 px and 1440 px with no wallet extension. Wallet connect is optional.

## 2. Screen inventory

| ID | Route | Purpose (one job) | Primary action | Required data | Key components |
|---|---|---|---|---|---|
| **S-01** | `/` | Understand BANKER in 10 seconds and see one show moment | **Play a case** → `/play`; secondary: **See the proof** → `/proofs` (or Watch live if an episode is live) | Latest live/replay episode summary, House status, proof counts, live feed metadata with ages | `SiteHeader`, `BankerStage` (signature), `StackStrip`, `EpisodeStory`, `LoadBearingTabs`, `JudgeTour`, `WhyNow`, `OneRule`, `SponsorBuilderPanel`, `FAQ`, `FinalCta`, `SiteFooter`, `DataTag`, `ProofChip` |
| **S-02** | `/play` | Qualify free, create/resume an episode, pick lucky case | **Open the show** | House funded/open capacity, faucet availability, prior burner/episode cookie, current episodes | `LobbyShell`, `BurnerCard`, `QualifyQuestion`, `CasePicker` (6 cases), `OpenStepper`, `FeeNote`, `RulesSummary`, `ErrorState`, `Toast` |
| **S-03** | `/episode/[id]` (live, contestant/spectator) | Run the live show on one stage | **TAKE THE OFFER** / **OPEN A CASE** (contestant); spectators see **Join audience** → `/watch` | Episode account (phase, masks, offer, deadlines, contestant, lucky case, revealed cases, predictions count), CaseBook public reveals after phase, Oracle ticker reads, VRF/deal status, payout status, receipt | `ShowTopBar`, `BankerStage` (live variant), `CaseGrid`, `OfferBoard`, `Countdown`, `DecisionPanel` (`HoldToConfirm`, `OpenCasePicker`), `BankerLine`, `AudienceTicker`, `RevealOverlay`, `ProofDrawer`, `TxToast` |
| **S-03R** | `/episode/[id]` terminal (result) | Peak-end: what happened, what I won, verify it | **Play again** / **Verify proof** / **Withdraw** | Final Episode, Receipt, all cases, prediction results, leaderboard delta, base receipt/action status | `ResultRecap`, `CaseRevealGrid`, `PayoutCard`, `PredictionScore`, `ReceiptStamp`, `ProofLinks`, `ShareRecap`, `WithdrawPanel`, `NextEpisodeCTA` |
| **S-04** | `/episode/[id]/watch` | Audience plays along free from a phone | **TAKE** / **OPEN** prediction (before decision); reactions (P1) | Episode phase/deadline/offer/decision public, own seat/state, prediction box seat count, reactions room state, points | `AudienceTopBar`, `AudienceOfferBoard`, `AudienceCountdown`, `PredictButtons`, `SeatStatus`, `ReactionBar`, `AudienceResultStrip`, `SpectatorFallback` |
| **S-05** | `/episode/[id]/proof` | Verify one episode step by step | Open explorer/recompute script | Receipt, committed accounts, tx signatures (VRF, Oracle reads/deal/open/decision/tick/finalize, action/payout, withdraw), privacy test, replay metadata | `ProofHeader`, `ProofStepper`, `OfferRecompute`, `PrivacyTest`, `ProofWall` rows, `ReceiptStamp`, `TxTable` |
| **S-06** | `/proofs` | Show every claim opens something real | Filter/click a row | Integration claims registry + evidence artifacts/statuses, privacy test result, cuts/limits, program IDs | `ProofWall`, `ProofSummary` (`N/M verified`, `K cut`), `IntegrationTable`, `ExplorerLinks`, `Tabs`, `DataTag` |
| **S-07** | `/leaderboard` | Season Champion Points (free audience league) | Open my seat / next episode | Points per burner pubkey, seat history, bot labels, episode list; no financial stakes | `LeaderboardPodium` (re-tokened), `LeaderboardTable`, `MyPointsCard`, `EmptyState` |
| **S-08** | `/rules` | Clear rules, fairness invariants, limits, no-paid-entry statement | **Play** / **See proof** | Static canonical rules + config values (factor curve, caps, test USDC disclaimer), link `LIMITS.md` | `RulesArticle`, `FormulaBox`, `LimitsPanel`, `FAQ` |
| **S-09** | shared chrome | Consistent shell, proof at hand, mobile nav | Primary route CTA | Network tag (`DEVNET`), proof route, wallet/burner chip, skip link | `SiteHeader`, `MobileSheet`, `SiteFooter` (halftone wordmark), `BurnerChip`, `DataTag` |
| **S-10** | `/api/*` (non-UI) | Read models, faucet, tx submit helpers; no outcomes | n/a | Chain/TEE reads, rate-limit cache | Route contracts in `TRD.md §8` |

**Not screens (v1):** sponsor self-serve dashboard, creator studio, account settings, fiat on-ramp, admin pages. Operator commands are CLI/scripts; `/api/admin/*` absent.

## 3. Primary journey — contestant, first visit → result

| Step | Screen | Action / trigger | Validation | Loading state | Success state | Error state | Next |
|---:|---|---|---|---|---|---|---|
| 1 | S-01 `/` | Click **Play a case** | Link always valid | Route loading skeleton | `/play` loads | n/a | S-02 |
| 2 | S-02 `/play` | Auto-create burner key; request faucet | Keypair generated in browser; faucet rate limit by wallet+IP/day; existing burner reused | "Creating your seat…" <400ms; faucet spinner with label | `BurnerCard` shows address, SOL/test-USDC balances, "No extension needed"; if faucet exhausted shows retry time + optional Phantom | Plain reason + Retry; burner stays; no secret logged | same |
| 3 | S-02 | Answer qualify question / invite guest | One choice; explanation; free | Button pressed → checking | Qualify badge "Qualified — free entry"; rules line | Invalid choice → inline explanation, retry; skip not paid | same |
| 4 | S-02 | Select lucky case (1–6) → **Open the show** | One case; House funded/capacity; catalog ready | Stepper: Funding vault → Sealing cases → Delegating → Dealt (each step tx chip) | Reserved lucky case; route `/episode/[id]` with setup progress overlay | At any step: plain error + signature if exists; **Retry step**; cancel releases liability if pre-deal | S-03 |
| 5 | S-03 | Auto `start_show` / VRF deal; try-to-peek button | pending VRF; phase `Dealing` | "Dealing cases onchain…" with VRF request link and elapsed; offer board skeleton | "Dealt. Nobody can peek."; peek attempt returns null (or honest cut); phase `OfferPending` → offer | VRF timeout → "Void show" enabled after grace; link to abort | same |
| 6 | S-03 | `make_offer` auto-nudge when OfferPending | Oracle healthy; phase; no pending offer | Offer board animates digits from previous/zero? **No count-up from fake zero** — renders computed value; enter transition | Offer + countdown + ticker + Banker line; `DataTag live` + freshness; audience count; offer formula disclosure link | Oracle stale/invalid: paused panel "Market feed stale — show paused"; Retry; abort after grace | same |
| 7 | S-03 | Press **TAKE THE OFFER** (hold 0.8s) | Phase Offer; before deadline; contestant signer/session; 0.8s hold completes | Button fill progress, disabled while submitting; tx toast pending | Accepted state → "You took the offer"; auto-finalize | Early deadline / wrong signer / RPC → toast + inline error, state refresh; if deadline passed → timeout path | S-03 terminal / S-03R |
| 8 | S-03 | OR press **OPEN A CASE** → pick case card | Phase Offer; before deadline; index unrevealed and not lucky; contestant auth | Selected case outline; submit spinner; pending tx | Reveal overlay (lid lift, 300–500ms, reduced-motion instant) shows "Case 4: 0.12 SOL · $23.40"; masks update; next offer computes | Invalid case (lucky/revealed) disabled with reason; timeout race → refresh to current phase | S-03 next round |
| 9 | S-03 | Loop decisions / automatic timeout | same as 7–8; at 2 remaining, OPEN leaves lucky case | same | If last case: "Lucky case wins!" terminal → auto-finalize | same | S-03R |
| 10 | S-03 / S-03R | Auto `finalize`, then observe base | Terminal; payout once; permissions public; commit; action/fallback | Stepper: Paying test USDC → Publishing cases → Committing → Base receipt | "Paid 42.10 test USDC" + receipt observed + SOL bonus observed/labelled; permission flip proof; tx links | Action stripped → fallback `settle_receipt` pending; commit lag → "Confirming on base" with age; retry | S-03R |
| 11 | S-03R | **Withdraw test USDC** | ER balance > 0; withdraw endpoint available | "Withdrawing…" pending/queued state | Base ATA balance observed; tx link; "Withdrawal settled" | Pending/queued/error; funds remain on ER; honest fallback path + retry | same |
| 12 | S-03R | **Verify proof** / **Share recap** / **Play again** | Receipt exists or latest state | route load | `/episode/[id]/proof` / copy share / S-02 | proof missing (pre-settlement) → labelled pending | S-05 / S-02 |

**Contestant stage layout (390):** top bar (phase, DEVNET, burner) → Banker offer board (offer big, countdown, EV/rule link) → ticker strip (horizontal scroll) → case grid 3×2 → decision panel pinned thumb zone (TAKE hold / OPEN) → audience strip → proof drawer. **1440:** 12 cols — left 4 rail (Banker line, live Oracle ticker, audience bar, proof log), centre 5 stage (offer + cases + reveal), right 3 decision/audience/proof details. One primary filled action at a time (overlay picker turns primary into case selection).

## 4. Alternate journeys

### 4.1 Audience journey (S-04)
1. Open `/episode/[id]/watch`; if no burner → generate locally; room join (Ephemeral Account P1) & seat check.
2. If live: show phase/offer/countdown; prediction buttons enabled only while `Offer` and before deadline and seat available. Tap **TAKE** or **OPEN** → "Sealed, hidden until the decision" (no result preview; no counts of choices leaked before decision — show only "N predictions sealed").
3. When contestant decides, round result reveals; chips flip correct/wrong; points +1 for correct; buttons disabled until next offer. If spectator after decision → "Next round starts soon."
4. Terminal → result strip with accuracy, points, leaderboard link, share to bring a friend.
- **No SOL fallback:** if faucet cannot fund session/PredictionBox, read-only spectator view still shows show and reactions-off; predictions disabled with plain explanation.
- **Late tap race:** instruction rejected; UI refreshes phase and explains "The contestant decided first."
- **Already full:** "Prediction seats full (16/16). Watching as spectator" + reaction bar if available.
- **Reconnect/reload:** burner restored from localStorage; seat state read from chain; idempotent.

### 4.2 Judge tour
Landing `Judge tour` anchor → stage replay + "Try to peek" link → `/proofs` rows → `/play` no-wallet test → `/episode/[id]/watch` audience view → result/proof. Each stop one line and a link. Desktop judge path uses 5 cards; mobile vertical list; **no hidden swipe-only content**.

### 4.3 Replay / recorded episode
- `/episode/[id]` for a terminated episode renders result + full reveal with replay controls (step through reveals/offers if time; else static timeline). Landing hero uses latest finished episode if available; else labelled `DEMO` seed or `EMPTY` start CTA. Replay data must come from actual chain state/receipt; any illustrative staging labelled `DEMO`.

### 4.4 Abort / timeout / paused
- Timeout while contestant idle: UI counts to 0, shows "Opening default case…", spinner; any client tick; reveal follows. No user action needed.
- Paused Oracle: modal/panel over stage with market feed age + retry; no TAKE/OPEN; after grace "Void and release prize" button; then abort result.
- VRF timeout: "Deal didn't land — void show" after grace; clicking `abort_show` → base refund; result shows Aborted with tx.
- Wrong network/wallet: clear banner "Switch to Devnet" / burner fallback; never send mainnet tx.

### 4.5 Withdraw / no-wallet errors
- No ER balance: Withdraw disabled with helper "Win a case first." Not a dead button.
- Faucet exhausted: message with reset time; Phantom connect alternative; read-only spectator.
- Payments API unavailable: show fallback status; do not promise instant; keep ER balance visible.

## 5. Action specification matrix (every interactive control)

| Action | Trigger | Client validation | Server/program validation | Loading | Success | Error | Next |
|---|---|---|---|---|---|---|---|
| **Connect Phantom** | optional button on S-02/S-09 | provider present, devnet | tx signer must match | connect spinner | shortened address + balance | no provider / rejected / wrong cluster | same or S-02 |
| **Create/resume burner** | first load S-02/S-03/S-04 | none | faucet rate-limit wallet+IP/day | <400ms create; faucet pending | address + balances visible, key only local | storage blocked → session-only key warning; faucet limit | same |
| **Qualify** | S-02 choice | one option selected | free; no paid path | check 150ms | qualified badge | wrong choice inline | pick lucky case |
| **Pick lucky case** | S-02 case card | one of 6; not locked | House open capacity | selection state | chosen case marked, confirm enabled | capacity full → waitlist none, "no open show now", try later | open show |
| **Open the show** | S-02 primary | qualify + lucky + burner | House funded; liability safe; tx success at each step | step stepper + tx chips | episode created/sealed/dealt, route to S-03 | step failure, retry only failed step; pre-deal cancellation | S-03 |
| **Try to peek** | S-03/S-05 | live episode only | TEE read with outsider key must null | "Trying…" 600ms max | "Returned null — sealed" + timestamp/key fingerprint | if TEE/unavailable: labelled "could not test now" no green | same |
| **Nudge deal/make_offer** | automatic on phase pending | needed phase | program checks | button/spinner if manual | phase advances, tx link | pending timeout | same |
| **TAKE THE OFFER** | press-and-hold 0.8s | phase Offer, before deadline, hold complete | signer/session + deadline + phase | hold progress → tx pending | Accepted, auto-finalize | early deadline/rpc → inline + refresh | terminal |
| **OPEN A CASE** | button then case card | phase Offer, before deadline, case selectable | index, masks, non-lucky, deadline, auth | selected card → tx pending | reveal overlay, next offer | invalid/race inline refresh | next round |
| **Predict TAKE / OPEN** | S-04 tap | live Offer, seat available, not already predicted, burner | before decision, one per seat/round, signer auth | button pressed → pending | sealed chip, "hidden until decision"; seat count | late/duplicate/seat full/faucet → inline, fallback spectator | wait result |
| **React** (P1) | S-04 reaction buttons | room open, session/burner | Ephemeral Account live | optimistic local chip with pending style | count updated, tx/sig or ER tick | offline → "reactions offline" | same |
| **Finalize / Retry settle** | automatic or button | terminal, not observed | program terminal/payout/commit/cap | stepper state | base receipt observed + tx links | action missing → fallback button; lag → age/retry | result |
| **Withdraw** | S-03R button | balance > 0 | Payments API/eSPL | pending/queued | base balance observed + tx | error; keep ER balance; retry | same |
| **Share recap** | S-03R | receipt/share data present | token-free URL | copy feedback | "Copied" toast | clipboard blocked → selectable text | same |
| **Join audience** | S-03/S-01 link | episode id valid | episode exists, not aborted | route load | S-04 view (auto); if terminal → result spectator | not found → landing with "episode not found" toast | S-04/S-03R |
| **Retry RPC** | any error state | none | none | spinner | data refreshed | still failing, stale age shown | same |
| **Switch network** | banner | provider | devnet chain id | prompt | devnet confirmed | wrong network persists | retry |

**Targets:** all buttons ≥44px tall (desktop and mobile); hold-to-confirm only on TAKE/WITHDRAW (destructive/terminal money action), 0.8s hold with visible fill and keyboard alternative (Space/Enter hold or press-and-hold via key repeat + confirm dialog). **No double submit:** buttons disabled while pending; idempotency from program state.

## 6. Navigation rules

- **Global header:** wordmark `BANKER` left (links `/`), nav: `The show` (`/#show` / `/episode/current` when live), `How it works` (`/#how`), `Proofs` (`/proofs`), `Leaderboard` (`/leaderboard` P1), overflow `Rules`, `GitHub`; right: `DEVNET` chip, burner chip, primary CTA `Play` or `Watch live` depending on live state. Mobile: bottom sheet; max 5 primary destinations.
- **Back behavior:** browser back always works; modals/pickers are URL-addressable or dismissible with Esc/back; closing decision picker returns to Offer without losing state. `/episode/[id]` is canonical; role contexts (`contestant` vs spectator) read from burner/contestant pubkey + explicit Join audience link, not hidden query auth.
- **Deep links:** `/episode/[id]` safe for any phase (renders matching state), `/episode/[id]/watch`, `/episode/[id]/proof`, `/proofs#<integration-id>`, `/#judge`, `/rules`. Invalid/unknown episode → not-found state with `Play a case` and `Proofs`.
- **Redirects:** `/play` when episode already open & live → banner "Resume live show" + route button (do not force; user may open another). Terminal → result. No mandatory redirect that traps back button.
- **Refresh:** state reconstructed from chain + burner localStorage; no reliance on in-memory tabs. No auth session cookie required for play; operator routes server-side only.
- **No dead-end pages:** every error/empty state offers a retry, home, and next real action.

## 7. Empty, blocked and edge states

| State | Screen | What to show | Action |
|---|---|---|---|
| House not funded / no open show | S-02 | "No funded show is open right now." Honest, not a fake queue; link to `/proofs`/rules | Retry; judge can open labelled demo/replay |
| No live episode | S-01/S-03 | Landing stage = latest replay or labelled `DEMO`/`EMPTY`; no fake live dot | Start a show / watch replay |
| Episode not found / aborted | S-03/S-04 | "This episode is not live" + status (aborted/refunded) + proof link | Play a case / proof |
| Prediction seats full | S-04 | "16/16 prediction seats taken"; spectator can react | Watch; next episode |
| No eligible prediction seat (not qualified?) | S-04 | only seat cap matters; burner is enough | Reconnect burner |
| No ER test USDC balance | S-03R | Withdraw disabled with "Win a case first" | Play again |
| TEE/ER unavailable | S-03/S-04 | "Show service unreachable — last state Ns ago" + cached state tag; no fake live | Retry; read-only proof |
| Oracle stale | S-03 | paused panel + feed age; no offer/decision | Retry; void after grace |
| Offline browser | all | top strip "Offline — showing last good state"; cached data with age; disable submissions | Retry when online |
| Faucet exhausted | S-02/S-04 | reset time + Phantom option | Connect wallet / wait |
| Wallet rejected signature | S-02/S-03 | plain "Signature declined. Nothing was sent." keep state | Retry; burner switch |
| Magic Action missing | S-03R/S-05 | "Settled via fallback receipt" amber label; difference explained | Retry settle; proof |
| Cut/unbuilt integration | S-06 | grey "cut in pilot" + reason; never green | Link LIMITS |
| Wrong cluster | all | banner switch to devnet; block tx | Switch |

## 8. First-use journey (no-wallet, zero prior knowledge)

1. **0–5s:** land at `/` → headline + stage; no wallet request, no modal, no cookie wall. "Play a case" is the only filled button.
2. **5–15s:** `/play` creates burner locally, faucet funds it; `BurnerCard` explains in one sentence: "Your seat lives in this browser. No extension, no real money." Address shown in mono with copy.
3. **15–30s:** qualify free → pick lucky case → click Open the show; stepper explains each chain step with a tx link. No jargon without a plain label ("Sealing your cases" not "Delegating accounts to TEE").
4. **30–180s:** live stage auto-drives deal → offer → decision. First-time helper line under offer board: "The Banker's offer is computed from live prices of the unopened cases. It rises when you open low cases." A 1-line rules summary is always visible; full `/rules`.
5. **Peak-end:** result with payout + receipt + "Verify proof"; "Play again" secondary. If the user closes and returns, burner + episode restored → resume card.

**First audience join (≤20s):** link/QR → audience view loads show → burner auto-created → big TAKE/OPEN prediction buttons with one-line explanation "Predict the contestant's next move. Free. Hidden until they decide." → tap → sealed confirmation.

## 9. Screen-to-component/build map

| Screen | Build phase | 21st anchors / custom parts | Design notes |
|---|---|---|---|
| S-01 | P2 (stage), P0 copy skeleton | 46765/53747 → custom `BankerStage` (replay/live), 19171→ticker strip, 36173→prediction split bar; others custom | One rich stage; all else quiet Bunker shell |
| S-02 | P2 | 769/stepper → `OpenStepper`; 44106 → ticket-style `BurnerCard`/audience seat; 6067 → countdown not here | Mobile-thumb CTA; plain step labels + tx chips |
| S-03 | P2 | 47560→case card focus (no glow), 53648→reveal card (rewritten CSS flip), 23527→hold-to-confirm, 6067→countdown, 29806→offer number ticker, 28470→small price line (rewrite) | Flattens stage into real state; no fake animations |
| S-03R | P2/P3 | 52971→receipt stamp (use approved variant only), 13057→leaderboard delta, 44106→recap ticket | Receipt must be actual data; stamp after observed settlement |
| S-04 | P2 | 36173→odds/prediction bar rewritten, 44106 ticket seat; custom mobile controls | Thumb zone; sealed state clear |
| S-05/S-06 | P3 | 23604 records/audit tables (cached), 769 stepper, 25163 audit log (cached), 521 status badge | Real tx links; green only when observed |
| S-07 | P2 stretch | 13057 podium re-token; custom table | Bots labelled; no fake players |
| Chrome | P2 | Bunker shell patterns; custom wordmark/footer | Neutral light shell, emerald accent |

## 10. Acceptance checks for this document

- [ ] Every PRD P0 feature maps to a screen/action above (check F-01–F-20 in traceability).
- [ ] Every interactive action has validation, loading, success, error, next state.
- [ ] Every failure branch in `WORKFLOWS.md §4.2` has a visible screen state.
- [ ] Fresh incognito at 390/1440 can do S-01 → S-02 → S-03 → S-03R → S-05 without a wallet extension or crypto knowledge (P2/P3 gates).
