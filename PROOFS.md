# BANKER — proof index

_Last updated: 2026-12-22. Program ID `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` (devnet)._

The human-readable proof wall is **https://banker-web-beryl.vercel.app/proofs**. This file records where each proof came from and how to re-check it.

## What is proven, and where

| Claim | Evidence | Verify |
|---|---|---|
| Program is live on Solana devnet | Program `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`; ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ`; final deploy slot `535770992` | [Solana Explorer program](https://explorer.solana.com/address/HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX?cluster=devnet) |
| Final binary hash matches local build | `sha256 b77cef8b782f94082c5944aa3f9fff3398f3744e5c5066df51cff583aeed89d8…` for `target/deploy/banker.so` and `solana program dump`; upgrade signature `3UmnpQConnMvCx7wnZhADsvqyy7PNmGtKQkiiycehgwdAvZRHZxuMH9rf1xAGwZW7Y2tFyAXwg44vvwgMSeDibCz` | `docs/evidence/final-deploy.json` |
| Full episode 007 run: open → delegate → activate → PER → VRF → 5 offers → predictions → TAKE → ER payout → base receipt + SOL bonus | 7 base txs + 16 ER signatures + normalized receipt in `docs/evidence/e2e-core.json`; embedded copy in `apps/web/src/data/proofs.json`; table on `/proofs` | [Base receipt tx](https://explorer.solana.com/tx/2ngkGXKzHZHPrPJCzqwrH8H6MarwXa4EJyDjRKqmo64THjF8Cjv1dNiKhuaA74WqyACafzvzQX739rsyFddrLoXz?cluster=devnet); `/proofs` |
| Privacy while live + public flip after finalize (final deployed binary) | Episode 011 probe: fresh outsider keypair with own TEE auth token reads `CaseBook → null`, `PredictionBox → null`, public `Episode` aggregate → readable; after finalize both books readable (520 B / 264 B); payout paid once, bonus paid | `docs/evidence/web-flow-and-privacy.json`; base receipt tx [3Bx6Qwyj…](https://explorer.solana.com/tx/3Bx6QwyjHbmn455kZR9DgiiPXUk7qc1Z1vG3xzFMZccFhe2P1s4KrHxTqZNpKGeQkSgQ9p5r5rxKk1DschXRFHuL?cluster=devnet); `/proofs#privacy` |
| Lucky-case win path (all five opens, no TAKE) | Production episode 016: contestant chose lucky case 6 and opened cases 1–5 across five offers ($40.31 → $35.98 → $24.30 → $10.56 → $4.83); opening the final non-lucky case triggered outcome 2 / payout kind 2, ER payout `$3.16` (`3,164,701` micro-USDC, lucky case capped value), `0.05` SOL bonus, base receipt `49bKG6cQ…`; 5 offers recorded | `docs/evidence/prod-lucky-win.json`; `/episode/16`; screenshot `docs/assets/banker-lucky-win.png` |
| No-wallet UX + audience predictions + timeout fallback + production deployment (Vercel) | Production Playwright runs: episode 013 (separate mobile audience locked prediction, timeout `client_tick` auto-opened case, contestant TAKE, payout `$28.65` test USDC, 0.05 SOL bonus, base receipt, 12 tx rows, settled audience page); episode 015 recorded demo run (audience predicted OPEN -> `1 sealed / 1 correct`, TAKE `$28.50`, bonus paid, base receipt `5cSoLbNt…`, 97.9s voiced/captioned/scored demo film). Receipts + base signatures: `docs/evidence/prod-episodes.json`; video `docs/demo/banker-demo.mp4` / `https://banker-web-beryl.vercel.app/demo/banker-demo.mp4` | Production URLs `/api/health`, `/api/episodes/7` → 200; `/episode/13`, `/episode/15`, `/proofs`, `/rules` public; desktop 1440 + mobile 390 check |
| Production Vercel Magic Action repeat (episode 022) | Fresh production run through `/api/episodes/22/finalize`: offer `$39.73` → OPEN case 1 → `$31.38` → TAKE; finalize **2.839s**; base action tx `5mMnrr48…` ran `ProcessUndelegation` ×3 + `RecordEpisode`; receipt `source = 1`, bonus paid, accounts owned by program, no admin fallback | `docs/evidence/prod-episode-22-magic-action.json`; [base action tx](https://explorer.solana.com/tx/5mMnrr48Q8R3SVmbSCFtvCE34V2N7m2oLZzN7DHfcLyJ3jmAUjrqkG8EBe57GZJMWtP3EAFXrL6F37yKcjyYfoHL?cluster=devnet) |
| Magic Actions + `commit_and_undelegate` (episode 021) | `finalize` paid `31,534,353` micro-USDC on the TEE, flipped both books public, then scheduled `commit_and_undelegate` + post-undelegate `RecordEpisode`. Base tx `B6K1ngJy…` ran `ProcessUndelegation` x3 and `RecordEpisode`; receipt `source = 1`, `0.05` SOL bonus paid, Episode/CaseBook/PredictionBox owned by the program on base (`isDelegated: false`) | `docs/evidence/magic-action-episode-21.json`; [base action tx](https://explorer.solana.com/tx/B6K1ngJywry2BVxRBLx7osFy2ywxAYMsoXDeR6qeKKDFi68DW39NSmbh4Zy1hUihQucpp29fdvfJYherArnMohu?cluster=devnet); verifier checks it |
| Magic Router live integration | Production `/api/router` queries `getRoutes` + `getDelegationStatus` on `https://devnet-router.magicblock.app/`; judge room shows discovered ER routes live; public verifier checks it | `GET /api/router`; `/judges` live stack panel; `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` |
| Payments API live integration | Production `/api/payments` queries hosted Payments API `/health` and `/v1/spl/balance` for HouseVault on `devnet-private`, confirming delegation to TEE validator + endpoint; judge room shows it live | `GET /api/payments`; `/judges` live stack panel; `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` |
| Reproducible chain E2E | `scripts/e2e/core.ts` drives a full episode directly with devnet keys (no web server required) | `node --import tsx scripts/e2e/core.ts` |
| Reproducible web-flow + privacy probe | `scripts/e2e/web-evidence.ts` drives the local web API with two burner cookie jars, outsider TEE reads, audience prediction, TAKE and finalize; writes `docs/evidence/web-flow-and-privacy.json` | Start `pnpm --dir apps/web dev`, then `node --import tsx scripts/e2e/web-evidence.ts` |
| Public proof verifier (no admin key, no writes) | `scripts/verify/verify-proofs.ts`: hashes onchain program bytes, checks House constants, base tx confirmations, episode receipts (7/11/13/15/16/17), privacy JSON, lucky-case path, Magic Action base tx + episode 021 source-1 receipt + undelegated accounts, demo video copies, offer vectors, Rust test capture and production `/api/health`, live Magic Router discovery (`/api/router`) and Payments API balance/delegation check (`/api/payments`) (**74/74 required checks passed** at last run) | `node --import tsx scripts/verify/verify-proofs.ts` |
| Judge room + reviewer docs | `/judges` page, `JUDGE-GUIDE.md` (criteria map, integration matrix, limits), `JUDGE-PROMPT.md` (copy-paste skeptical reviewer prompt) | https://banker-web-beryl.vercel.app/judges |
| Unit/consistency tests | 7 Rust tests in `programs/banker/src/lib.rs` (`#[cfg(test)]`): cap sum, value floor/cap, deployed factor mapping (6→96%..2→60%), episode 007 offer rounding vector (`17,117,537 × 6000 / 10,000 = 10,270,522`), liability cap, masks, constants | `cd programs/banker && cargo test` (7 passed); captured output `docs/evidence/unit-tests.txt`; `anchor build`; `pnpm --dir apps/web build` |

## Canonical episode 007 base transactions (Solana Explorer)

These are real base-layer devnet transactions. ER transaction signatures from the same run are in `docs/evidence/e2e-core.json` and `/proofs`; ER signatures are confirmed on `devnet-tee.magicblock.app` and are **not** Solana base transactions.

| Step | Signature |
|---|---|
| Fund test keys | [`VDVgwtwy…V6CL`](https://explorer.solana.com/tx/VDVgwtwyaHxQT3brigEbGhPzovWg3rzHW645tAVvdUtt92bBMbRi46n4j3VBYXcZKijz8t1DPrkmXX7XxK7V6CL?cluster=devnet) |
| Contestant eSPL custody | [`4RFudT9M…WQUu`](https://explorer.solana.com/tx/4RFudT9M1ShtVAj4QnbbH5N6iQqY9fn7ihSvn6fWCrrHRYyvVZqjkPrUg48UPWXLdemnrv6Bq9HKxapRznNWeQUu?cluster=devnet) |
| Open episode (lock liability) | [`4Rm1aRcV…dKsS`](https://explorer.solana.com/tx/4Rm1aRcVfJoNiRpUjpv39XhMEBKe5mSC3jhoVkJMsfwnATuxeHFhhbkb23vZ1WtRkZ2g1RsYrPqdrGmqqSNadKsS?cluster=devnet) |
| Delegate Episode → TEE | [`2QbpCdrv…xQXE`](https://explorer.solana.com/tx/2QbpCdrvgzV6qQvEcxnj3L5YmJivtQSSQfyYT6AeFhvPcXU1eev5tg1YuU2VvxvV6ojAyoHouyQpekqJ2y89xQXE?cluster=devnet) |
| Delegate CaseBook → TEE | [`2UFxFVtW…QhHC`](https://explorer.solana.com/tx/2UFxFVtW47iFKqpZz1bAKydzhL38cAKkg9ohhb7ahar2azpaygZRqkvm1UFWDmmZ5KY8KwqL3EabevZGzTjoQhHC?cluster=devnet) |
| Delegate PredictionBox → TEE | [`5my4rv8P…b2D`](https://explorer.solana.com/tx/5my4rv8P7P6HPBhHUKsisukyszaXJktpSqHaKxJBJZSvsPQfNX6AKU935tcVExSzUpefHAc4sGv2vZhJqjKv7b2D?cluster=devnet) |
| Base receipt + 0.05 SOL champion bonus | [`2ngkGXKz…oXz`](https://explorer.solana.com/tx/2ngkGXKzHZHPrPJCzqwrH8H6MarwXa4EJyDjRKqmo64THjF8Cjv1dNiKhuaA74WqyACafzvzQX739rsyFddrLoXz?cluster=devnet) |

Episode 007 receipt summary: outcome 1 (offer accepted), payout `10,270,522` micro-USDC (`$10.27` test USDC), champion bonus `50,000,000` lamports (`0.05` SOL), audience predictions `6`, correct `4`, settlement source `4` (program-authority finalize), House total paid out `15,475,148` micro-USDC at that time.

## Public addresses

| Item | Address |
|---|---|
| Program | `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` |
| ProgramData | `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ` |
| Authority | `HuHZuySqKNeHcBCUajcgBvdYdjWjtubJFA3iJr1j1c3P` |
| Test USDC mint | `82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc` |
| House PDA | `5e5VWwMAjbHqzcgpN5BueFJ9QGqT7mdZMkCpuqHmSR9S` |
| BonusVault | `ASYxZafD4A2busg8ton1hxVo3aZeoV6s2nZNQDMGBM5j` |
| HouseVault canonical ATA | `GBwxiQMs58UbnTNTA7Knu7dKeHxBnzCU9dhVJcEdXajf` |
| HouseVault eATA | `2ad7TBs4H9Mcg6kEuuSMfwaLXirJD3q8HohL4GFD7UyW` |
| TEE validator | `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo` |
| SOL/USD feed | `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu` |
| VRF ER queue | `5hBR571xnXppuCPveTrctfTU7tJLSN94nq7kv7FRK5Tc` |

## Limits on these proofs

- Episode 007 was recorded on an earlier program build before debug instructions were removed; the settlement math and account schema did not change. Episodes 011 and production runs 013/015/016 used the source-4 admin receipt path before Magic Actions shipped. The current live binary (slot `535770992`, SHA-256 `b77cef8b…`) was verified with episode 021: ER payout + public flip + `commit_and_undelegate` + post-undelegate Magic Action receipt (`source = 1`) and bonus, with all three accounts back under program ownership on base. Details: `LIMITS.md`, `docs/evidence/final-deploy.json`, `docs/evidence/magic-action-episode-21.json`.
- Since the Magic Actions upgrade, the base receipt is written by the post-undelegate `record_episode` Magic Action (`settlement_source = 1`) inside the same base transaction as the three undelegations; `admin_finalize_episode` (`settlement_source = 4`) is retained as fallback for older episodes and recoveries. The ER payout and permission flips happen in the preceding ER `finalize` signature and are confirmed via TEE RPC.
- ER signatures are rollup-level signatures. They confirm via MagicBlock TEE RPC (`getSignatureStatuses`), not via Solana base Explorer.
- Test USDC and devnet SOL have no cash value. No claim here implies real-money prizes.
