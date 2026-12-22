---
doc: integrations
status: filled
last_updated: 2026-12-21 18:40 UTC
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# INTEGRATIONS — MagicBlock stack (verified 2026-12-21 UTC)

Full reference: `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/04-TECH-STACK.md` and `05-PATTERNS-GOTCHAS.md`. Raw docs: research bundle `raw/docs-source/`. Installed skill: `.agents/skills/magicblock/SKILL.md` v0.5.4.

## Live endpoints (probed via getVersion)
| Service | Devnet | Notes |
|---|---|---|
| Base RPC | `https://rpc.magicblock.app/devnet` (fallback `https://api.devnet.solana.com`) | solana-core 4.5.0 |
| Magic Router | `https://devnet-router.magicblock.app/` | `getDelegationStatus`, `getRoutes`; lacks getSlot/getVersion/getProgramAccounts/simulateTransaction etc. |
| Public ER Asia | `https://devnet-as.magicblock.app` · validator `MAS1Dt9qreoRMQ14YQuhg8UTZMMzDdKhmkZMECCzk57` | core **2.1.3** |
| Public ER EU | `https://devnet-eu.magicblock.app` · `MEUGGrYPxKk17hCr7wpT6s8dtNokZj5U2L57vjYMS8e` | core **2.2.0** |
| Public ER US | `https://devnet-us.magicblock.app` · `MUS3hc9TCw4cGC12vHNoYcCGzJG1txjgQLZWVoeNHNd` | core **2.1.3** |
| Private ER / TEE | `https://devnet-tee.magicblock.app` · `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo` | core 2.1.3; auth token per key required; test outside reads with fresh key |
| Mainnet | `https://rpc.magicblock.app/mainnet` · `https://router.magicblock.app/` · `as/eu/mainnet-tee.magicblock.app` | not used by default; needs explicit owner approval |

All public ERs run validator 2.x (docs quickstart's "1.1.1 / only devnet-us is 2.0" is stale). Status API at `https://status.magicblock.app/api/services` reported all ER/router/oracle/VRF services live at check.

## Version pins for this build [DECISION unless changed]
- Anchor **1.0.2** (AVM installed; current default AVM is 0.32.1 — run `avm use 1.0.2`).
- Rust `ephemeral-rollups-sdk = "=0.18.2"` (compatible with Anchor 1.0.2 and validator 1.x/2.x; includes VRF CU fix `0.18.2+` + Hydra caller verification `0.18.1+`). For Pinocchio use `0.18.3`.
- TS `@magicblock-labs/ephemeral-rollups-sdk@0.18.3` (`legacy`), `@coral-xyz/anchor@0.32.1`, `@solana/web3.js@^1.99.0`.
- Alternative proven field path: Anchor 1.2.2 + SDK 0.20.2/0.20.1 on validator 2.x (Bagdraft, V11) — use only if starting from a current 0.20 example.
- `session-keys = "=3.1.1"` + `@magicblock-labs/gum-sdk ^3.0.10` for SessionTokenV2 (never mix with V1).
- Hydra: `ephemeral-rollups-sdk` feature `crank` + `hydra-api = "0.2"` (ER crank program `eHyd5BU8QffvHi4GnXwxrK4WpS7pM2x9UGKHBWii7mf`).

## Program IDs
- Delegation: `DELeGGvXpWV2fqJUhqcF5ZSYMS4JTLjteaAMARRSaeSh`
- Permission (current PER): `ACLseoPoyC3cBqoUtkbjZ4aDrkurZW86v19pXz2XQnp1` (old `BTWAq…` on audit page is stale)
- VRF: `Vrf1RNUjXmQGjmQrQLvJHs9SNkvDJEsRVFPkfSQUwGz`; ER queue `5hBR571xnXppuCPveTrctfTU7tJLSN94nq7kv7FRK5Tc`; base queue `Cuj97ggrhhidhbu39TijNVqE74xvKJ69gDervRUXAxGh`
- Pricing Oracle: `PriCems5tHihc6UDXDjzjeawomAwBduWMGAi8ZUjppd`; SOL/USD feed `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu` (ER only; exponent -8 from feed list)
- eSPL: `SPLxh1LVZzEkX99H6rqYizhytLWPZVV296zyYDPagv2`
- Session Keys: `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5`
- Hydra ER: `eHyd5BU8QffvHi4GnXwxrK4WpS7pM2x9UGKHBWii7mf`

## Critical gotchas
- Delegate accounts on base → execute/commit on ER returned by router FQDN (or pinned validator's endpoint); never init/delegate on ER.
- `#[ephemeral]` before `#[program]`; commit/undelegate via `MagicIntentBundleBuilder`; do not copy deprecated commit helpers.
- Terminal commit+undelegate only for weekend scope; no fee payer = max 10 plain commits, commit 11 fails `0xA0000000`; accounts must be ≤10,240 bytes to commit.
- PER current flow: pre-fund protected PDA → delegate data PDA to TEE → `CreateEphemeralPermissionCpi` on ER (data PDA signs/pays), `Update` to flip public at reveal; no base-layer permission account; `is_private` flag decides visibility, member list alone does nothing.
- VRF scoped: `#[vrf]` request + `#[vrf_callback]` callback, no own `vrf_program_identity` field, no legacy global identity; nonce correlation + pending state + timeout; request ≠ outcome; SDK 0.18.2+ / 0.20.1+.
- Oracle: ER copy only; pin feed key + owner; `PriceUpdateV2::try_deserialize_unchecked` (do NOT use `Account<PriceUpdateV2>`); exponent from feed list; `conf` is 0; freshness using publish_time; positive/sane price; checked math; fail closed.
- Hydra scheduled handler must call `require_hydra_crank` with expected crank + fixed position; no crank PDA in scheduled accounts.
- Magic Actions handler must authenticate `escrow` signer; commit landing doesn't prove action ran.
- Base-layer SOL vault pattern (RPS example) is simplest robust custody for devnet buy-ins; never delegate the vault. `claim_pot` only after commit+undelegate lands; verify base tx `.value.err` is null.

## Do not trust blindly
- Official example `Cargo.toml`s still pin SDK `0.16.2` (old VRF names/identity). Use skill patterns/pins.
- Docs security page has old Permission Program ID.
- Docs quickstart says public ERs run 1.1.1 / only devnet-us is 2.0 (stale).
- Docs session-keys install page shows V1 React hooks; use SessionTokenV2 for new builds.
- Oracle page layout/offsets are version-sensitive; check `real-time-pricing-oracle` pyth_lazer_list + deployed program before parsing manually.
- `oracle-priced-purchase` example is broken against live feeds per skill; don't copy.
