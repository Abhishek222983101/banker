---
doc: data-model
status: filled
last_updated: 2026-12-21 21:12 UTC
truth: logical schema; exact Borsh layout/space/APIs marked [VERIFY] before code
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# DATA-MODEL & BACKEND SCHEMA — BANKER

> **Six Documents #5.** Stored data, onchain accounts, access rules and validation. Onchain state is the backend; there is no product database. Logical schemas below are the contract for P0/P1; exact field offsets/sizes, discriminators and SDK helper names must be verified against Anchor/SDK types before code (label `[VERIFY]`). Diagrams in `SYSTEM-ARCHITECTURE.md`; instructions/journeys in `WORKFLOWS.md`; threat model in `THREAT-MODEL.md`.

## 0. Persistence model

| Layer | What lives there | Mutability | Authority |
|---|---|---|---|
| **Devnet base** | `ShowConfig`, `House` (base-settled after each episode), `BonusVault`, `EpisodeReceipt`; committed copies of `Episode`, `CaseBook`, `PredictionBox` after finalize/abort; base token ATAs (withdraw target) | Durable, permanent | Program PDAs / system |
| **Private ER (TEE)** while live | `Episode`, `CaseBook`, `PredictionBox`, delegated `House`; `HouseVault` token account; ER-only `AudienceRoom` (ephemeral); Hydra crank (external program) | ~10ms writes, zero ER fee | Program PDAs; PER gates reads |
| **External programs** | Token accounts/eSPL, VRF request/callback, Oracle feeds, SessionTokenV2, Hydra | Per program rules | External programs |
| **Offchain server** | `proofs.json` (static generated evidence), optional faucet KV (TTL 24h), short-TTL read cache, env secrets | Disposable | App/server; never authoritative for outcomes |
| **Browser** | Burner keypair, session keypair, seat index, UI prefs | Disposable | User; private key never sent to server |

**Single active episode per House (MVP):** one global `House` has `active_episode`; while live, its state is delegated to TEE with the episode and is committed+undelegated on finalize/abort. This makes liability accounting exact on one onboarding group and matches a single live broadcast. Sequential episodes are supported; concurrent houses/episodes are post-MVP.

## 1. Canonical enums

```rust
enum Phase: u8 {
  Created = 0, Delegated = 1, Sealed = 2, Dealing = 3, OfferPending = 4,
  Offer = 5, Paused = 6, Accepted = 7, WonLastCase = 8, Aborted = 9, Finalized = 10
}
enum Outcome: u8 { None = 0, Accepted = 1, WonLastCase = 2, Aborted = 3 }
enum Choice: u8 { None = 0, Take = 1, Open = 2 }
enum PayoutKind: u8 { None = 0, Offer = 1, LuckyCase = 2 }
enum PredictionCode: u8 { None = 0, TakeCorrect = 1, TakeWrong = 2, OpenCorrect = 3, OpenWrong = 4 }
enum Reaction: u8 { Clap = 1, Gasp = 2, OpenIt = 3 }
enum AbortReason: u8 { VrfTimeout = 1, OracleUnavailable = 2, PreStartStall = 3, OperatorAbort = 4, Unrecoverable = 5 }
```

`Phase::Delegated/Sealed` may be derived from delegation/permission state; if derived, omit from stored enum and keep 0..N contiguous. Keep enum numbering identical between Rust/IDL/client mirror; add a shared parity test (`packages/chain/test/enums.test.ts`).

## 2. Account catalogue

| Account | Owner program | Seeds / creation | Creation layer | Delegated? | Privacy | Persistence | Commit/close |
|---|---|---|---|---|---|---|---|
| `ShowConfig` | BANKER | `["config"]`, bump | base, once | No | Public | Permanent | admin-only update |
| `House` | BANKER | `["house"]`, bump | base, once | Yes during active episode (TEE) | Public (liability only) | base-settled after finalize/abort | included in terminal commit+undelegate |
| `HouseVault` | Token / eSPL program | Token account owned by `House` PDA; exact eATA/ATA seed `[VERIFY]` | ER/eSPL funding flow | Delegated to TEE for payout writability | Public | ER token balance; withdraw via Payments API/eSPL | no data commit needed; verify eSPL lifecycle in P0 |
| `BonusVault` | BANKER | `["bonus"]`, bump | base, once | No | Public | Permanent SOL float | admin fund; program pays approved bonus |
| `Episode` | BANKER | `["episode", episode_id.to_le_bytes()]`, bump | base, per episode | Yes (TEE) | Public while live | base-settled after finalize/abort | terminal commit+undelegate |
| `CaseBook` | BANKER | `["casebook", episode_id_le]`, bump | base, per episode; pre-funded permission rent | Yes (TEE) | **Private no-members** until Finalized/Aborted, then public | base-settled | flip public, then terminal commit+undelegate |
| `PredictionBox` | BANKER | `["predictions", episode_id_le]`, bump | base, per episode; pre-funded permission rent | Yes (TEE) | **Private no-members** until terminal, then public | base-settled | flip public, then terminal commit+undelegate |
| `EpisodeReceipt` | BANKER | `["receipt", episode_id_le]`, bump | base, per episode | No | Public | Permanent | never closed |
| `AudienceRoom` | BANKER (ephemeral accounts) | `["room", episode_id_le]`, bump | **ER only**, created live | ER-only by construction | Public aggregates | **Dies at close** | close at finalize/abort; rent refund to House |
| `Crank` | Hydra program | Hydra seed `[episode_id_le, offer_count]` (exact `[VERIFY]`) | ER only via Hydra CPI | ER-only | Public | ER-only | one-shot fired/cancelled/finished |
| `SessionTokenV2` | Session Keys program | External PDA | Base (owner signs) | read on TEE | User-controlled | external | revoke/expiry |
| VRF/Oracle accounts | External programs | External | External | Oracle feeds already delegated on ER | Public input | external | never ours |
| `proofs.json` | Offchain | `scripts/ops/proof-sync.ts` | static | n/a | Public | repo-committed | regenerated per evidence |

**PDAs are the only lookup indexes on Solana.** `episode_id: u64` is monotonic from `House.next_episode_id`. Clients/back-end read-event history/read cache; no unbounded `getProgramAccounts` in the hot path. Onchain events (below) are the indexing source.

## 3. ShowConfig (immutable policy; base)

| Field | Type | Required / default | Auth / validation | Purpose |
|---|---|---|---|---|
| `version` | `u8` | `1` | must equal program constant | layout/version gate |
| `authority` | `Pubkey` | required | signer must equal; rotate via explicit admin ix (post-MVP) | House admin |
| `bump` | `u8` | PDA | derived | canonical |
| `usdc_mint` | `Pubkey` | required | equals `House.usdc_mint`; devnet-only check offchain/docs | test-USDC mint |
| `usdc_decimals` | `u8` | `6` | equal onchain mint decimals `[VERIFY]` | unit conversion |
| `factor_bps` | `[u16; 5]` | `[6000, 7200, 8200, 9000, 9600]` (actual deployed array) | each ≤10,000, non-decreasing in array order, versioned | Program indexes by `remaining - 2`: 6→9600, 5→9000, 4→8200, 3→7200, 2→6000 bps |
| `banker_bonus_lamports` | `u64` | e.g. 0.05 SOL in lamports `[ASSUMED Q-005]` | ≤ BonusVault balance at pay time | champion bonus |
| `max_cases` | `u8` | `6` | must equal `NUM_CASES=6` | fixed game |
| `max_rounds` | `u8` | `5` | must equal `MAX_ROUNDS=5` | max offer rounds |
| `max_prediction_seats` | `u8` | `16` | must be ≤ `MAX_SEATS=16` | cap; label in UI |
| `oracle_program` | `Pubkey` | constant `PriCems…` | pin program ID + owner | Oracle validation |
| `assets` | `[AssetConfig; 3]` | see below | feed key/owner pinned; exponent from canonical list; min/max price sanity | supported case assets |
| `oracle_max_age_secs` | `u32` | e.g. 30–60 `[VERIFY against live feed cadence]` | >0; applied to `publish_time` | freshness |
| `reserve_lamports` | `u64` | e.g. 0.02 SOL `[ASSUMED]` | buffer for token account rent | vault safety |
| `initialized_ts` | `i64` | Clock | — | proof metadata |

```rust
struct AssetConfig { // 72 bytes estimate
  feed: Pubkey,         // canonical Pyth Lazer feed account on ER
  exponent: i8,         // canonical list exponent (SOL/USD = -8 observed); NOT account field
  qty_decimals: u8,     // display unit decimals for case quantities
  label: [u8; 8],       // e.g. b"SOL\0\0\0\0\0"
  min_price_raw: u64,   // sanity lower bound
  max_price_raw: u64,   // sanity upper bound
}
```

`AssetConfig` for SOL/USD must pin `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu` at P0; BTC/ETH/JUP feed addresses **must be read from live `pyth_lazer_list.json` in P0** (never guess). Fallback if multi-asset not verified: single SOL/USD asset in slot 0; other slots disabled; still Oracle load-bearing.

## 4. House (mutable accounting; base → TEE while active → committed base)

| Field | Type | Required / default | Validation | Purpose |
|---|---|---|---|---|
| `version` | `u8` | 1 | constant | version |
| `bump` | `u8` | PDA | seeds `["house"]` | canonical |
| `authority` | `Pubkey` | required | equals `ShowConfig.authority`; only signer for open/fund/withdraw/free | admin |
| `house_vault` | `Pubkey` | required | token account authority = House PDA; delegated to TEE | prize bankroll |
| `bonus_vault` | `Pubkey` | required | equals `BonusVault` PDA | champion bonus |
| `usdc_mint` | `Pubkey` | required | equals Config mint | token |
| `next_episode_id` | `u64` | 1; ++ on open | checked add | episode index |
| `active_episode` | `u64` | 0/none; sentinel via `has_active: bool` | `has_active == false` required to open | single live episode |
| `has_active` | `bool` | false | set true at `activate_episode`, false at finalize/abort | guard |
| `locked_liability` | `u64` (micro-USDC) | 0 | `locked_liability >= active.liability_locked`; set += liability at activate, -= liability at terminal; never underflows | sponsor solvency |
| `total_opened` | `u64` | 0; ++ at activate | — | metrics |
| `total_paid_out` | `u64` | 0; += payout on finalize | checked | metrics/conservation |
| `total_aborted` | `u64` | 0; ++ on abort | — | metrics |
| `paused_new` | `bool` | false | authority may pause *new* episodes only | ops |
| `last_settled_ts` | `i64` | 0 | Clock | metadata |

**Solvency rule enforced at `activate_episode` (ER):** read `HouseVault` token amount on TEE; require `amount >= locked_liability + liability_locked + reserve_units`. If not, activation fails closed. At `finalize`: `HouseVault.amount >= payout` required before transfer; after payout `House.locked_liability -= episode.liability_locked`. At `abort_show`: no payout, release full `liability_locked`. **Vault authority is the House PDA**, so only program CPIs can move tokens. Withdraw free balance (post-MVP/admin) requires `has_active == false` and leaves reserve.

## 5. Episode (live state; public; TEE)

Sized target **< 1,024 bytes** (commit limit 10,240). Exact `#[account]` size set via `init` constraint + test assertion.

| Field | Type | Default / bounds | Public meaning / validation |
|---|---|---|---|
| `version` | `u8` | 1 | layout |
| `bump` | `u8` | PDA | canonical |
| `episode_id` | `u64` | from House | unique |
| `contestant` | `Pubkey` | required | must sign/session authoritative for choices/finalize withdrawal claims |
| `lucky_case` | `u8` | 0..5 | chosen at lobby; cannot be opened; wins if last |
| `phase` | `Phase` | Created | legal transitions only (guards in `WORKFLOWS.md` §3 / `SYSTEM-ARCHITECTURE.md` §10) |
| `remaining_mask` | `u8` | `0b111111` (63) | bit i = case i still unopened (including lucky); popcount 1..6 |
| `revealed_mask` | `u8` | 0 | bit i = case i opened and revealed; `revealed_mask & !remaining_mask == revealed_mask` |
| `offer_count` | `u8` | 0..5 | ordinal of current/last offer (`1..5`); round index = `offer_count - 1`; `open_count = popcount(revealed_mask)` |
| `offer_amount` | `u64` micro-USDC | 0 | current offer (last offer retained for display until next); ≤ safe cap; full history in events |
| `offer_ev` | `u64` micro-USD | 0 | `remaining_ev` snapshot at offer time (aggregate only, proof/recompute) |
| `offer_factor_bps` | `u16` | 0 | factor used; proof/disclosure; matches Config curve for remaining count. Validated feed keys/publish times captured offchain in tx proof/recompute script; no per-case prices stored here |
| `offer_created_ts` | `i64` | 0 | Clock; UI/audit |
| `decision_deadline_ts` | `i64` | now + window | time fallback/UI; strictly > offer_created_ts |
| `decision_deadline_slot` | `u64` | calibrated `[VERIFY]` | Hydra start scheduling |
| `vrf_nonce` | `u64` | 0; ++ per request | correlation, callback rejects mismatch |
| `vrf_pending` | `bool` | false | request → true; callback/timeout resolve |
| `vrf_pending_since_ts` | `i64` | 0 | timeout gate |
| `deal_digest` | `[u8; 32]` | zeros | hash(randomness ‖ nonce ‖ episode_id) for audit; raw randomness not stored |
| `deal_ts` | `i64` | 0 | when callback accepted |
| `liability_locked` | `u64` micro-USDC | Σ case caps | set at activate; immutable for episode lifetime |
| `active_crank` | `Pubkey` | default Pubkey | current Hydra crank PDA / default; cleared on advance/cancel? Keep current round's crank for proof |
| `crank_round` | `u8` | 0 | round ordinal tied to crank |
| `crank_due_slot` | `u64` | 0 | scheduled slot for proof/UI |
| `paused_at_ts` | `i64` | 0 | Oracle invalidity time; grace starts here |
| `abort_reason` | `u8` | 0 / AbortReason | set on abort |
| `payout_amount` | `u64` micro-USDC | 0 | terminal only; offer amount or capped lucky case value |
| `payout_kind` | `PayoutKind` | None | Offer/LuckyCase |
| `payout_paid` | `bool` | false | set true only after successful ER token transfer in finalize; prevents double pay |
| `audience_predicted` | `[u16; 5]` | [0;5] | count of sealed predictions per round (choices hidden) |
| `audience_correct` | `[u16; 5]` | [0;5] | correct predictor count per resolved round, public after decision |
| `audience_correct_total` | `u16` | 0 | sum |
| `prediction_results` | `[u8; 80]` | zeros | code = `PredictionCode` indexed `[round*16 + seat]`; copied after decision for resolved round; future rounds stay 0 until resolved |
| `round_resolved_mask` | `u8` | 0 | bit r = round r prediction results public |
| `audience_room` | `Pubkey` | default | Ephemeral AudienceRoom address if created |
| `created_ts` | `i64` | Clock at open | proof |
| `finalized_ts` | `i64` | 0 | proof |

`offer_count`/round mapping: offer #1 at 6 remaining; #2 at 5; #3 at 4; #4 at 3; #5 at 2. `round = offer_count - 1 ∈ 0..4`. At 2 remaining, contestant may TAKE or OPEN the one non-lucky remaining case → lucky case wins (`WonLastCase`), no offer #6. `PredictionCode` for final round resolved on TAKE/OPEN/timeout. Round predicted before decision; audience does **not** predict case index.

**Derived quantities:** `remaining_count = popcount(remaining_mask)`, `openable = remaining_mask & !(1<<lucky_case)`, `lucky_value` read from CaseBook + Oracle at finalization; `remaining_ev` recalculated on `make_offer` with live prices.

**No raw secret contents in Episode before reveal.** Opened cases' asset/qty/cap/value are copied into Episode? Wait Episode table has no revealed values array! We need public per-case reveal. Add `revealed_cases: [RevealedCase; 6]`, each `{ revealed: bool/u8, asset_idx: u8, qty: u64, cap_usd_micro: u64, value_micro_usd: u64 }` ~33 bytes padded → ~200 bytes. We should include. This makes Episode ~ maybe 600-700 bytes <1KB? Let's estimate: scalars: version1,bump1,id8,contestant32,lucky1,phase1,masks 2, offer_count1, payout fields etc. Let's add fields. `RevealedCase` exact 32 bytes (u8 asset_idx, u8 revealed, u8[6] pad? qty u64, cap u64, value u64). 6×32=192. Total maybe ~500. Good. Add to table. Values copied at reveal for opened case; lucky case copied at finalize before permission flip (so proof shows). For unopened non-lucky cases? At game end only 2 remaining then open one → lucky remains; all 6 cases eventually revealed (4 opened for offers #2..#5 + 1 final opened or taken? If TAKE at offer #5 with 2 remaining, 4 cases opened; the other non-lucky remaining case + lucky case unopened contents need reveal at finalize for full transparency. At finalize, program can copy all remaining CaseBook contents into Episode.revealed_cases with values from Oracle or last computed? Need Oracle accounts at finalize to compute current value for unopened; or copy asset/qty/cap and compute display live; for proof, store `value_micro_usd` at finalize from Oracle. Finalize account list includes Oracle feeds (3) to recompute values for lucky case and remaining unopened; or store case values at last make_offer? Prices move, but final payout uses at finalize? For TAKE payout is offer; for last-case win, payout = capped value(lucky) at finalize using current Oracle. So finalize needs Oracle feeds anyway to compute lucky case value at win. If Oracle invalid at finalize? Terminal already; `finalize` should have a valid Oracle for WonLastCase; if stale, pause until healthy or use last offer price? Simpler: when final OPEN leaves lucky case alone, compute payout immediately inside `contestant_choice` using Oracle accounts passed (or tick timeout) and set `payout_amount` terminal; then finalize just transfers recorded payout. Good: terminal payout is locked at decision/tick with valid Oracle; no Oracle needed at finalize. For TAKE, offer is locked. For final reveal of all cases, program can copy asset/qty/cap + value computed at terminal using last valid prices; for TAKE, the current make_offer values already computed; store them? `make_offer` can write public `case_values`? That would leak? Only aggregate EV public; individual values must stay hidden. At finalize, can compute values for all remaining using Oracle accounts or set value=0 and expose asset/qty/cap for public to compute; since lucky case payout already set, no risk. Let finalize copy asset/qty/cap for all unrevealed and set value=0/uncomputed; UI computes USD from live displayed ticker or proof; or include Oracle accounts in finalize to stamp. Simpler spec: finalize copies asset/qty/cap for any still-hidden cases, sets value_micro_usd=0; payout_amount already locked at terminal from the last valid offer/decision; `/proofs` recomputes values from transaction-time Oracle snapshots/captured inputs. For opened cases, value_micro_usd = value at reveal. For `WonLastCase`, `contestant_choice`/tick computes lucky value with Oracle accounts and sets payout. Good. Mention exact snapshot details finalization in P1; the invariant is no hidden contents become public before terminal decision, all contents public after terminal. Fine.

Let's add `RevealedCase[6]` to Episode fields. `PredictionBox` results code copied after decision. Good.

Now `CaseBook`:
Fields: version, bump, episode_id, `dealt: bool`, `contents: [CaseSlot; 6]`, `deal_digest [u8;32]`, `deal_ts i64`. `CaseSlot { asset_idx: u8, qty_raw: u64, cap_micro: u64, value? no }` ~24 bytes ×6=144 + rest ~220 bytes. Before deal, `contents` holds catalog in slot order (public tx anyway; account private); after callback, permuted by randomness and `dealt=true`. `order_permutation` not needed. Public after finalize. Maybe catalog public in `open_episode` args already; fine.

`PredictionBox`:
- version, bump, episode_id, `seat_count: u8`, `total_predictions: u16`, `seats: [PredictionSeat;16]`, each `{ authority: Pubkey, choices: [u8;5] }` 37 bytes padded 40 → 640; total <700 bytes. `seats` fixed. To find seat: linear scan for authority; if not found use first empty (authority == default); max 16. During predict, check round = offer_count-1, phase Offer, before deadline; choices[round] must be None; set; update Episode count. Audience member's seat index stored client-side; returned via tx logs? Emit event `PredictionSubmitted {seat, round}`; tx signer can derive seat by scanning before? Can't read private; event index helps. Client stores returned seat from simulation/instruction logs or local; if lost, seat can be found by scanning slots only after finalize; for UI after decision, local seat. Good. Maybe include a **public seat map** in Episode? That would expose which pubkey is predicting; not necessary. UI can optimistically remember; if reloaded mid-episode, client could call a read-only `get_my_seat`? Program can't return data without transaction, and client can't read private account. Could simulate? Not with private. We can solve by allowing audience member to be a **PER member** of their own seat? PredictionBox is no-members, so no. Or use per-seat private boxes with member authority so each audience reads only their own; but then 16 accounts/permissions complexity. Alternative: store `SeatBinding` in a public `PredictionIndex`? Privacy of choice matters, not participation; public map seat→pubkey would let everyone know who predicted, but choices still hidden. That's acceptable: a public `Episode.seat_owners: [Pubkey; 16]` (~512 bytes) storing which pubkey holds each seat. Then client can find own seat after reload; predictions still hidden. Does that bloat Episode? Episode ~1.1KB maybe still <10KB. Add `seat_owners [Pubkey;16]` to Episode? Or PredictionBox only; public Episode field. Privacy: onchain tx signer already public; seat ownership public is fine. Let's add `seat_owners: [Pubkey; 16]` (512 bytes) to Episode, and PredictionBox stores only choices per seat (not authority), dedupe by Episode seat_owners. Then `predict`: scan Episode.seat_owners for signer; if absent find first default pubkey; set; record choice in PredictionBox[seat][round]; update count. Client can scan Episode to find seat index. PredictionBox public at finalize binds choices to public seat owners. This simplifies and makes reload robust. Episode size: 512 + 192 + ~300 + 80 = ~1.1KB still fine (<10KB). Good. Use `seat_owners` in Episode; PredictionBox `choices: [[u8;5];16]` = 80 bytes + header ~100 bytes. Excellent! PredictionBox size tiny. Let's spec that. This means audience prediction slot assignment may be first-come; if seat owners full, spectator. No duplicate per pubkey. Great.

Episode results still index by round*16+seat. Good.

`EpisodeReceipt` details above.

`AudienceRoom`: aggregates only; created on demand? `react` requires room; could create room lazily via `create_room` helper (permissionless first reaction) or `activate_episode`? Source says created at show start. We can have `init_room()` permissionless after Sealed/Dealing; create ephemeral account with sponsor House; store `audience_room` on Episode. Include instruction `create_room` in list. Good.

`BonusVault`: `{version,bump,authority,total_paid,total_claims}` lamports held by PDA; top-up via system transfer; payout checked against balance and one per receipt.

## 3-? Relationship diagram. Let's include Mermaid ER-ish in data-model:
House 1—0..1 active Episode (MVP) 1—1 CaseBook, 1—1 PredictionBox, 1—1 Receipt, 1—0..1 AudienceRoom; Episode N—1 ShowConfig policy; Receipt references Episode; Crank tied episode/round; HouseVault authority House. Good.

## Access rules matrix: accounts × read/write authority. Include base/ER roles. Offchain API entities: `FaucetRecord` KV fields (key hash, wallet, day, count, lamports, tx sigs, expiresAt; TTL 24h); `ProofRecord` JSON fields id, integration, claim, artifactType, url/path, txSig, status verified/failed/pending/cut, verifiedAt, notes; `LeaderboardRow` derived (not stored): pubkey, points, correct, rounds, episodes, isBot label; read auth public. `ShowConfig` etc.

## Validation rules / business invariants table.
## Retention/deletion.
## Migrations/seeding.
## SQL? There's no DB; "backend schema" covers onchain + KV/static. We should explicitly say no SQL tables; maybe if optional KV use key pattern `faucet:<wallet>:<day>` etc.

Let's write.</think>

<｜DSML｜ calls>
<｜DSML｜ invoke name="write">
<｜DSML｜ parameter name="content" string="true">---
doc: data-model
status: proposed-ready-for-Q001
last_updated: 2026-12-21 21:16 UTC
truth: logical schema; exact Borsh layout/space/APIs marked [VERIFY] before code
---

# DATA-MODEL & BACKEND SCHEMA — BANKER

> **Six Documents #5.** Stored data, onchain accounts, access rules and validation. Onchain state is the backend; there is no product database. Logical schemas are the contract for P0/P1; exact field offsets/sizes, discriminators and SDK helper names must be verified against Anchor/SDK types before code (`[VERIFY]`). Diagrams in `SYSTEM-ARCHITECTURE.md`; rendered account ER diagram `docs/03-SYSTEM/diagrams/DATA-MODEL-01.{svg,png}`; instructions/journeys in `WORKFLOWS.md`; threats in `THREAT-MODEL.md`.

## 0. Persistence model

| Layer | What lives there | Mutability | Authority |
|---|---|---|---|
| **Devnet base** | `ShowConfig`, `House` (base-settled after each episode), `BonusVault`, `EpisodeReceipt`; committed copies of `Episode`, `CaseBook`, `PredictionBox` after finalize/abort; base token ATAs (withdraw target) | Durable, permanent | Program PDAs / system |
| **Private ER (TEE)** while live | `Episode`, `CaseBook`, `PredictionBox`, delegated `House`; `HouseVault` token account; ER-only `AudienceRoom` (ephemeral); Hydra crank (external program) | ~10ms writes, zero ER fee | Program PDAs; PER gates reads |
| **External programs** | Token accounts/eSPL, VRF request/callback, Oracle feeds, SessionTokenV2, Hydra | Per program rules | External programs |
| **Offchain server** | `proofs.json` (generated evidence), optional faucet KV (TTL 24h), short-TTL read cache, env secrets | Disposable | App/server; never authoritative for outcomes |
| **Browser** | Burner keypair, session keypair, UI prefs | Disposable | User; private key never sent to server |

**Single active episode per House (MVP):** one global `House` has `active_episode`; while live, its state is delegated to TEE with the episode and committed+undelegated on finalize/abort. This makes liability accounting exact on one onboarding group and matches a single live broadcast. Sequential episodes are supported; concurrent houses/episodes are post-MVP.

## 1. Canonical enums

```rust
enum Phase: u8 {
  Created = 0, Delegated = 1, Sealed = 2, Dealing = 3, OfferPending = 4,
  Offer = 5, Paused = 6, Accepted = 7, WonLastCase = 8, Aborted = 9, Finalized = 10
}
enum Outcome: u8 { None = 0, Accepted = 1, WonLastCase = 2, Aborted = 3 }
enum Choice: u8 { None = 0, Take = 1, Open = 2 }
enum PayoutKind: u8 { None = 0, Offer = 1, LuckyCase = 2 }
enum PredictionCode: u8 { None = 0, TakeCorrect = 1, TakeWrong = 2, OpenCorrect = 3, OpenWrong = 4 }
enum Reaction: u8 { Clap = 1, Gasp = 2, OpenIt = 3 }
enum AbortReason: u8 { VrfTimeout = 1, OracleUnavailable = 2, PreStartStall = 3, OperatorAbort = 4, Unrecoverable = 5 }
```

`Phase::Delegated/Sealed` may be derived from delegation/permission state; if derived, omit from stored enum and keep contiguous numbering. Keep enum u8 values identical between Rust/IDL/client mirror; add a parity test (`packages/chain/test/enums.test.ts`).

## 2. Account catalogue

| Account | Owner program | Seeds / creation | Creation layer | Delegated? | Privacy | Persistence | Commit/close |
|---|---|---|---|---|---|---|---|
| `ShowConfig` | BANKER | `["config"]`, bump | base, once | No | Public | Permanent | admin update only post-MVP |
| `House` | BANKER | `["house"]`, bump | base, once | Yes during active episode (TEE) | Public (liability only) | base-settled after finalize/abort | terminal commit+undelegate |
| `HouseVault` | Token / eSPL program | Token account authority = `House` PDA; exact eATA/ATA seed `[VERIFY]` | ER/eSPL funding flow | Yes for payout writability | Public | ER token balance; withdraw via Payments API/eSPL | no data commit needed; verify eSPL lifecycle P0 |
| `BonusVault` | BANKER | `["bonus"]`, bump | base, once | No | Public | Permanent SOL float | admin fund; program pays approved bonus |
| `Episode` | BANKER | `["episode", episode_id_le]`, bump | base per episode | Yes (TEE) | **Public** while live | base-settled after finalize/abort | terminal commit+undelegate |
| `CaseBook` | BANKER | `["casebook", episode_id_le]`, bump | base per episode, pre-funded permission rent | Yes (TEE) | **Private no-members** until terminal, then public | base-settled | flip public then terminal commit+undelegate |
| `PredictionBox` | BANKER | `["predictions", episode_id_le]`, bump | base per episode, pre-funded permission rent | Yes (TEE) | **Private no-members** until terminal, then public | base-settled | flip public then terminal commit+undelegate |
| `EpisodeReceipt` | BANKER | `["receipt", episode_id_le]`, bump | base per episode | No | Public | Permanent | never closed |
| `AudienceRoom` | BANKER (ephemeral accounts) | `["room", episode_id_le]`, bump | **ER only** | ER-only by construction | Public aggregates | **Dies at close** | close finalize/abort; rent refund House |
| `Crank` | Hydra program | Hydra seed `[episode_id_le, offer_count]` (exact `[VERIFY]`) | ER only via Hydra CPI | ER-only | Public | ER-only | one-shot; fired/cancelled |
| `SessionTokenV2` | Session Keys program | External PDA | Base (owner signs) | Token readable on TEE | User-controlled | external | revoke/expiry |
| VRF/Oracle accounts | External programs | External | External | Oracle feeds already on ER | Public input | external | never ours |
| `proofs.json` | Offchain | `scripts/ops/proof-sync.ts` | static | n/a | Public | repo-committed | regenerated per evidence |

**PDAs are the only onchain indexes.** `episode_id: u64` is monotonic from `House.next_episode_id`. Clients/server read event history/read cache; no unbounded `getProgramAccounts` hot path. Events are the indexing source.

## 3. ShowConfig (immutable policy; base)

| Field | Type | Required / default | Validation | Purpose |
|---|---|---|---|---|
| `version` | `u8` | `1` | equals program constant | layout/version |
| `authority` | `Pubkey` | required | signer for admin; equals `House.authority` | House admin |
| `bump` | `u8` | PDA | `["config"]` | canonical |
| `usdc_mint` | `Pubkey` | required | equals `House.usdc_mint`; devnet-only policy offchain | test-USDC mint |
| `usdc_decimals` | `u8` | `6` | equals onchain mint decimals `[VERIFY]` | unit conversion |
| `factor_bps` | `[u16; 5]` | `[6000, 7200, 8200, 9000, 9600]` (actual deployed array) | each ≤10,000; non-decreasing in array order; versioned | Indexed by `remaining - 2`: 6→9600, 5→9000, 4→8200, 3→7200, 2→6000 bps |
| `banker_bonus_lamports` | `u64` | 0.05 SOL `[ASSUMED Q-005]` | ≤ BonusVault balance at pay | champion bonus |
| `max_cases` | `u8` | `6` | equals `NUM_CASES=6` | fixed game |
| `max_rounds` | `u8` | `5` | equals `MAX_ROUNDS=5` | max offer rounds |
| `max_prediction_seats` | `u8` | `16` | ≤ `MAX_SEATS=16` | seat cap; shown in UI |
| `oracle_program` | `Pubkey` | constant `PriCems…` | pin program ID + owner | Oracle validation |
| `assets` | `[AssetConfig; 3]` | see below | feed key/owner pinned; canonical exponent; min/max price sanity | supported case assets |
| `oracle_max_age_secs` | `u32` | 30–60 `[VERIFY vs feed cadence]` | >0; compared to `publish_time` | freshness |
| `reserve_units` | `u64` | small token-unit reserve `[ASSUMED]` | kept above locked liability | vault safety |
| `initialized_ts` | `i64` | Clock | — | proof metadata |

```rust
struct AssetConfig { // ~64–72 bytes estimate
  feed: Pubkey,         // canonical Pyth Lazer feed account on ER
  exponent: i8,         // canonical list exponent (SOL/USD = -8 observed); NOT account field
  qty_decimals: u8,     // display unit decimals for case quantities
  label: [u8; 8],       // e.g. b"SOL\0\0\0\0\0"
  min_price_raw: u64,   // sanity lower bound
  max_price_raw: u64,   // sanity upper bound
}
```

P0 pins SOL/USD `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu`; BTC/ETH/JUP feed addresses must be read from live `pyth_lazer_list.json` in P0. Fallback if multi-asset not verified: single SOL/USD slot active; still Oracle load-bearing.

## 4. House (mutable accounting; base → TEE while active → committed base)

| Field | Type | Required / default | Validation | Purpose |
|---|---|---|---|---|
| `version` | `u8` | 1 | constant | layout |
| `bump` | `u8` | PDA | `["house"]` | canonical |
| `authority` | `Pubkey` | required | equals Config authority; signer for admin ops | admin |
| `house_vault` | `Pubkey` | required | token account authority = House PDA; delegated to TEE | prize bankroll |
| `bonus_vault` | `Pubkey` | required | equals BonusVault PDA | champion bonus |
| `usdc_mint` | `Pubkey` | required | equals Config mint | token |
| `next_episode_id` | `u64` | 1; ++ on open | checked add | episode index |
| `has_active` | `bool` | false | false required to open/activate; true during live | active-episode guard |
| `active_episode` | `u64` | 0 | valid only if `has_active` | active link |
| `locked_liability` | `u64` micro-USDC | 0 | >= active liability; += episode liability at activate; -= full `liability_locked` at finalize/abort; checked; never underflow | solvency accounting |
| `total_opened` | `u64` | 0; ++ at activate | — | metrics |
| `total_paid_out` | `u64` | 0; += payout at finalize | checked | metrics/conservation |
| `total_aborted` | `u64` | 0; ++ at abort | — | metrics |
| `paused_new` | `bool` | false | authority may pause *new* episodes only | ops |
| `last_settled_ts` | `i64` | 0 | Clock | metadata |

**Solvency enforced at `activate_episode` (ER):** read `HouseVault` on TEE; require `vault_amount >= locked_liability + liability_locked + reserve_units`. Fail closed if not. At `finalize`, require `vault_amount >= payout` before SPL CPI transfer; after payout `House.locked_liability -= episode.liability_locked`; `total_paid_out += payout`. At `abort_show`, release full `liability_locked`, no payout. `HouseVault` authority is House PDA; only program CPIs can move tokens. Free-balance admin withdraw is post-MVP; requires `!has_active` and leaves reserve.

## 5. Episode (live state; public; TEE; target < 2 KB, hard commit ceiling 10,240 B)

| Field | Type | Default / bounds | Public meaning / validation |
|---|---|---|---|
| `version` | `u8` | 1 | layout |
| `bump` | `u8` | PDA | canonical |
| `episode_id` | `u64` | from House | unique |
| `contestant` | `Pubkey` | required | signer/session authority for contestant choices |
| `lucky_case` | `u8` | 0..5 | chosen at lobby; never opened during offers; wins if last |
| `phase` | `Phase` | Created | legal transitions only (§9) |
| `remaining_mask` | `u8` | `0b111111` (63) | bit i = case i still sealed (includes lucky); popcount 1..6 |
| `revealed_mask` | `u8` | 0 | bit i = case i opened/revealed; subset of `!remaining_mask` |
| `offer_count` | `u8` | 0..5 | ordinal of current/last offer; round index = `offer_count - 1` |
| `offer_amount` | `u64` micro-USDC | 0 | current offer; ≤ safe cap; last offer kept for display until next |
| `offer_ev` | `u64` micro-USD | 0 | aggregate remaining EV snapshot; aggregate only, no per-case leak |
| `offer_factor_bps` | `u16` | 0 | must equal Config curve for `remaining_count` |
| `offer_created_ts` | `i64` | 0 | Clock; audit |
| `decision_deadline_ts` | `i64` | 0 | offer_created_ts + window; UI/fallback gate |
| `decision_deadline_slot` | `u64` | 0 | Hydra scheduled slot `[VERIFY calibration]` |
| `vrf_nonce` | `u64` | 0; ++ per request | must match callback args |
| `vrf_pending` | `bool` | false | true request→callback/timeout |
| `vrf_pending_since_ts` | `i64` | 0 | timeout gate |
| `deal_digest` | `[u8; 32]` | zeros | hash(randomness ‖ nonce ‖ episode_id); raw randomness not stored |
| `deal_ts` | `i64` | 0 | callback accept time |
| `liability_locked` | `u64` micro-USDC | 0 | Σ case caps, set at activate; immutable episode lifetime |
| `active_crank` | `Pubkey` | default | current round's Hydra crank; proof/UI |
| `crank_round` | `u8` | 0 | round tied to crank |
| `crank_due_slot` | `u64` | 0 | scheduled slot for proof |
| `paused_at_ts` | `i64` | 0 | Oracle-invalid time; grace starts |
| `abort_reason` | `u8` | 0 / AbortReason | set on abort |
| `payout_amount` | `u64` micro-USDC | 0 | terminal: offer or capped lucky-case value; locked at decision/tick with valid Oracle |
| `payout_kind` | `PayoutKind` | None | Offer / LuckyCase |
| `payout_paid` | `bool` | false | true only after successful ER transfer in finalize |
| `audience_predicted` | `[u16; 5]` | [0;5] | count of sealed predictions per round |
| `audience_correct` | `[u16; 5]` | [0;5] | correct predictor count per resolved round |
| `audience_correct_total` | `u16` | 0 | sum |
| `prediction_results` | `[u8; 80]` | zeros | `PredictionCode` indexed `[round*16 + seat]`; only resolved rounds; copied after decision |
| `round_resolved_mask` | `u8` | 0 | bit r = round r results public |
| `seat_owners` | `[Pubkey; 16]` | default Pubkey = empty | public seat→audience identity; choices hidden until reveal; dedupe pubkeys; first-come |
| `revealed_cases` | `[RevealedCase; 6]` | empty | public case content after opened; lucky/unopened cases copied at finalize for full reveal |
| `audience_room` | `Pubkey` | default | Ephemeral AudienceRoom address if created |
| `created_ts` | `i64` | Clock at open | proof |
| `finalized_ts` | `i64` | 0 | proof |

```rust
struct RevealedCase { // pack carefully; test exact size
  asset_idx: u8,
  revealed: bool,
  qty_raw: u64,
  cap_micro_usdc: u64,
  value_micro_usd: u64, // value stamped at reveal; for lucky/unopened at finalize may be 0 or last valid
}
```

**Size budget estimate:** header/scalars ≈ 200 B + `prediction_results` 80 B + `seat_owners` 512 B + `revealed_cases` ≈ 192 B = **≈1 KB**; below 10,240 B with wide margin. Test `std::mem::size_of`/Anchor space check in Rust; if actual >2 KB target, inspect padding but commit limit is the hard line.

**Derived values:** `remaining_count = popcount(remaining_mask)`; `openable_mask = remaining_mask & !(1<<lucky_case)`; `round = offer_count - 1`. No individual hidden values in Episode before their case is opened; unopened lucky case value stays hidden until terminal. On finalize, any still-hidden case's asset/qty/cap is copied to `revealed_cases` so all contents become public; cost/value for those is recomputed from captured Oracle/tx proof, not required for payout (already locked).

## 6. CaseBook (private; TEE; target < 1 KB)

| Field | Type | Default | Validation / meaning |
|---|---|---|---|
| `version` | `u8` | 1 | layout |
| `bump` | `u8` | PDA | canonical |
| `episode_id` | `u64` | from Episode | matches |
| `dealt` | `bool` | false | set only by `deal_callback`; second callback rejected |
| `contents` | `[CaseSlot; 6]` | catalog slots | before deal: public-catalog entries in input order; after callback: permuted by VRF randomness into hidden case assignment |
| `deal_digest` | `[u8; 32]` | 0 | copy of Episode digest for audit |
| `deal_ts` | `i64` | 0 | callback time |

```rust
struct CaseSlot { asset_idx: u8, qty_raw: u64, cap_micro_usdc: u64 } // 24 B packed or 32 B aligned; test
```

- **Permission:** `is_private=true, members=[]`; only program instructions can read via `Account<CaseBook>`; clients/host/contestant/audience cannot read while live.
- **Reveal:** on finalize/abort, flip `is_private=false` (members empty) then commit; contents all public after terminal. `Episodes.revealed_cases` copies opened ones progressively; unopened at finalize.
- **No admin mutation:** no instruction updates `contents` after `dealt=true`; catalog is supplied only at `open_episode` and immutable in CaseBook from creation.
- **Privacy caveat:** catalog values are in base `open_episode` tx args and thus public as a *set*; VRF hides **mapping**. That is intended and should be explained on `/rules` (like knowing the prize list on a TV show, not which case has it).

## 7. PredictionBox (private; TEE; target < 1 KB)

| Field | Type | Default | Validation / meaning |
|---|---|---|---|
| `version` | `u8` | 1 | layout |
| `bump` | `u8` | PDA | canonical |
| `episode_id` | `u64` | from Episode | matches |
| `choices` | `[[u8; 5]; 16]` | zeros | per-seat per-round `Choice` byte (0/1/2); row=offer round, col=seat; set once, immutable after decision |

- **Permission:** `is_private=true, members=[]` until terminal; no client read. `Episode.seat_owners` is public to map seats to audience identities and allow reload; `PredictionBox` hides **choices** until resolved (Episode exposes codes only for resolved rounds; at finalize PredictionBox becomes public so raw choices + codes can be checked).
- **Capacity:** 16 total seats/episode (each unique pubkey once). Prediction seats are first-come; unlimited spectators still see show/reactions. Source `13-BANKER...` suggested 16/32; MVP picks 16 for size/UX and labels it. Post-MVP sharding/per-seat boxes scales this.
- **Validity:** only in `Offer` before `decision_deadline_ts`; not after decision; seat owner signer/session; one choice per round/seat; future round choices none.

## 8. EpisodeReceipt (base; permanent; public; target < 300 B)

| Field | Type | Default | Meaning / validation |
|---|---|---|---|
| `version` | `u8` | 1 | layout |
| `bump` | `u8` | PDA | canonical |
| `episode_id` | `u64` | from Episode | unique |
| `contestant` | `Pubkey` | Episode.contestant | payout/bonus recipient |
| `outcome` | `Outcome` | Accepted/WonLastCase/Aborted | terminal only |
| `payout_amount` | `u64` micro-USDC | terminal amount | matches committed Episode |
| `payout_kind` | `PayoutKind` | Offer/LuckyCase/None | matches Episode |
| `lucky_case` | `u8` | 0..5 | proof |
| `revealed_mask` | `u8` | final | all cases should be revealed (6 bits) at finalize |
| `offer_count` | `u8` | 1..5 | proof |
| `final_offer_amount` | `u64` | last offer | proof |
| `vrf_nonce` | `u64` | last/callback nonce | proof |
| `audience_predictions` | `u16` | total entries across rounds | proof |
| `audience_correct_total` | `u16` | sum | proof |
| `bonus_lamports` | `u64` | paid or 0 on abort | proof |
| `bonus_paid` | `bool` | false | set true on payment; idempotent guard |
| `settlement_source` | `u8` | 1=MagicAction, 2=fallback `settle_receipt`, 3=abort handler | proof honesty |
| `abort_reason` | `u8` | 0/AbortReason | abort only |
| `result_digest` | `[u8; 32]` | hash of committed Episode fields | binds receipt to episode; verifier recomputes |
| `settled_ts` | `i64` | Clock at base receipt | proof |

**Who writes:** Magic Action `record_episode` (source action) or permissionless base `settle_receipt` / `abort_refund`. Only one receipt per PDA; second write rejects/no-ops idempotently (must not double pay). SOL bonus only for outcome Accepted/WonLastCase and only once; `source_program`/escrow rules per `THREAT-MODEL`.

## 9. BonusVault, AudienceRoom, external accounts

### BonusVault (base PDA `["bonus"]`)
`version u8, bump u8, authority Pubkey, total_paid_lamports u64, total_claims u32`; lamports held by system-owned PDA (or account lamports); top-up admin via system transfer; payout requires `lamports >= banker_bonus_lamports` and recipient/conditions from Receipt/Episode; decrements checked. One top-up per demo.

### AudienceRoom (ER-only ephemeral; P1)
`version u8, bump u8, episode_id u64, claps u32, gasps u32, open_chants u32, total u32, active bool` + macro header; target < 128 B. Created by `create_room` (permissionless on ER after Sealed; sponsor House; one per episode; store address on Episode). `react(kind)` signed/session audience increments checked counts (u32 cap/saturation), no free text. Closed in finalize/abort; rent refunds to House; never exists on base. Do not store durable results here.

### HouseVault (external token account)
Token program (or eSPL program) account; `mint=Config.usdc_mint`, `authority=House PDA`, `amount` test-USDC base units. Delegated to TEE before live episode; program CPIs Token transfer on ER at finalize. Deposit: sponsor/server via eSPL/Payments API/SPL to HouseVault (P0 exact mechanism `[VERIFY]`). Withdraw free: post-MVP config/admin path or eSPL/Payments API. **No private token balances claimed.**

### Crank (external Hydra-owned)
Hydra program PDA; one-shot per offer deadline; seed per Hydra API; `Episode.active_crank` records address; `tick` handler verifies via `require_hydra_crank(instructions_sysvar, expected_crank, position)` and never lists crank PDA in scheduled accounts. Cancel/finish when round resolves.

### SessionTokenV2 (external Session Keys program)
PDA owned by Keys program; authority=user wallet, target program=BANKER ID, expiry≤1 week; validated in `#[session_auth_or(...)]` instructions. Not created/owned by BANKER.

## 10. Relationships

```mermaid
erDiagram
  SHOW_CONFIG ||--o{ HOUSE : "policy for"
  HOUSE ||--|| HOUSE_VAULT : "authority"
  HOUSE ||--|| BONUS_VAULT : "bonus"
  HOUSE ||--o| EPISODE : "has at most one active"
  EPISODE ||--|| CASE_BOOK : "one hidden book"
  EPISODE ||--|| PREDICTION_BOX : "one hidden box"
  EPISODE ||--|| EPISODE_RECEIPT : "base receipt"
  EPISODE ||--o| AUDIENCE_ROOM : "ER-only if created"
  EPISODE ||--o{ CRANK : "one per offer deadline"
  HOUSE ||--o{ HOUSE_VAULT : "token balance"
  EPISODE }o--|| SHOW_CONFIG : "uses curve/assets"
  PREDICTION_BOX }o--|| EPISODE : "episode_id"
  CASE_BOOK }o--|| EPISODE : "episode_id"
```

- `Episode` references `ShowConfig` policy by fixed constants + fields; `liability_locked = Σ caps` must match CaseBook caps.
- `House.active_episode` ↔ `Episode.episode_id` lockstep; `House.locked_liability` changes only at `activate_episode`, finalize, abort.
- `EpisodeReceipt.result_digest` binds committed Episode values; verifier recomputes from public accounts.

## 11. Onchain event schema (indexing; privacy-safe)

Emit Anchor events; none may reveal hidden choices before decision:

| Event | Fields | When | Privacy |
|---|---|---|---|
| `EpisodeOpened` | episode_id, contestant, lucky_case, liability_locked, catalog_digest | base `open_episode` | catalog is public set; no assignment |
| `EpisodeActivated` | episode_id, vault_balance_before, liability_locked | ER activate | public
| `VrfRequested` | episode_id, nonce, request_sig (client stores) | ER start_show | public
| `EpisodeDealt` | episode_id, nonce, deal_digest | ER callback | assignment stays in CaseBook hidden
| `OfferMade` | episode_id, round, offer_amount, offer_ev, factor_bps, deadline_ts | ER make_offer | aggregate only
| `PredictionSubmitted` | episode_id, round, seat, count | ER predict | **no choice**, no new pubkey beyond tx signer
| `RoundResolved` | episode_id, round, audience_correct, resolved_mask | contestant_choice/tick | codes later in Episode; no per-seat choice in log needed
| `CaseRevealed` | episode_id, case_idx, asset_idx, qty, cap, value | OPEN/timeout/last | public after open
| `DecisionApplied` | episode_id, round, choice, case_idx, phase, payout_amount, payout_kind | TAKE/OPEN/timeout | public after decision
| `AudiencePredictionRevealed` | not needed onchain event (PredictionBox public at finalize) | — | — |
| `EpisodeFinalized` | episode_id, outcome, payout_amount, payout_paid | ER finalize | public
| `EpisodeAborted` | episode_id, reason | ER abort_show | public
| `ReceiptSettled` | episode_id, source, bonus_paid, payout_amount, bonus_lamports | base action/fallback/abort | public
| `RoomCreated`/`RoomClosed` | episode_id, address (P1) | ER | public

Events with strings: use fixed bytes/hashes; no unbounded logs. Client/server indexer (scripts/ops) reads logs/accounts for `/api/episodes` and proofs.

## 12. Instruction ↔ account authorization matrix

> Exact accounts/args finalized in program; names are canonical. `S` = signer, `PDA` = program-signed, `sess` = SessionTokenV2 acceptable with authority checks; `any` = permissionless payer/nudge.

| Instruction | Layer | Signer / auth | Writable accounts (key) | Reads / gates | Emits / effect |
|---|---|---|---|---|---|
| `init_house` | base | admin S | Config, House, BonusVault | fresh, devnet policy | policy + vaults |
| `fund_bonus_vault(lamports)` | base | admin S | BonusVault | lamports ≥ 0 | bonus float |
| `open_episode(episode_id, lucky_case, catalog[6])` | base | House authority S | House, Episode, CaseBook, PredictionBox, Receipt | `!has_active`; 6 caps>0; lucky 0..5; IDs unique; catalog valid | creates accounts; phase Created; next_episode_id++ |
| `delegate_group` (batched) | base | payer S (`any` pays) | House, Episode, CaseBook, PredictionBox | accounts owned by program; same TEE validator; seeds match | accounts delegated; phase Delegated |
| `activate_episode` | ER/TEE | any S payer (or operator) | House, HouseVault, Episode | House delegated, vault delegated; `vault.amount >= locked + liability + reserve`; `!has_active` | House lock/active; phase Sealed? (with init perms) |
| `init_permissions` | ER/TEE | any payer; program PDA signs CPIs | Episode, CaseBook, PredictionBox, perms, vaults | delegated + pre-funded permission rent; idempotent (rejects twice) | CaseBook/PredictionBox private no members; `is_private=true` |
| `create_room` (P1) | ER/TEE | any payer/sponsor House | Episode, AudienceRoom, House | room absent; phase live; House delegated | Ephemeral AudienceRoom created; address stored |
| `start_show(client_seed)` | ER/TEE | contestant S/sess or any fee payer? [decide: require contestant signer/sess] | Episode, VRF program/queue + injected accounts | phase Sealed; nonce++; `vrf_pending=true`; queue allowlisted | VRF request; phase Dealing |
| `deal_callback(randomness, nonce)` | ER/TEE (callback) | scoped VRF identity S (macro) | Episode, CaseBook | `vrf_pending`, nonce match, data valid, phase Dealing | permute catalog by randomness; digest; phase OfferPending |
| `make_offer` | ER/TEE | any S payer | Episode, CaseBook, Oracle feeds, House, HouseVault | phase OfferPending; Oracle checks; factor; `offer ≤ safe cap`; cap total; deadline now+window | offer fields; phase Offer; emit |
| `arm_clock` | ER/TEE | any S payer (or integrated in make_offer) | Episode, House (sponsor), Hydra program | phase Offer; no active live crank for round; pre-funded rent | one-shot Hydra crank at deadline slot; store |
| `predict(choice)` | ER/TEE | audience S/sess | Episode, PredictionBox | phase Offer; before deadline; seat available/existing; round unresolved; choice 1/2; unique | choice stored sealed; count++; seat owner assigned; no choice leak |
| `react(kind)` (P1) | ER/TEE | audience S/sess | Episode, AudienceRoom | room live; kind 1..3 | increment aggregate count |
| `contestant_choice(choice, case_idx)` | ER/TEE | contestant S/sess only | Episode, CaseBook, PredictionBox, House, HouseVault, Oracle feeds (for final value) | phase Offer; before deadline; choice legal; case openable/unrevealed; `payout_amount ≤ caps` | reveal or accept; copy round predictions; terminal or next pending; set crank cleanup |
| `tick(crank_position)` | ER/TEE scheduled | Hydra Trigger; `require_hydra_crank` | Episode, CaseBook, Oracle, House, PredictionBox, + scheduled accounts (no crank PDA) | phase Offer; deadline reached; expected crank/pos | same as OPEN(default lowest openable) |
| `client_tick` | ER/TEE | any S payer | same as tick minus Hydra | phase Offer; `now >= deadline_ts + jitter`; no early | same as tick |
| `finalize` | ER/TEE | any S payer; payout destination = contestant token acct | Episode, CaseBook, PredictionBox, House, HouseVault, contestant token acct, AudienceRoom, perms, Magic context/action accounts | phase Accepted/WonLastCase; `!payout_paid`; vault balance; token accounts delegated/same TEE; permissions update; close room | payout once; House release; flip public; commit+undelegate with action; phase Finalized |
| `abort_show(reason)` | ER/TEE | any S payer after grace (or admin pre-start) | House, Episode, CaseBook, PredictionBox, perms, crank, (room) | phase pre-terminal; gate; no payout; release | phase Aborted; House release; flip public; cancel crank; commit+undelegate |
| `record_episode` (`#[action]`) | base post-commit | escrow signer pinned via injected `escrow`; escrow_auth bound program PDA | EpisodeReceipt, BonusVault, contestant, committed Episode/House (read) | committed phase Finalized; payout_paid; receipt absent; escrow auth; digest match | receipt source action; bonus once; idempotent |
| `settle_receipt(episode_id)` | base | any S payer | EpisodeReceipt, BonusVault, contestant | Episode undelegated/committed Finalized; receipt absent; payout_paid; source fallback | receipt source fallback; bonus once; idempotent |
| `abort_refund(episode_id, reason)` | base | any S payer | EpisodeReceipt | Episode undelegated/committed Aborted; House liability released in committed state; receipt absent | abort receipt; no bonus/payout; idempotent |

**Session rules:** only contestant choice / predict / react (and optionally start_show) may accept session token; `open_episode`, `fund_bonus_vault`, `abort_show` admin, withdraw and any admin path remain wallet-only. Session validation includes authority, target program, expiry, revocation.

## 13. Offchain records (minimal; no SQL DB)

### 13.1 `proofs.json` / `ProofRecord` (committed in repo, generated)
| Field | Type | Required | Rules |
|---|---|---|---|
| `id` | string | yes | stable e.g. `PER-01`, `VRF-01` |
| `integration` | enum | yes | `er, per, vrf, oracle, espl, payments, session, hydra, action, ephemeral, router, soar, product` |
| `claim` | string | yes | one measurable sentence |
| `artifactType` | enum | yes | `tx`, `test`, `script`, `screenshot`, `video`, `limits` |
| `txSig` / `url` / `path` | string | conditional | explorer/test path must open; no placeholders |
| `status` | enum | yes | `verified`, `failed`, `pending`, `cut`, `not-attempted` |
| `verifiedAt` | ISO8601 | verified only | date |
| `notes` | string | yes | limitations/cut reason; no secret |

**Authorization:** public read; only scripts/build update; validated by `tools/check-docs.mjs`/proof-sync; `/proofs` shows `verified` only if link check + evidence exists. No hand-written green.

### 13.2 Faucet KV record (optional Upstash/Vercel KV / in-memory fallback)
- Key `faucet:{walletPubkey}:{YYYYMMDD}`; value `{ count, solLamports, usdcUnits, lastAt, sigs[] }`; TTL 24h.
- Separate IP key `faucet:ip:{sha256(salt+ip)}:{YYYYMMDD}` TTL 24h; store hash only, never raw IP in KV/logs.
- Daily global key `faucet:budget:{YYYYMMDD}`; atomic check/decrement before sending; if absent, in-memory best-effort per instance + onchain wallet cap; document limits.
- Validation: valid base58 Pubkey, not House/faucet/program PDA, devnet; daily cap per wallet and IP; no arbitrary transfers; log signature/amount only (no keys).

### 13.3 Read models (derived, not authoritative)
`EpisodeSummary` = public chain fields + phase + balances + proof counts + ages; `LeaderboardRow` = aggregate from public episodes' resolved prediction codes/seat_owners after finalize (`{pubkey, points, correct, entries, episodes, isBot}`). Bot label is a server-side known bot pubkey list in `scripts/e2e/bots.json` (no claiming real users if none). Empty leaderboard is valid; no seeded fake rows on landing without `DEMO` tag.

## 14. Validation and invariants (complete list)

| ID | Rule | Where enforced |
|---|---|---|
| DM-01 | Exactly one `House` active episode; `open_episode`/`activate_episode` require `!has_active` and matching ID | Program + test |
| DM-02 | `liability_locked == Σ caps[0..6]`, all caps >0, bounded u64; `locked_liability` never underflows | Rust checked math + fuzz |
| DM-03 | `HouseVault` balance ≥ `locked_liability + liability_locked + reserve_units` at activation; ≥ payout at finalize | Program checks |
| DM-04 | `remaining_mask` starts 63; every OPEN clears exactly one openable bit and sets revealed bit; lucky never opened; at least 1 bit remains until win; TAKE/terminal no further open | Program + unit tests |
| DM-05 | TAKE only sets payout=offer; OPEN at 2 remaining sets payout=capped lucky value at then-current valid Oracle; `payout_kind` consistent | Program + tests |
| DM-06 | Offer ≤ `remaining_ev * factor_bps/10000` (floor) and ≤ vault safe capacity; factor matches remaining count; EV from validated current prices | Program + recompute test |
| DM-07 | Oracle pinned key/owner, exponent canonical, posted_slot>0, positive, min/max sanity, publish_time fresh; stale → Paused, no offer/decision | Program + negative tests |
| DM-08 | VRF callback only matching pending nonce, phase Dealing, `vrf_pending`; duplicate/wrong/replayed rejected; nonce increments per request; timeout enforces wait | Program + tests |
| DM-09 | `CaseBook` and `PredictionBox` have no members + private on TEE until terminal; no instruction flips public early; no commit of private plaintext before flip | Program + privacy test |
| DM-10 | `PredictionBox` one byte per seat/round; seats unique up to 16; only before decision/Offer; Episode `audience_predicted` consistent; prediction results copied only after decision for that round | Program + tests |
| DM-11 | Contestant identity: only `Episode.contestant` signer or valid SessionTokenV2 scoped to BANKER and authority; audience seat owner matches signer/session; privileged ops wallet-only | Program checks + negative tests |
| DM-12 | Payout once: `payout_paid` false→true only around successful token CPI; finalize repeat rejected; receipt one per PDA; bonus `bonus_paid` once | Program + tests |
| DM-13 | `record_episode` authenticated by injected escrow signer bound to program PDA; not callable directly by wallets; `settle_receipt` fallback only after committed/undelegated Finalized state; `abort_refund` only Aborted | Program + negative tests |
| DM-14 | `tick` requires Hydra crank auth; `client_tick` only after deadline_ts + jitter; auto-open default = lowest index in `openable_mask`; one-shot effect | Program + tests |
| DM-15 | Finalize/abort flips permissions public **before** commit; AudienceRoom closed refund to House; crank cancelled/retired; committed fields digest match base Receipt | Program + verifier |
| DM-16 | `AudienceRoom` never stores durable results; no base account created; refund accounted | Program + base account check |
| DM-17 | All enums u8 parity Rust/IDL/client; all states bounded; no unbounded strings/vecs in committed accounts | tests + IDL check |
| DM-18 | No secrets/PII in accounts/events/logs beyond public pubkeys (which are inherently public) and later revealed choices | tests/docs |

## 15. Retention and deletion

- **Permanent public:** `ShowConfig`, `House`, `BonusVault`, `EpisodeReceipt`, committed `Episode`/`CaseBook`/`PredictionBox` for proofs; no deletion (audit trail).
- **Ephemeral:** `AudienceRoom` closed at finalize/abort; ER-only; rent returns to House. `E`-only intermediate state not required after commit.
- **Offchain TTL:** faucet KV records expire 24h (day rollover); rate-limit IP hashes expire 24h. Server logs: Vercel default retention; no app PII log lines. No account deletion flow (no accounts).
- **Burner reset:** user can clear localStorage (UI control in BurnerCard/settings menu); funds remain onchain at pubkey; warns to export/withdraw first. Server cannot delete user key.
- **Replay/read cache:** short TTL (≤30s) reread from chain; restart safe.

## 16. Migration and seed data

- **No SQL migrations.** Program deployment per environment; use Anchor `anchor keys sync`/declare_id; record program ID + IDL hash + deploy slot in `CANON.md`/README. Any account layout change requires fresh devnet program ID or explicit upgrade + full proof re-run; never edit historical evidence.
- **Seed script `scripts/ops/seed.ts` (idempotent, devnet only):**
  1. confirm network devnet + program ID;
  2. `init_house` with devnet test-USDC mint, pinned assets, proposed curve/caps config from `config/banker.devnet.json` (config checked into repo, no secrets);
  3. top up `BonusVault` with devnet SOL from admin (0.1 SOL example) and `HouseVault` with test USDC ≥ Σ caps + reserve (e.g. 110 test USDC for 100 cap + buffer) from faucet/admin;
  4. verify balances/IDs; write seed manifest (public addresses only) to `docs/evidence/seed.json`.
- **Default devnet catalog example `[ASSUMED Q-005; replace after simulation/P0]`:** 6 slots, caps sum 100 test USDC: small 5, small 8, medium 12, medium 16, large 24, jackpot 35; assets chosen from P0-verified feeds, quantities set to target USD value bands / caps. No real value; UI labels test USDC/`DEMO` until real episode.
- **Proof seed:** first seed script runs produce signatures recorded in `proofs.json`; do not hand-edit status.

## 17. Open data questions

Q-005 (caps/curve/bonus), Q-007 (mint/decimals/faucet), exact feed IDs/exponents, exact eSPL HouseVault flow, exact PredictionBox size/commit, exact Hydra seed/layout, exact session auth macro fields, exact Proof service endpoint. All tracked in `OPEN-QUESTIONS.md` / `TRD §13`; `[VERIFY]` before implementation.
