# BANKER — pilot scope, trust and technical notes

_Last updated: 2026-12-22. Devnet only. Free entry. Test USDC and devnet SOL prizes have no cash value._

BANKER is a live onchain game show shipped as a full devnet pilot. This file is the plain-language scope and trust note for judges and operators: what is live, what value it moves, and which assumptions are deliberate.

## Network and value

- **Devnet only:** Solana devnet, MagicBlock devnet Private ER/TEE validator `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo`, Pyth Lazer SOL/USD devnet feed `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu`.
- **No cash value:** prizes are our own devnet test USDC mint (`82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc`, 6 decimals) plus a `0.05` devnet SOL champion bonus. No purchase, no paid chance, no house edge, no withdrawal to real value.
- **Free entry, sponsor-funded pilot:** the HouseVault was prefunded for this pilot. There are no commercial sponsors or real prizes in this build.
- **Original format:** BANKER is original branding and an original hidden-case game-show format, not affiliated with any TV format.
- **Single active episode:** the House PDA runs one live episode at a time; episodes run sequentially.
- **16 audience seats, 5 offer rounds, 6 cases.**

## Live stack in this build

Every row is load-bearing in a real episode and opens on `/proofs`, `/judges` or `/api/*`:

- **Ephemeral Rollup + Private ER/TEE:** episode accounts live on the MagicBlock TEE rollup; offers, choices, reveals, predictions and payout execute there.
- **Ephemeral Permissions (PER):** CaseBook and PredictionBox are private no-member accounts. A fresh outsider keypair reads both as `null` while live; after finalize both are readable. Public Episode aggregates stay readable while live. Evidence: `docs/evidence/web-flow-and-privacy.json`.
- **MagicBlock VRF:** ER request + callback shuffle the six cases into the private CaseBook; deal nonce is recorded.
- **Pricing Oracle:** `make_offer` and case opens read the pinned Pyth Lazer SOL/USD feed with owner/key/freshness/bounds checks, compute capped values and a deterministic offer. Stale data fails closed.
- **eSPL test USDC:** HouseVault custody on the ER; `finalize` pays the contestant once and sets `payout_paid`.
- **Magic Actions + base receipt:** `finalize` schedules `commit_and_undelegate` for Episode/CaseBook/PredictionBox with a post-undelegate `record_episode` Magic Action. The committor base transaction undelegates all three accounts and invokes `record_episode`, writing the public receipt (`settlement_source = 1`) and paying the `0.05` devnet SOL champion bonus. Evidence: episode 021 (`docs/evidence/magic-action-episode-21.json`).
- **Magic Router:** live JSON-RPC `getRoutes` / `getDelegationStatus` discovery exposed at `/api/router` and in the judge room live stack panel.
- **Payments API:** live health, balance and delegation checks for HouseVault on `devnet-private` via `/api/payments` and the judge room live stack panel.
- **Timeout engine:** after the 20-second decision window, permissionless `client_tick` auto-opens the lowest openable case and the next offer is priced.

## Actual public constants

- Cases (SOL exposure / sponsor cap in test USDC): `0.035/$5.00`, `0.055/$8.00`, `0.085/$12.00`, `0.115/$16.00`, `0.180/$24.00`, `0.260/$35.00`. Cap sum = `100.000000` test USDC.
- House reserve above locked liability: `0.10` test USDC.
- Decision window: `20s`; VRF timeout: `90s`; pause/abort grace: `8s`.
- Offer factor by cases left: **6 → 96% · 5 → 90% · 4 → 82% · 3 → 72% · 2 → 60%** of remaining EV. Contract array `factor_bps = [6000,7200,8200,9000,9600]`, indexed by `remaining - 2`.
- Lucky case wins only when all five non-lucky cases are opened; payout is the lucky case capped value at the final Oracle read.

## Trust model

- **TEE privacy is hardware operator trust + PER enforcement, not zero knowledge.** The MagicBlock TEE operator can observe execution; no-client PER blocks every other client while live and finalize flips both books public.
- **Base receipt authority:** the primary path is trustless in the sense of atomic ER-initiated settlement: `finalize` schedules `MagicIntentBundleBuilder::commit_and_undelegate` with a post-undelegate `record_episode` action bound to the program's action-authority PDA and escrow. The base transaction restores program ownership, writes the receipt (`settlement_source = 1`) and pays the bonus once. `admin_finalize_episode` (`settlement_source = 4`) remains as the operator fallback for older episodes or a stripped/failed Magic Action, and `admin_cancel_episode` handles stuck-before-settlement recovery. ER payout and permission flips are separate ER transactions confirmed via TEE RPC. Payout amount is program-enforced; the admin cannot alter hidden cases, the offer formula, the contestant's move, or pay arbitrary amounts.
- **Embedded burner is demo UX:** an HttpOnly cookie holds a devnet burner keypair; the server signs the burner's ER transactions; a devnet faucet drips 0.02 SOL once per fresh wallet per process. No private key is shipped in client JS or repo source; server admin/faucet keys come from encrypted env or ignored local files.
- **Emergency recovery:** `abort_show` on the ER makes both books public; the House authority can release the liability lock and write an aborted receipt with `admin_cancel_episode`. It cannot pay a prize and is not used while the show is healthy.
- **Faucet limits are in-memory:** demo anti-abuse only; serverless cold starts reset them.
- **Known devnet liveness:** the Magic Action base transaction normally lands within seconds; the app polls the base receipt before using the source-4 fallback, retries automatic finalize, and shows last known state on poll failure. Devnet RPC/TEE latency can occasionally delay the commit.

## Production-grade next steps

For a real-value production version: harden base settlement with an independent proof bridge and remove the admin fallback; add durable signature/index storage; add external wallet onboarding; widen the Oracle catalog beyond SOL/USD; add legal review, real custody, observability and sponsor tooling. These are roadmap items, not current claims.

## Proof verification

Run the public verifier (no admin key, no writes):

```bash
node --import tsx scripts/verify/verify-proofs.ts
```

See `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md`, `PROOFS.md`, and `/judges`.
