---
doc: trd
status: filled
last_updated: 2026-12-21 21:05 UTC
truth: stack facts from research bundle 04/05 + live probes 2026-12-21; unverified API names marked [VERIFY]
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# TRD — BANKER

> **Six Documents #2.** Technical requirements and explicit choices. Product rules are in `PRD.md`; onchain schemas in `DATA-MODEL.md`; diagrams/sequence in `SYSTEM-ARCHITECTURE.md`; threat analysis in `THREAT-MODEL.md`; sequence in `BUILD-PLAN.md`.

## 1. Platforms and shape

| Layer | Choice | Notes |
|---|---|---|
| Product surface | Responsive web app (mobile-first 390 px, desktop 1440 px) | Landing, lobby, live show, audience view, result, proof, leaderboard, rules |
| Program chain | Solana **devnet** only | Anchor program; no mainnet until explicit owner confirmation + funds + review |
| Execution layer | MagicBlock **Private ER / TEE** (`devnet-tee.magicblock.app`) for ALL live episode state: Episode + CaseBook + PredictionBox + HouseVault; ER-only AudienceRoom (P1) | One validator group; direct TEE RPC with per-key auth token |
| Base layer | Solana devnet via `rpc.magicblock.app/devnet` / fallback `api.devnet.solana.com`; Magic Router for discovery | Durable Receipt, BonusVault, House liability, base token accounts |
| Hosting | Next.js on **Vercel via GitHub import** (primary; web UI, no Vercel CLI required) or Node host fallback | Q-003 owner confirmation; server routes need Node runtime, not static export |
| Repo | Public GitHub repo; single pnpm workspace | Owner must confirm org/login Q-002 |
| Domain | Vercel-provided HTTPS URL (or owner domain) | Must open in incognito at deadline |

## 2. Frontend and hosting

### 2.1 Stack
- **Next.js 16.5** App Router + **React 19.3.1** + TypeScript 5 (`strict`), **Tailwind CSS v4.3** via `@tailwindcss/turbopack`, `tw-animate-css`, `clsx`/`tailwind-merge`.
- **Base UI** (`@base-ui/react ^1.9.0`) or small shadcn-style primitives adapted in-repo; **lucide-react** only icon set (18 px, stroke 1.5); **sonner** toasts; **motion** 15.x used only for meaningful state transitions; **swr** for polling; **zod** 4 validation.
- **Fonts:** Allo variable (self-hosted woff2, SIL OFL), Instrument Serif 400 (display only), IBM Plex Mono 400/500/600 (tabular data). Copy `AlloVariable.woff2` + `Allo-OFL.txt` from reference repo or fetch from official source; no Inter/default/system display.
- **Design shell:** Bunker-family neutral light shell (hairlines, corner brackets, masked dotted grids, `DataTag`, `ProofChip`, `Frame`, halftone footer) re-tokenised to BANKER emerald. See `DESIGN-SYSTEM.md`.
- **State:** no Redux; server state via SWR/RPC reads, local UI state via React; burner key in localStorage (client-only); phase derived from chain account data.
- **Wallet:** embedded **browser burner** (generated client-side, `@solana/web3.js Keypair`), optional Phantom (`@solana/wallet-adapter` or direct provider) for users who have one. No Privy dependency for MVP. SessionTokenV2 via `@magicblock-labs/gum-sdk ^3.0.10` (P1).
- **No heavy 3D engine.** Stage is CSS/SVG/Canvas + motion; target bundle shared JS ≤250 KB gzip on `/` ([ASSUMED] budget).

### 2.2 Hosting constraints
- Vercel serverless Node runtime for `/api/faucet`, `/api/episodes`, `/api/proofs`, `/api/leaderboard`; env vars server-side only.
- Don't rely on in-memory rate limits in serverless; if Upstash/Redis env present use it; otherwise stateless signed token + faucet per-instance cap is weak — **P0 must pick a persistent free KV or use strict per-wallet daily cap + daily server budget** (`[ASSUMED]` Upstash/Vercel KV if easiest via integration; no new paid service).
- No Vercel CLI installed at last check; deploy through GitHub import or install CLI only if owner approves. `.gitignore` must not re-ignore `.env.example` if `vercel link` runs (toolkit gotcha).
- Avoid mainnet env drift: server refuses `SOLANA_NETWORK !== "devnet"` in hackathon mode.

## 3. Backend, data, and source of truth

- **No product database.** Onchain base accounts + TEE state are the source of truth for liabilities, cases, predictions, offers, payouts, receipts.
- Offchain only for convenience:
  - `proofs.json` → `/proofs` static evidence registry (repo-committed, generated/updated by scripts); every status verified at build/run.
  - Faucet rate-limit + daily budget store (KV, TTL 24h; key = wallet pubkey + salted IP hash; no full IP stored in logs). If KV absent, at least per-wallet onchain/airdrop cap; document best-effort limit.
  - Optional SWR/server cache for read models with short TTL (5–15s), never used to decide outcomes.
  - No analytics/PII; basic Vercel request logs only; no LLM or paid API in outcome path.
- **Server roles:** operator setup only — `/api/episodes` may use House/server key to run `init_house` (once), fund vault, `open_episode` with the fixed catalog for a burner pubkey. Server cannot read hidden CaseBook, compute or alter Banker offer, change contestant decisions, or settle payouts at will. All recovery/settlement is permissionless and client/anyone callable. This preserves "no backend owns outcomes" while reducing no-wallet setup friction.
- **Client roles:** build/sign ER actions with burner/wallet/session; read TEE directly with per-key auth token; submit audience predictions; call permissionless nudge/finalize/settle.

## 4. Authentication, roles and keys

| Identity | Creation / custody | Scope | Storage | Notes |
|---|---|---|---|---|
| **Burner seat key** | Client generates ed25519 keypair on first play/audience use; optional export/import | User wallet identity for qualification/contestant/audience; signs base/ER tx and TEE auth challenge | Private key client localStorage (or session-only if blocked); pubkey in cookie/URL? no—read from localStorage | Never sent to server/API/logs; clear/reset control; testnet only; warn low value |
| **Optional Phantom** | User wallet provider (devnet) | Same identity; can replace/resume burner? map via explicit "Use this wallet" | Provider-managed | Not required; no private key touch |
| **SessionTokenV2** (P1) | Wallet signs once to create ephemeral session keypair scoped to BANKER program + authority + expiry ≤1 week; `session-keys 3.1.1`, gum-sdk | Contestant actions TAKE/OPEN/start+ nudge? Audience predict/react? Only instructions marked `#[session_auth_or]`; never withdraw/admin/abort | Session secret in memory/sessionStorage | Validate authority/target/expiry/revocation; hot key; wallet-only privileges |
| **House / admin key** | Server env var/secret store or `.keys/` ignored on operator machine; corresponds to `ShowConfig.authority` / sponsor | `init_house`, `open_episode` (fixed catalog), `fund_bonus_vault`, pause new episodes, withdraw free (unlocked) vault balance only | Never in client bundle/git/logs; rotation documented | Cannot read CaseBook; cannot change offer/factor/cap on live episode; cannot withdraw locked liability |
| **Faucet key** | Server env `FAUCET_KEYPAIR` (secret) | Drip devnet SOL + test USDC to burner pubkey; rate-limited | Server-only | Small funded float; cap/budget; never client |
| **VRF callback signer** | Scoped PDA `["identity", bank_program]` under VRF program, injected via `#[vrf_callback]` | Only `deal_callback` for our program, matching nonce | Onchain | Do not declare deprecated global identity; program checks pending nonce |
| **Hydra cranker** | Public MagicBlock cranker + Hydra Trigger | Only scheduled `tick` via `require_hydra_crank` | Onchain | Client fallback after deadline; no crank PDA in scheduled accounts |
| **Magic Action escrow signer** | Injected escrow signer pinned to `ephemeral_balance_pda_from_payer(escrow_auth, 255)`; escrow_auth bound to program PDA | Only `record_episode` action; verifies escrow | Onchain | Negative test: direct wallet call rejected; `source_program == ID` alone insufficient |
| **Oracle/VRF programs** | Pinned program IDs/owners; feed accounts pinned | Read-only inputs/callback | Onchain | See IDs below |

**Auth rule:** wallet pubkey = user identity; no email/password/cookie auth for play; operator endpoints are scripts or require server-side secret header and are not exposed as browser admin UI. Session/replay/burner restoration is convenience, not security against another person at the same browser; message on BurnerCard.

## 5. External services, limits, credentials

### 5.1 MagicBlock network (verified 2026-12-21; re-probe in P0)
| Surface | Endpoint / ID | Purpose | Limits / traps |
|---|---|---|---|
| Base RPC | `https://rpc.magicblock.app/devnet` (fallback `https://api.devnet.solana.com`) | Base txs, reads, receipts, faucet funding | solana-core 4.5.0 observed; don't use for ER-only methods |
| Magic Router | `https://devnet-router.magicblock.app/` | `getDelegationStatus`, `getRoutes`, `getBlockhashForAccounts`, routed reads | Lacks getSlot/getVersion/getProgramAccounts/simulateTransaction etc. |
| TEE ER | `https://devnet-tee.magicblock.app` + auth token | Delegated episode state, PER, all live instructions | Auth token is **per key**, obtained via challenge; never static env token; router path not used for TEE private ops |
| Public ER fallback | `https://devnet-as.magicblock.app` / `devnet-eu` / `devnet-us` | Stretch/test alternate; not mixed with TEE group | No-token public ER not used for hidden state |
| Delegation program | `DELeGGvXpWV2fqJUhqcF5ZSYMS4JTLjteaAMARRSaeSh` | Delegate/undelegate | Base tx size limit 1,232 bytes → delegate in batches |
| Permission program (current PER) | `ACLseoPoyC3cBqoUtkbjZ4aDrkurZW86v19pXz2XQnp1` | Create/update/close EphemeralPermission on ER | Old `BTWAq…` stale; data PDA pays pre-funded permission rent |
| VRF program | `Vrf1RNUjXmQGjmQrQLvJHs9SNkvDJEsRVFPkfSQUwGz` | Deal assignment (+ optional twist/audience draw) | ER queue only for MVP: `5hBR571xnXppuCPveTrctfTU7tJLSN94nq7kv7FRK5Tc`; scoped callbacks, nonce, request ≠ outcome |
| Pricing Oracle program | `PriCems5tHihc6UDXDjzjeawomAwBduWMGAi8ZUjppd` | Pyth Lazer ER feeds | ER copy only; pin feed key/owner; exponent from canonical list (SOL/USD -8 observed), not account field; conf=0; freshness via publish_time; fail closed |
| SOL/USD feed | `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu` (Lazer id `"6"`, exp -8) | Ticker, SOL-denominated case valuation, offer math | Feed IDs for other assets must be fetched from live `pyth_lazer_list.json` in P0 [VERIFY]; do not hardcode unknown IDs |
| eSPL | `SPLxh1LVZzEkX99H6rqYizhytLWPZVV296zyYDPagv2` | HouseVault/contestant token balances on ER, payout | Canonical ATA/eATA semantics; verify current SDK flow in P0; don't mix direct API/eATA models |
| Payments API | Hosted REST (cluster devnet / devnet-private; verify exact base URL + fields in P0) | Gasless test-USDC deposit/withdraw for zero-SOL users | Mutable hosted service; auth challenge/login; amount public on base for private transfers; async states; confirm eligibility before promising; fallback faucet/burner |
| Session Keys | `KeyspM2ssCJbqUhQ4k7sveSiY4WjnYsrXkC8oDbwde5` | SessionTokenV2 | Rust `session-keys = "=3.1.1"`, JS gum-sdk; never mix V1/V2 |
| Hydra ER | `eHyd5BU8QffvHi4GnXwxrK4WpS7pM2x9UGKHBWii7mf` | One-shot per-deadline crank | SDK feature `crank` + `hydra-api = "0.2"`; ER path; no crank PDA in scheduled accounts; verify deployed account limit before >32 metas |
| Magic Actions | via Magic program/context (`Magic111…`, `MagicContext111…`) | Base receipt + SOL bonus after commit | Auth escrow signer; not atomic on failure; fallback settle; observe independently |
| Ephemeral Accounts | macro in SDK | AudienceRoom (P1) | ER-only; no durable balances/results; sponsor pays rent; close/refund; don't commit |
| SOL faucet | Server key + devnet RPC airdrop or funded float | Top up burner devnet SOL for base/ER fee payer/deposits | Airdrop rate-limited per IP; prefer pre-funded server float transfer + strict caps; no mainnet |
| Test USDC | Devnet test mint chosen in P0 (Q-007; agent may mint a throwaway SPL mint with 6 decimals if no canonical faucet exists) | Prize bankroll/payout/withdraw | Must be devnet-only, no real value; record mint address in `CANON.md`/README; faucet dispenses it |

### 5.2 Other services
- **Vercel** hosting + serverless env; **GitHub** repo/public; **GitHub Actions** optional CI; **Upstash/Vercel KV** optional rate-limit; **Exa/21st** used only during research/build, not runtime.
- **No paid LLM/voice/TTS or paid API in product runtime.** Banker lines are deterministic copy; optional speech uses browser SpeechSynthesis only if time (never required for play).
- **Fonts:** local/OFL; no Google Fonts runtime blocking beyond Next optimized self-host (Instrument Serif can be fetched via next/font/google at build, or self-host to be safe).

## 6. Architecture (summary; diagrams in SYSTEM-ARCHITECTURE)

```
Browser (Next 16 / React 19 / burner or Phantom / session)
  ├─ Base RPC + Router ── open/setup reads, Receipt, BonusVault, liabilities, withdraw
  ├─ TEE RPC (per-key token) ── Episode, CaseBook, PredictionBox, HouseVault, AudienceRoom, VRF request, Hydra tick
  └─ Next API (server-only keys) ── faucet, episode setup orchestration, read cache, proofs/leaderboard
         ├─ Anchor program `banker` (devnet)
         │     ├─ base instructions: init_house, open_episode, delegate_episode, settle_receipt, abort_refund, record_episode #[action]
         │     └─ ER/TEE instructions: init_permissions, start_show, deal_callback #[vrf_callback], arm_clock, make_offer, predict, react, contestant_choice, tick, finalize, abort_show
         ├─ MagicBlock programs: Delegation, Permission, VRF, Oracle, eSPL, Session Keys, Hydra, Ephemeral Accounts, Magic Actions, Router
         └─ Pyth Lazer ER feeds + test USDC mint
```

**Core accounts:** `ShowConfig`, `House`, `HouseVault`, `Episode`, `CaseBook`, `PredictionBox`, `EpisodeReceipt`, `BonusVault`, `AudienceRoom` (ER-only), Hydra `Crank` (ER-only). See `DATA-MODEL.md` for fields/sizes/permissions.

**Design choice — one CaseBook, not six case accounts:** six case slots live in one private `CaseBook` PDA (~<1KB), delegated once and permission-flipped once. Opened case values are copied to public `Episode` as they reveal, so the live show is readable by spectators while unopened contents stay hidden. This removes six accounts/permissions/delegations and keeps commit sizes far below 10,240 bytes. ([ASSUMED] final layout validated P0; fallback separate Case PDAs if program account constraints force it.)

**Design choice — one PredictionBox:** 16 seats × 5 rounds × compact entries (~<7KB) private until finalize; program copies each resolved round's per-seat result into public Episode after the contestant decision (no future round leak). If size/commit problems appear, shard into per-round boxes (5 small PDAs) in P0; that is the documented fallback.

## 7. Key technical decisions and tradeoffs

| # | Decision | Why | Alternative / reversal if P0 fails |
|---:|---|---|---|
| T-01 | Anchor **1.0.2** + Rust `ephemeral-rollups-sdk = "=0.18.2"` features `anchor`, `access-control`, `vrf`, `crank`; `hydra-api = "0.2"`; `session-keys = "=3.1.1"` | AVM has 1.0.2 installed; matches official examples; works against live validator 2.x; includes VRF/Hydra auth fixes | Anchor 1.2.2 + SDK 0.20.2 only if starting from a 0.20 example or compile blocker; re-run gates |
| T-02 | TS `@magicblock-labs/ephemeral-rollups-sdk@0.18.3` (legacy), `@solana/web3.js@^1.99.0`, `@coral-xyz/anchor@0.32.1`, `@magicblock-labs/gum-sdk ^3.0.10` | Matches Rust 0.18 line; web3.js 1.x stable with Anchor JS; V2 sessions client | Verify exact API surface from installed `.d.ts` in P0; no method names assumed from docs |
| T-03 | All live episode accounts on **one TEE validator** (`devnet-tee`), direct authenticated RPC; no mixed validator group | Privacy requires TEE; multi-account tx writable accounts must share validator | If TEE unavailable/latency fails hard gates → cut PER/private claims and pivot; public ER alone kills the concept |
| T-04 | **Single CaseBook + public reveals in Episode** | Fewer accounts/permissions, strong privacy, commit-safe; public state still lets spectators follow | Separate Case PDAs fallback |
| T-05 | **Server setup is operator-only**, all outcomes/offers/recovery permissionless onchain | Zero-SOL onboarding + faster setup without giving server power over cases/offers | Client-built setup txs if server key risk/complexity undesirable; burner signs base setup with faucet |
| T-06 | **Burner + server faucet** for no-wallet P0; **Payments API** P1 for gasless test-USDC on/off-ramp | Reliable no-wallet path; Payments API eligibility uncertain [Q-007]; Bankroll pattern proves faucet fallback works | If Payments API fails spike → keep faucet/eSPL withdraw; label gasless cut |
| T-07 | **eSPL canonical token accounts + SPL CPI** for HouseVault→contestant payout on ER; liability/accounting in base House/Receipt | Instant payout on show; durable base liability/receipt; avoids custody of user SOL | If eSPL wiring fights: fallback to base-layer test-USDC vault payout after commit (keeps eSPL only for on-ramp/deposits? label honestly) or SOL lamport vault — still must preserve conservation |
| T-08 | **Hydra one-shot crank per deadline + client_tick fallback with jitter** | Verifiable show clock without server; no stuck state | If Hydra API fails: keep permissionless tick only, label Hydra cut; do not fake ticks |
| T-09 | **Magic Action after terminal commit + idempotent base settle_receipt fallback** | Atomic-feeling base receipt/bonus while surviving stripped action | If action auth fails: base `settle_receipt` direct, label action cut; never claim action effect |
| T-10 | **One VRF request for case assignment**; optional twist/audience draw are stretch | Core fairness requires only assignment; simplifies nonce/timeout | Add twist/audience draw only after P3 proof green |
| T-11 | **No product DB**; read TEE/base direct; proofs JSON in repo | Fewer moving parts; verification is source of truth; avoids sync bugs | Minimal KV for faucet limits only if available; never mirror outcomes as authority |
| T-12 | **Offer math caps:** case cap_i + locked liability | Guarantees sponsor solvency with live prices even if assets spike | Tune factor & caps via 10k simulation; if multi-asset feed IDs hard, start SOL/USD-only catalog (still Oracle load-bearing) |
| T-13 | **No paid trap:** free entry/sponsor prizes/test USDC | Regulatory safety + theme/ownership honesty | Legal review before any real-value future |
| T-14 | **21st components adapted/re-tokened, not stock** | Owner rule + no AI-slop; design system first | Use free shadcn/Base UI/custom where component is heavy/missing helpers; log in COMPONENTS-21ST |

## 8. API / server route contracts

All responses `application/json`; errors shape `{ error: { code, message, retryable } }`; no secrets in responses. API handlers validate with zod; rate-limit faucet/setup.

| Route | Method | Auth | Purpose | Inputs → Outputs | Failure / limits |
|---|---|---|---|---|---|
| `/api/health` | GET | public | service/env/chain health (devnet, program id, RPC reachable, faucet budget low?) | → `{ ok, network, programId, services: {...}, time }` | 503 with reason; no secrets |
| `/api/faucet` | POST | rate-limited by wallet+IP; server faucet key | Drip devnet SOL (plus test USDC if needed) to burner pubkey; returns sig(s) with observed status | `{ pubkey }` → `{ ok, solSig?, usdcSig?, amounts, nextEligibleAt }` | 429 limit; 400 bad pubkey; 503 empty/budget; never returns key |
| `/api/episodes` | POST (operator setup) | server-side House key + rate limit; public origin check | Open a new episode for a contestant pubkey with fixed catalog: creates accounts, funds/locks liability, delegates, initializes permissions (or returns step handles). Idempotency key from burner+nonce. | `{ contestant, luckyCase, catalogId?, idempotencyKey }` → `{ episodeId, signatures[], steps[], currentPhase }` | 409 no house capacity; 402/503 vault short; on partial failure returns safe resume info; server never sets case contents |
| `/api/episodes` | GET | public | Read-model list (current/live/recent summaries) for landing/leaderboard | query `status` → summaries with tags/ages | cached 5s; stale header |
| `/api/episodes/[id]` | GET | public | Read-model of public Episode-state + receipt if available (not private data) | → episode summary, phase, reveal data, proof links, receipt | 404; 502 stale |
| `/api/episodes/[id]/proof` | GET | public | Proof detail for one episode from chain + proofs.json | → tx table, receipts, verifier results | labels pending/unverified |
| `/api/leaderboard` | GET | public | Champion Points seat table + bot labels | → rows, episode count, asOf | empty state; no fake rows |
| `/api/proofs` | GET | public | Verified proof wall registry + checked links + cut labels | → summary, rows | no secrets; optional HEAD checks server side |
| `/api/payments/*` | POST/GET | per-user session + Payments API (P1) | Proxy gasless deposit/withdraw if eligible; never stores private keys | `{ pubkey, amount }` → pending/queued/settled states + tx | verify exact API contract P0; fallback path labelled |
| `/api/admin/*` | — | **none in web** | Not built; operator CLI/script only | — | 404 |

> Client reads of TEE state happen direct in the browser with the burner's own auth token; `/api/episodes/[id]` only serves already-public cached summaries so a stale server cache can never decide an action. Every write is validated onchain.

## 9. Security and privacy requirements (summary; full model THREAT-MODEL.md)

- PER: CaseBook + PredictionBox initialised `is_private: true, members: []` so not even contestant/host can read; program reads via its own account context; after terminal reveal flip `is_private:false`, then commit; never commit private plaintext before reveal.
- TEE auth token per key: challenge/token in client memory; never log, never put in env/URLs shared beyond the authenticated request; test outsider with fresh key.
- Secrets: `.env.local`/Vercel env/`.keys/` only; `.env.example` names only; reject network other than devnet; never ship House/faucet keys with `NEXT_PUBLIC_`.
- Input validation: Anchor account constraints, has_one/authority, masks, signer checks, checked arithmetic, u64 bounds, PDA seeds; client zod only UX.
- Oracle/VRF/Hydra/Action auth as in INV-01..10 and T-06..10.
- Faucet abuse: per-wallet + salted IP + daily budget; key float minimal; no arbitrary SOL transfers.
- CSP headers: restrict script/connect to self + devnet RPC/ER ends + explorer; frame none; no third-party trackers.
- Dependencies: pin; lint/test; no unvetted packages; 21st code read as untrusted data, re-token, license check before publish.

## 10. Performance and reliability targets

| Area | Target | Measurement |
|---|---|---|
| Landing LCP | ≤2.5s fast 4G / desktop; CLS <0.1 | Lighthouse/Playwright; screenshot check 390/1440 |
| API cached reads | p95 <300ms server; UI renders skeleton <100ms | Vercel logs / SWR devtools |
| ER action feedback | local press feedback ≤150ms; chain state confirmed ≤1.0s p50 / ≤2s p95 on devnet TEE | client timestamps + tx confirm logs; honest measured table on `/proofs` |
| VRF callback | record *, target p50 under few seconds on devnet; timeout e.g. 60s→abort grace | E2E timing logs (`VRF_TIMEOUT`, `GRACE`) |
| Hydra tick | record scheduled vs actual latency; auto-open within [1s–several seconds] observed | E2E logs; never claim exact 15.00s |
| Hydra/Audience | reactions optimistic under 200ms; ER batch counts | P1 only |
| Page/API availability | No hard server dependency for live state/recovery; fallbacks in WORKFLOWS §4.2 | fault injection tests (kill API, stale oracle, no Hydra, no action) |
| Bundle | `/` initial JS ≤250 KB gzip target; dynamic-load stage/heavy components | `next analyze`/build stats |
| Accessibility | axe 0 serious/critical, contrast AA, keyboard/reduced-motion | Playwright/axe script |
| Reliability honesty | last-good state + age on any failed read; no fake success | UI tests |

## 11. Environments and delivery

| Environment | Purpose | RPC / program / web | Data/secrets |
|---|---|---|---|
| **Local** | Unit/MagicSVM tests, static UI, design screenshots | Local/MagicSVM or devnet read-only; `next dev` | `.env.local`; no funded mainnet keys |
| **Devnet preview/staging** | Internal integration, P1/P2 test runs, recorded E2E | Deployed Anchor program on devnet, TEE validator, Vercel preview or local tunnel | Server env in Vercel preview; test burner keys only |
| **Production (hackathon)** | Judge-facing live site/repo; still **devnet** | Same program (record ID/hash/upgrade), Vercel production URL; docs/proof/video links | Vercel prod env; secrets server-side; faucet budget monitored |
| **Mainnet** | Out of scope | none | none |

**Delivery pipeline:** GitHub main public → GitHub Actions optional `pnpm lint && pnpm typecheck && pnpm test` + web build; manual deploy program via `anchor deploy` devnet (owner-approved wallet); Vercel auto-deploy on main; run `scripts/e2e/devnet-episode.ts` after deploy; run `scripts/ops/proof-sync.ts` to write proofs.json; update `CURRENT-STATE`/`BUILD-LOG`/`PROOFS.md`. **Rollback:** Vercel instant rollback for UI; program upgrades only with deployer authority and re-run proof (document hash/ID; `[ASSUMED]` keep upgrade authority on owner key; never silently upgrade after evidence). **Recovery:** aborted/failed episodes via onchain paths; no manual DB restore.

**Env names (names only; see `.env.example`):** `SOLANA_NETWORK=devnet`, `SOLANA_RPC_ENDPOINT`, `MAGIC_ROUTER_ENDPOINT`, `TEE_ENDPOINT`, `TEE_WS_ENDPOINT`, `TEE_VALIDATOR`, `PROGRAM_ID`, `DELEGATION_PROGRAM_ID`, `PERMISSION_PROGRAM_ID`, `VRF_PROGRAM_ID`, `VRF_ER_QUEUE`, `PRICING_ORACLE_PROGRAM_ID`, `SOL_USD_FEED`, `BANKER_USDC_MINT`, `BANKER_USDC_DECIMALS=6`, `HOUSE_KEYPAIR`/`HOUSE_KEYPAIR_PATH` (server-only), `FAUCET_KEYPAIR`/`FAUCET_KEYPAIR_PATH` (server-only), `BANKER_HOUSE_PUBKEY`, `BANKER_BONUS_VAULT`, `BANKER_PROGRAM_ID`, `APP_URL`, `UPSTASH_REDIS_REST_URL`/`TOKEN` (optional), `FAUCET_DAILY_BUDGET_LAMPORTS`, `PAYMENTS_API_*` (see P0), `CRANK_FALLBACK_JITTER_MS=0..3000`, `OFFER_FACTOR_BPS=6000,7200,8200,9000,9600` (config in program, documented only), `VRF_TIMEOUT_SECONDS`, `ORACLE_MAX_AGE_SECONDS`, `GRACE_SECONDS`. Never commit values.

## 12. Testing and verification plan

| Tier | What | Tool / gate |
|---|---|---|
| **Offer/economy simulation** | Python model of case catalog/price paths/strategies; 10k plays; conservation/liability; tune curve; share results in PRD/DECISIONS | `scripts/sim/offer_sim.py`; P0 before program rules freeze |
| **Rust unit/property** | Offer math, masks, payout conservation, caps, permission args, state transitions, negative signer/nonce/timeout cases | `cargo test`; `proptest`/fuzz 10k rounds |
| **MagicSVM integration** | Delegation, commit, VRF callback, permission gating, Hydra fixture, eATA/token CPI if available | tests-magicsvm-rs (SDK examples); quick but not full TEE proof |
| **Devnet spike gate** | 9-point gate (+ Payments API/Router) before full show | `scripts/e2e/spike-*`; evidence signatures in `proofs.json` |
| **Scripted devnet E2E** | Two bot contestants × all strategies + audience bots + abort/timeout; replay from fresh deploy; conservation to last unit | `scripts/e2e/devnet-episode.ts`; artifacts/signatures saved |
| **Browser E2E** | Fresh incognito playwright flow at 390/1440, no extension; audience; error states; axe; screenshots | Playwright + `@axe-core/playwright`; `tools/shoot.mjs` |
| **Independent verifier** | Recompute offer from captured oracle/case inputs; check receipt/payout/action existence; conservation | `scripts/verify/week-1`/`verify-episode.ts` |
| **Privacy test** | Fresh key + own TEE token reads CaseBook/PredictionBox before/after reveal; host/contestant reads fail | `scripts/e2e/privacy-test.ts`; evidence saved and linked `/proofs` |
| **Negative/auth tests** | Wrong signer, wrong nonce, stale oracle, unauthorized action/tick, double pay, over-cap, session wrong program/expired | Rust/devnet tests; results listed on `/proofs` |
| **Docs/proofs check** | `tools/check-docs.mjs`, build, links open in incognito, `LIMITS.md` cut labels align with proofs | P4 gate |

## 13. Unknowns to close in P0 (`[VERIFY]`/`[UNKNOWN]`)

1. Exact installed SDK 0.18.2/0.18.3 method/type names for `create_request_randomness_ix_const`, `add_post_commit_actions`, `#[action]`, Hydra create/cancel, Ephemeral Account create/close, eSPL helpers, SessionTokenV2 checks — read crate/npm `.d.ts`/source, not memory.
2. Asset feed IDs/owners/exponents for BTC/ETH/JUP (or choose SOL/USD-only case catalog if hard); capture live `pyth_lazer_list.json`.
3. Test USDC mint source + faucet + Payments API gasless eligibility/endpoints; exact amounts/limits.
4. TEE auth challenge flow and token lifetime/refresh in browser; latency of TEE tx vs public ER.
5. Whether one PredictionBox fits/commits cleanly; fallback per-round boxes.
6. Exact ER slot→wall-clock calibration for countdown/Hydra; show honest wall-clock/observed jitter.
7. Hosting/Vercel login, repo/org, deploy wallet, Build portal login (Q-002/Q-003).
8. Final name/team/visual tokens approval (Q-004); factor curve/caps/bonus (Q-005).
