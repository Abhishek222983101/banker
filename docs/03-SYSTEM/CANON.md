---
doc: canon
status: filled
last_updated: 2026-12-21 21:35 UTC
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# CANON — BANKER (names, IDs, addresses)

> One place for canonical names/IDs. **Copy from here; never retype from memory.** If docs disagree, `CANON.md` wins for names/IDs, then `DATA-MODEL.md`/`SYSTEM-ARCHITECTURE.md`, then other docs, unless a later `DECISIONS.md` entry changes it. Unfilled values are `[PENDING P0]` and must be recorded when observed; never invent.

## 1. Product identity (Q-004 pending)

| Field | Canonical now | Alternatives / note |
|---|---|---|
| Working name | **BANKER** | CASE NINE / THE OFFER / BANKER'S CALL / OPEN CASE; owner may choose |
| One-liner | "Six cases. The Banker is the market." | Tagline: "Deal or No Deal for real onchain prizes. The cases are sealed in a TEE. The audience plays along." (internal only; avoid trademark in public copy) |
| Product category | Live onchain game show / Entertainment Finance | Public categories at submit: Games, Consumer/DeFi-Payments, Privacy (≤3) |
| Accent proposal | emerald `#0A5C45`; stage baize `#0B2B24` / cream `#F4EFE3` / brass `#D8B56A` | Owner approval Q-004 |
| Repo | `[PENDING Q-002]` | Working name `banker` |
| Live URL | `[PENDING Q-003/P0]` | Vercel/live URL |
| X / Telegram handles | `[PENDING Q-002/Q-004]` | Never invent |
| Program ID (devnet) | `[PENDING P0]` | Program address, not ordinary transfer |
| ProgramData / hash / deploy slot | `[PENDING P0]` | Record after deploy |
| Upgrade authority | `[PENDING P0]` | Deploy wallet / owner key; document |

## 2. Verified external addresses (from 2026-12-21 probes; re-check P0)

| Thing | Value | Notes |
|---|---|---|
| Solana network | devnet only | mainnet out of scope |
| Base RPC | `https://rpc.magicblock.app/devnet` (fallback `https://api.devnet.solana.com`) | solana-core 4.5.0 observed |
| Magic Router | `https://devnet-router.magicblock.app/` | lacks some RPC methods; discovery only |
| TEE ER RPC | `https://devnet-tee.magicblock.app` | auth token per key; use `?token=` path only client-side; never put static token env |
| TEE validator identity | `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo` | validator 2.1.3 |
| Delegation program | `DELeGGvXpWV2fqJUhqcF5ZSYMS4JTLjteaAMARRSaeSh` | |
| Magic program | `Magic11111111111111111111111111111111111111` | |
| Magic context | `MagicContext1111111111111111111111111111111` | |
| Permission program (current PER) | `ACLseoPoyC3cBqoUtkbjZ4aDrkurZW86v19pXz2XQnp1` | old `BTWAq…` stale; do not use |
| VRF program | `Vrf1RNUjXmQGjmQrQLvJHs9SNkvDJEsRVFPkfSQUwGz` | |
| VRF ER queue | `5hBR571xnXppuCPveTrctfTU7tJLSN94nq7kv7FRK5Tc` | MVP ER queue allowlisted |
| VRF base queue | `Cuj97ggrhhidhbu39TijNVqE74xvKJ69gDervRUXAxGh` | not MVP |
| Pricing Oracle program | `PriCems5tHihc6UDXDjzjeawomAwBduWMGAi8ZUjppd` | |
| SOL/USD feed (ER copy) | `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu` | Lazer id `"6"`, **exponent -8** from canonical list; not account field |
| Other asset feeds (BTC/ETH/JUP) | `[PENDING P0 from pyth_lazer_list.json]` | fallback SOL-only catalog if not verified |
| eSPL program | `SPLxh1LVZzEkX99H6rqYizhytLWPZVV296zyYDPagv2` | |
| Session Keys program | `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` | SessionTokenV2 only |
| Hydra ER program | `eHyd5BU8QffvHi4GnXwxrK4WpS7pM2x9UGKHBWii7mf` | one-shot crank path |
| Test-USDC mint (devnet) | `[PENDING P0/Q-007]` | 6 decimals; throwaway devnet mint if needed |
| House / HouseVault / BonusVault PDAs | `[PENDING P0 seed/deploy]` | seeds §4 |
| Banker program PDA seeds | see §4 | PDA functions in `packages/chain` |
| 21st library ids | see `COMPONENTS-21ST.md` | keys never in docs |

## 3. App/client canonical names

| Concept | Canonical term | Aliases to avoid |
|---|---|---|
| Game product | BANKER | Banker Game, Deal show |
| Hidden prize storage | `CaseBook` | cases box; avoid `Case[]` array accounts in MVP |
| Audience predictions | `PredictionBox` | prediction pool, bets |
| Audience reactions | `AudienceRoom` | chat room (no free text v1) |
| Offer | Banker offer (`offer_amount` micro-USDC) | bid, price |
| Choice | `TAKE` / `OPEN` (case index) | accept/reject, buy/sell |
| Free qualification | `qualify` | buy-in (not used) |
| Audience points | Champion Points | chips, tokens, winnings |
| Prize currency | devnet **test USDC** (`test USDC`, 6 decimals) | real USDC, cash, dollars |
| Champion bonus | **devnet SOL bonus** (lamports, e.g. 0.05 SOL) | prize pool |
| Roles | contestant, audience seat, sponsor/operator (House), host/client, judge/verifier | player, user, admin (ambiguous) |
| Truth labels | `live`, `replay`, `demo`, `stale`, `cut`, `BOT`, `DEVNET` | mock=live |
| House vault | `HouseVault` (authority House PDA) | prize pool account |
| Base receipt | `EpisodeReceipt` | proof NFT (not NFT) |
| Session | SessionTokenV2 | Session V1 |

## 4. Account/PDA seeds (canonical)

| Account | Seeds | Owner | Notes |
|---|---|---|---|
| ShowConfig | `["config"]` | BANKER program | bump |
| House | `["house"]` | BANKER program | bump |
| BonusVault | `["bonus"]` | BANKER program | bump; lamports |
| Episode | `["episode", episode_id_le_u64]` | BANKER program | bump |
| CaseBook | `["casebook", episode_id_le_u64]` | BANKER program | bump; private no-members until terminal |
| PredictionBox | `["predictions", episode_id_le_u64]` | BANKER program | bump; private no-members until terminal |
| EpisodeReceipt | `["receipt", episode_id_le_u64]` | BANKER program | bump |
| AudienceRoom | `["room", episode_id_le_u64]` | BANKER program (ephemeral) | bump; ER-only; exact macro seeds `[VERIFY]` |
| HouseVault | Token/eSPL account authority=House PDA | token program | exact seed/eATA `[VERIFY]` |
| Hydra Crank | `[episode_id_le, offer_count]` Hydra API | Hydra program | exact `[VERIFY]` |
| SessionTokenV2 | external Keys program | Session Keys | external |

`episode_id_le_u64` = little-endian bytes of u64 `episode_id`. Bumps stored on each account; PDAs derived with `find_program_address`.

## 5. Canonical constants / routes / env names

**Game constants (proposed; frozen P0.3):** `NUM_CASES=6`; `MAX_ROUNDS=5`; `MAX_SEATS=16`; `FACTOR_BPS=[6000,7200,8200,9000,9600]`; `BANKER_BONUS_LAMPORTS=50_000_000` (0.05 SOL) `[ASSUMED Q-005]`; caps sum example 100 test USDC; `VRF_TIMEOUT`/`ORACLE_MAX_AGE`/`GRACE`/jitter values recorded in `config/banker.devnet.json` + README after P0.3. **No magic numbers in code or copy.**

**Routes:** `/` · `/play` · `/episode/[id]` · `/episode/[id]/watch` · `/episode/[id]/proof` · `/proofs` · `/leaderboard` · `/rules`. **API routes:** `/api/health`, `/api/faucet`, `/api/episodes`, `/api/episodes/[id]`, `/api/episodes/[id]/proof`, `/api/leaderboard`, `/api/proofs`, `/api/payments/*` (P1); no `/api/admin/*`. **Env names** in TRD §11 / `.env.example` (never values): `SOLANA_NETWORK`, `SOLANA_RPC_ENDPOINT`, `MAGIC_ROUTER_ENDPOINT`, `TEE_ENDPOINT`, `TEE_WS_ENDPOINT`, `TEE_VALIDATOR`, `PROGRAM_ID`, `BANKER_PROGRAM_ID`, `DELEGATION_PROGRAM_ID`, `PERMISSION_PROGRAM_ID`, `VRF_PROGRAM_ID`, `VRF_ER_QUEUE`, `PRICING_ORACLE_PROGRAM_ID`, `SOL_USD_FEED`, `BANKER_USDC_MINT`, `BANKER_USDC_DECIMALS`, `HOUSE_KEYPAIR`/`_PATH`, `FAUCET_KEYPAIR`/`_PATH`, `BANKER_HOUSE_PUBKEY`, `BANKER_BONUS_VAULT`, `APP_URL`, `UPSTASH_REDIS_REST_URL`/`TOKEN` (optional), `FAUCET_DAILY_BUDGET_LAMPORTS`, `PAYMENTS_API_*` (P0), `CRANK_FALLBACK_JITTER_MS`, `VRF_TIMEOUT_SECONDS`, `ORACLE_MAX_AGE_SECONDS`, `GRACE_SECONDS`. Duplicate `PROGRAM_ID`/`BANKER_PROGRAM_ID`: settle one at P0; use `NEXT_PUBLIC_BANKER_PROGRAM_ID` only for public program ID if needed (never secrets).

## 6. Canonical doc map

| Need | File |
|---|---|
| Start/status/next | `docs/00-START-HERE.md`, `docs/state.json`, `docs/04-DELIVERY/CURRENT-STATE.md` |
| Concept verdict | `docs/01-BUSINESS/IDEA-STRESS-TEST.md` |
| Six docs | `02-PRODUCT/PRD.md`, `03-SYSTEM/TRD.md`, `02-PRODUCT/APP-FLOW.md` + `WORKFLOWS.md`, `03-SYSTEM/UI-UX-BRIEF.md` + `DESIGN-SYSTEM.md` + `LANDING-SPEC.md`, `03-SYSTEM/DATA-MODEL.md`, `04-DELIVERY/BUILD-PLAN.md` |
| System/proof/risk | `03-SYSTEM/SYSTEM-ARCHITECTURE.md`, `INTEGRATIONS.md`, `THREAT-MODEL.md`, `COMPONENTS-21ST.md`, `SETUP-AND-TOOLKIT.md` |
| Delivery | `BUILD-PLAN.md`, `SUBMISSION-KIT.md`, `DECISIONS.md`, `OPEN-QUESTIONS.md`, `CURRENT-STATE.md`, `CHANGELOG.md` |
| Research bundle | `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/` (`10`–`13` key) |
| References | `docs/reference/` (toolkit, 21st prompt, six docs, design refs) |

## 7. Unfilled checklist (fill in P0; do not guess)

- [ ] Q-001 answer + T0 timestamp
- [ ] Final name (Q-004), repo/org, X/Telegram, team handles
- [ ] Devnet program ID, deploy slot, ProgramData address/hash, upgrade authority
- [ ] Test-USDC mint, decimals verified onchain, faucet key path (not value), HouseVault address
- [ ] House, Config, BonusVault, seed manifest; test-USDC vault funded amount
- [ ] Other asset feeds + exponents if multi-asset; else SOL-only note
- [ ] Config constants/timeouts/jitter recorded; README/rules match
- [ ] Live URL, video URL, final submission confirmation
