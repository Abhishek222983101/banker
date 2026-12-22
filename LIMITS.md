# BANKER — limits, cuts, and trust model

_Last updated: 2026-12-22 (Solana Blitz v11 submission build)._

BANKER is a devnet pilot of a live onchain game show. This file is the honest list of what is real, what is cut, and what you should not assume. The same limits are shown on [/rules#limits](https://banker-web-beryl.vercel.app/rules#limits) and [/proofs](https://banker-web-beryl.vercel.app/proofs).

## Network and value

- **Devnet only.** Solana devnet, MagicBlock devnet Private ER/TEE validator `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo`, Pyth Lazer SOL/USD devnet feed `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu`.
- **No cash value.** All prizes are our own devnet test USDC mint (`82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc`, 6 decimals) plus a `0.05` devnet SOL champion bonus. There is no withdrawal to real value, no purchase, no paid chance, and no house edge.
- **Free entry, sponsor-funded.** There is no entry fee. "Sponsor-funded" means the HouseVault was prefunded for this pilot; there are no commercial sponsors or real prizes in this build.
- **Not affiliated with any TV format.** BANKER is original branding and an original hidden-case game-show format.
- **Single active episode.** The House PDA allows one live episode at a time. An episode must finish or be recovered before the next one can open.
- **16 audience seats, 5 offer rounds, 6 cases.** Wallets not admitted beyond the 16 seats cannot predict. The UI uses one seat per browser burner.

## Verified end-to-end (devnet)

Each claim below has a real devnet transaction or a recorded verification in `docs/evidence/`.

- Ephemeral Rollup + Private ER: episode accounts delegated to the MagicBlock TEE; live loop runs on the ER.
- Ephemeral Permissions (PER): CaseBook and PredictionBox created as private no-member accounts. A fresh outsider keypair reads both as `null` while live; after finalize both are readable. Public Episode aggregate remains readable while live. Evidence: `docs/evidence/web-flow-and-privacy.json` (episode 11, final deployed binary).
- MagicBlock VRF: ER request + callback shuffle the six cases into the private CaseBook; deal nonce is recorded.
- Pricing Oracle: `make_offer` / `open` read the pinned Pyth Lazer SOL/USD feed on the TEE with owner/key/freshness/bounds checks, then compute capped case values, remaining EV and the deterministic offer. Stale data fails closed.
- eSPL test USDC: HouseVault is the House PDA's test-USDC custody; `finalize` pays the contestant once on the ER and sets `payout_paid`.
- Base receipt: `admin_finalize_episode` writes the public receipt and pays the `0.05` devnet SOL champion bonus.
- Timeout fallback: if the contestant does not choose within 20 seconds, the permissionless `client_tick` auto-opens the lowest openable case and the next offer is priced. This was exercised in local and production testing.
- Embedded burner UX: no wallet extension; an HttpOnly cookie holds a devnet burner keypair; TEE auth tokens are signed per burner; a faucet drips devnet SOL (0.02 SOL) on first use. If the faucet is slow, the first move retries the funding check before signing.

## Actual public constants

- Cases (SOL exposure / sponsor cap in test USDC): `0.035/$5.00`, `0.055/$8.00`, `0.085/$12.00`, `0.115/$16.00`, `0.180/$24.00`, `0.260/$35.00`. Cap sum = `100.000000` test USDC.
- House reserve above locked liability: `0.10` test USDC (`RESERVE_UNITS = 100_000` micro-USDC).
- Decision window: `20` seconds.
- VRF timeout: `90` seconds; pause/abort grace: `8` seconds.
- Offer factor by cases left (actual deployed program): **6 → 96% · 5 → 90% · 4 → 82% · 3 → 72% · 2 → 60%** of remaining EV. Contract array `factor_bps = [6000, 7200, 8200, 9000, 9600]` indexed by `remaining - 2`; earlier design docs described the reverse curve and those docs now carry an as-built note.
- Special payout: lucky case wins only if all five non-lucky cases are opened; its payout is the lucky case's capped value at the final Oracle read.

## Cuts (not built, not claimed)

1. **Magic Actions `commit_and_undelegate` / post-commit action — CUT.** The SDK `MagicIntentBundleBuilder` path failed against this ER stack (`Custom 3007` / `InvalidInstructionData`). `finalize` and `abort_show` therefore run ER payout / permission flips only; delegated accounts are not committed back. Base settlement is an operator-attested `admin_finalize_episode` (`settlement_source = 4`), not an onchain Magic Action receipt. The permissionless base fallbacks `settle_receipt`/`abort_refund` exist in the program but are not usable while the episode accounts stay delegated; emergency recovery uses `admin_cancel_episode`.
2. **Hydra crank — CUT.** No Hydra scheduler is wired. The 20-second deadline is enforced onchain and advanced by a permissionless `client_tick` called by the app/server when expired.
3. **SessionTokenV2 / external wallets — CUT.** There is no wallet-extension or session-token flow. The browser uses an embedded devnet burner cookie and the TEE auth-token challenge.
4. **Ephemeral Accounts / separate AudienceRoom — CUT.** Audience predictions live in the same delegated Episode + private PredictionBox. No separate audience account or reactions room is deployed.
5. **Payments API / Magic Router / paid entry — CUT.** Entry and predictions are free; there is no gasless USDC payment, deposit/withdraw path, or Magic Router discovery. The app talks to devnet RPC and the devnet TEE endpoint directly.
6. **Multi-asset Oracle catalog — CUT.** Only SOL/USD is priced. All six cases are SOL exposure with USD caps. Multi-asset case catalogs were not implemented.
7. **Leaderboard, clips, audience reactions, sponsor admin — CUT.** The app ships landing, play, live contestant episode, audience watch, result, proof wall, and rules pages. A persistent cross-episode leaderboard, video clipping, and sponsor campaign tooling are future work.
8. **Durable signature ledger — PARTIAL.** Transaction signatures returned by API actions are cached in server memory and in the contestant browser's `localStorage`, and a canonical full run is embedded in `/proofs` (episode 007). On Vercel's serverless functions, cross-client ER signatures (e.g. audience predictions) may not appear in another browser's live result log after cold starts. The base receipt and public state are always read from chain, and the canonical evidence is immutable in the repo.
9. **Magic Action debug instructions — REMOVED.** `debug_finalize_stage` and `debug_abort_stage` existed during development and were removed before the final deploy. The deployed program hash is recorded in `docs/evidence/final-deploy.json`.
10. **Onchain test-USDC mint authority — PILOT KEY.** The test-USDC mint authority is the operator admin key (held only in server env/ignored local file). This is devnet test currency; do not treat it as a real stablecoin or production custody design.

## Trust and security assumptions

- **TEE trust.** Privacy relies on MagicBlock's Private ER running in an attested TEE and on no-member PER enforcement. It is not zero-knowledge privacy against the TEE operator. The operator admin key drives setup, offer nudges, finalization and emergency cancellation. It cannot edit hidden case contents, change the deterministic offer formula, make the contestant's move, or pay arbitrary amounts.
- **Base settlement trust.** Because Magic Actions are cut, the operator attests the ER result into the base receipt with `admin_finalize_episode`. The ER payout itself is program-enforced and observable in the recorded ER receipt/signature. A production version should restore trustless commit/action settlement.
- **Embedded burner is demo-only.** The burner secret sits inside an HttpOnly cookie in this browser, and the faucet is free devnet SOL. Do not reuse this pattern for real funds. No private key is shipped in client JS, repo source, or logs; server admin/faucet keys are environment secrets.
- **Oracle sanity window.** The oracle max age and min/max price bounds are configured at `init_house`; within that window the app trusts the pinned Pyth feed and exponent. Verify the pinned key/freshness in `docs/03-SYSTEM/` or the deployed House account if adapting beyond devnet.
- **Known devnet liveness.** Devnet RPC/TEE latency can make a finalize call take a few seconds; the UI retries automatic finalize and shows last-known state on poll failure. Episodes can be recovered with `admin_cancel_episode` if stuck before a valid settlement.
- **Faucet rate limit is in-memory.** The faucet limits each burner to one drip per process memory and ~400 keys per process; serverless cold starts reset this. It is a demo faucet, not anti-abuse infrastructure.

## What a production build would need

- Restore Magic Actions/commit or another trustless base settlement path, with permissionless fallbacks actually usable.
- Replace operator-attested settlement with a verifiable bridge/proof and independent monitoring.
- Durable storage for transaction/signature indexes and audience sessions.
- Real wallet + session-key support, funded-value legal review, KYC/eligibility where required, real custody, rate limiting, and observability.
- Multi-asset Oracle validation, broader case catalogs, sponsor tooling, and a real audience league.

See `PROOFS.md` for the verification index and `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` for the exact architecture shipped.
