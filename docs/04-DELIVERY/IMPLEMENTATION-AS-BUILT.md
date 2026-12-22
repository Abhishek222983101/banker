---
doc: implementation-as-built
status: final
last_updated: 2026-12-22 00:55 UTC
---

# IMPLEMENTATION AS BUILT — BANKER

> Single source of truth for what actually shipped. Earlier PRD/TRD/architecture docs describe the pre-build design; where they differ, this file, `LIMITS.md`, and `PROOFS.md` win.

## 1. What shipped

| Surface | URL / path | Notes |
|---|---|---|
| Landing page | `/` (`apps/web/src/app/page.tsx`) | Bunker-family daylight shell, emerald/baize/brass stage, episode-007 interactive replay, load-bearing MagicBlock jobs, rules/formula, FAQ, CTA. |
| Play / lobby | `/play` | Free skill qualification, pick lucky case, one click opens a live devnet episode with an embedded burner + faucet. |
| Live contestant episode | `/episode/[id]` | Live Private ER stage, TAKE hold-to-confirm, OPEN case picker, 20s countdown, auto offer/finalize, timeout tick, tx log, result/receipt view after settlement. |
| Audience watch | `/episode/[id]/watch` | Free sealed TAKE/OPEN prediction per round; settled view exposes round-by-round correctness and case book. |
| Proof wall | `/proofs` | Canonical episode-007 base/ER evidence table, privacy probe (episode 011), Oracle/VRF/eSPL/limits sections. |
| Judge room | `/judges` | Criteria-by-criteria proof map, MagicBlock integration matrix (6 verified / 6 cut), no-bluff clause, copyable verification commands, artifact links, failure-case tests; linked from header, footer, landing, proof wall and README. |
| Rules | `/rules` | Format, catalog, actual factor curve, timeout/abort, audience, settlement, honest limits/trust model. |
| Judge docs (repo root) | `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md` | Paper judge guide + copy-paste skeptical reviewer prompt; `scripts/verify/verify-proofs.ts` public verifier (`68/68` required checks at last run, no admin key/writes). |
| Footer | `SiteChrome.tsx` + globals.css | Showroom baize footer: CTA title, primary actions, three link columns (Show/Verify/Build), status strip (program/slot/tests), legal/credits, oversized BANKER wordmark; responsive 390/1440. |
| APIs | `/api/*` | `health`, `current`, `session`, `faucet`, `episodes` (GET/POST), `episodes/[id]`, `episodes/[id]/advance`, `choice`, `predict`, `finalize`. |
| Repo | `https://github.com/Abhishek222983101/banker` | Public; all source, docs, scripts, evidence. |
| Production app | `https://banker-web-beryl.vercel.app` | Vercel project `abhishek-s-projects-c6c0ff0c/banker-web`, root `apps/web`, Node 22 runtime. |

Stack actually used:
- Solana program: Rust + **Anchor 1.2.2**, `anchor-spl 1.2.2`, `ephemeral-rollups-sdk 0.20.2`, `pyth-solana-receiver-sdk 2.0.0`; AVM 1.2.2.
- Clients/scripts: TypeScript 5.9.3, `tsx 4.21.0`, `@solana/web3.js 1.99.0`, `@solana/spl-token 0.4.14`, `@anchor-lang/core 1.2.2`, `bn.js`, `tweetnacl`, `bs58`.
- Web: Next.js **16.5.0** (App Router, Turbopack), React **19.3.1**, plain CSS design tokens in `apps/web/src/app/globals.css`, local Allo variable font + Google `Instrument Serif` + `IBM Plex Mono` via `next/font`, lucide-react, sonner, SWR (installed; polling uses fetch).
- Hosting: Vercel (`apps/web`), server keys as encrypted Production env only; GitHub master.

## 2. Onchain program

Program ID: `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` · ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ` · authority `HuHZuySqKNeHcBCUajcgBvdYdjWjtubJFA3iJr1j1c3P`.
Final deploy slot `535682182`; local/onchain binary SHA-256 prefix `a9f9f6e7dfed7d30`; `docs/evidence/final-deploy.json`.

Sources: `programs/banker/src/lib.rs`, IDL `target/idl/banker.json` copied to `apps/web/src/data/banker-idl.json`. Debug instructions removed before final deploy.

Accounts:
| Account | Seeds | Delegation | Notes |
|---|---|---|---|
| `House` | `"house"` | **Base only** | Singleton. Authority, oracle feed, test-USDC mint, factor curve `[6000,7200,8200,9000,9600]`, bonus lamports, oracle max age/price bounds, active episode lock, liability, counters. |
| `BonusVault` | `"bonus"` | Base | Devnet SOL for 0.05 SOL champion bonuses; funded by operator. |
| `Episode` | `"episode"` + u64 LE | TEE (Private ER) | Live phase, contestant, lucky case, masks, offer fields, deadline, VRF state, seat owners (16), audience cap counts/results, revealed cases, payout state. |
| `CaseBook` | `"casebook"` + u64 LE | TEE (Private ER) | Sealed shuffled catalog + deal digest; PER private no-member while live; flipped public at finalize/abort. |
| `PredictionBox` | `"prediction"` + u64 LE | TEE (Private ER) | 16 seats × 5 rounds sealed choices; PER private no-member; flipped public at close. |
| `EpisodeReceipt` | `"receipt"` + u64 LE | Base | Public outcome, amounts, masks, counts, audit args, digest, settlement source, timestamps. |

Instructions in final IDL (22): `init_house`, `open_episode`, `delegate_episode`, `delegate_case_book`, `delegate_prediction_box`, `activate_episode`, `init_permissions`, `start_show`, `deal_callback`, `make_offer`, `predict`, `contestant_choice`, `client_tick`, `finalize`, `abort_show`, `fund_house_vault`, `record_episode`, `settle_receipt`, `abort_refund`, `admin_finalize_episode`, `admin_cancel_episode`, `process_undelegation` (SDK-generated).

State machine (phases): `0 Created → 1 Activated (vault coverage checked) → 2 Sealed & permissions ready → 3 Dealing (VRF pending) → 4 OfferPending → 5 OfferOpen → [OPEN → 4; TAKE → 7; last non-lucky opened → 8] → 10 Finalized`; pause/abort paths `6 Paused`, `9 Aborted`.

Constants as deployed:
- 6 cases; 5 max offer rounds; 16 max seats; `RESERVE_UNITS = 100_000` micro-USDC; `DECISION_WINDOW_SECS = 20`; `VRF_TIMEOUT_SECS = 90`; `ABORT_GRACE_SECS = 8`.
- Catalog (asset_idx 0 = SOL, qty lamports / cap micro-USDC): `35M/5M`, `55M/8M`, `85M/12M`, `115M/16M`, `180M/24M`, `260M/35M` (sum caps 100 USDC).
- Factor selection in `make_offer`: `idx = remaining - 2`, so **6 left = 9600 bps, 5 = 9000, 4 = 8200, 3 = 7200, 2 = 6000**. Offer = `floor(remaining_ev * factor / 10_000)`, clipped to `liability_locked`.
- Case value = `floor(qty_lamports * price_raw / 100_000_000_000)` micro-USDC, clipped to `cap_micro`. Price raw from Pyth Lazer `PriceUpdateV2` with pinned feed key (`ENYweb…S4jPu`), owner (`PriCems…ppd`), posted slot, max age, positive/sane range and canonical `-8` exponent.

Settlement:
- `finalize` (ER/TEE): pays `payout_amount` once from HouseVault to contestant eSPL custody, sets `payout_paid`, reveals remaining cases in public Episode, flips CaseBook + PredictionBox PER public via `UpdateEphemeralPermissionCpi`, sets phase 10.
- `admin_finalize_episode` (base, authority only): verifies active House episode/receipt empty, transfers bonus if BonusVault has funds, writes receipt outcome/payout/counts/digest with `settlement_source = 4` (operator-attested). This replaces the cut Magic Action base commit.
- `abort_show` (ER): only after VRF timeout (phase 3), pause grace, or offer deadline+grace; sets phase 9, flips books public.
- `admin_cancel_episode` (base, authority only): emergency release of House lock and empty receipt → `outcome = 3`, no prize. Used to recover episodes when ER abort happened and delegated accounts cannot be read by base `abort_refund`.
- `client_tick` (ER, permissionless): after decision deadline, auto-opens the lowest-numbered openable case; if `OPEN`, program moves to OfferPending, and `make_offer` posts the next offer.

## 3. Web/API flow as built

Server helper `apps/web/src/lib/server/chain.ts` holds:
- Config loaded from `apps/web/src/data/devnet.json`; IDL from `banker-idl.json`; static episode-007 evidence from `proofs.json`.
- Base connection (`https://rpc.magicblock.app/devnet`), TEE auth connections via `getAuthToken` + nacl signer (`https://devnet-tee.magicblock.app`).
- Admin/faucet keys loaded from env JSON (`ADMIN_KEYPAIR_JSON`, `FAUCET_KEYPAIR_JSON`) in production, or ignored local files in dev (`~/.config/solana/id.json`, `.keys/faucet.json`).
- Instruction builder from IDL, `sendTx` (base, blockhash + status polling), `sendEr` (TEE, memo instruction for unique signature, `skipPreflight`, status polling).
- Burner cookie helpers: `banker_burner` HttpOnly, SameSite=Lax, base64 secret key JSON; server signs burner ER txs. Demo-only, devnet.
- `createEpisode(contestant, luckyCase)`: checks House inactive; creates contestant custody (base ATA + eSPL eATA delegated); sends base txs open + 3 delegations; waits 2.5s; retries `activate_episode` on TEE; calls `init_permissions` with compute 700k; calls `start_show` (VRF request with random client seed 0–250); stores setup sigs.
- `advanceEpisode`: phase 4 → `make_offer` with pinned SOL/USD feed; phase 5 past deadline+1s → `client_tick`, then `make_offer` if phase became 4.
- `contestantChoice` / `predictFor`: ensure burner has devnet SOL (faucet on first move if low), TEE-auth as burner, call `contestant_choice` or `predict`; predict returns seat + updated view.
- `finalizeEpisode`: if phase 7/8 sends ER `finalize` at 1.4M CU; re-reads phase; if active House episode matches and base receipt outcome 0, sends base `admin_finalize_episode`; returns receipt. Client effect retries finalize up to backoff if network/finalize fails.
- `faucetDrip`: serialized queue, per-process per-wallet hourly map, 0.02 SOL transfer from faucet key; returns explorer link. In-memory limits only.
- `readEpisodeView`: reads Episode + Receipt from ER/base and merges signature cache (server Map + static episode 7 + client localStorage). 1.2s polling on live pages.

API routes:
- `GET /api/health`: admin pubkey, program ID, House view.
- `GET/POST /api/session`: creates/reuses burner cookie; no RPC blocking. Client triggers faucet POST once for new burners.
- `POST /api/faucet`: `{ pubkey }` → drip or friendly rate-limit error.
- `GET /api/episodes` (latest summary) / `POST /api/episodes` (`{ luckyCase }`, uses burner cookie, opens + delegates + activates + PER + VRF; up to 60s, ~10s typical).
- `GET /api/episodes/[id]`: public Episode + Receipt + merged sigs + House + `serverNow`.
- `POST /api/episodes/[id]/advance`: operator nudge (make offer or timeout tick).
- `POST /api/episodes/[id]/choice`: contestant burner signs TAKE (1) or OPEN (2, caseIdx 0–5); friendly error mapping.
- `POST /api/episodes/[id]/predict`: audience burner signs sealed TAKE/OPEN; friendly errors for already-predicted/deadline/phase/full.
- `POST /api/episodes/[id]/finalize`: ER finalize + base attestation; retriable.
- `GET /api/current`: alias summary for latest/active episode.

Client auto-drive: EpisodeClient polls every 1.2s; when phase 4 calls `/advance` (offer); when offer deadline passed calls `/advance` (timeout tick); after TAKE or last-case win calls `/finalize`; failures retry after 2.5s with banner. 20s decision timer is server-clock-offset corrected. Desktop shows hold-to-confirm + OPEN in stage key; mobile also has bottom decision dock. Audience page disables buttons for the current round after success and shows sealed total only (no TAKE/OPEN split while live).

Icons/design: neutral daylight shell; hairlines; deep baize stage `#0b2b24`; brass `#d8b56a`; cream `#f4efe3`; emerald `#0a5c45`; Instrument Serif display, Allo UI, IBM Plex Mono data; responsive at 390 and 1440; reduced-motion handling; skip link; focus rings; semantic labels. No purple/gradient/glow/betting odds.

21st.dev components actually adapted (all re-tokenized, visible credits in README): OfferTicker (#29806 shadcnspace), HoldButton (#23527 ddoemonn), ReceiptStamp (#52971 xevrion), TicketCard (#44106 ham7a311). Other wishlist items were rejected/rewritten or left spare per `docs/03-SYSTEM/COMPONENTS-21ST.md`.

## 4. Verification performed

- `anchor build` succeeded; final deploy upgrade confirmed by `solana program dump` hash match.
- `pnpm --dir apps/web exec tsc --noEmit` and `pnpm --dir apps/web build` succeeded (Next 16.5.0).
- Local Playwright 1440/390 checks: landing, play, episode 7, watch 7, proofs, rules; zero horizontal overflow at 390 after CSS fixes.
- Local full live Playwright episode 9: open → VRF → make offer → audience predicts → contestant OPEN → next offer → wait for timeout auto-tick + make offer → audience predicts TAKE (duplicate rejected 6034) → contestant TAKE → finalize ER + base → result; settled audience slip verified.
- Final-binary privacy probe `scripts/e2e/web-evidence.ts` episode 11: outsider reads null/null while live, readable after finalize; audience prediction; TAKE; payout `40,705,839` micro-USDC; bonus paid; evidence `web-flow-and-privacy.json`.
- Emergency abort/recovery tested on episode 10 during development: ER `abort_show` + base `admin_cancel_episode`; informed the cut documentation.
- Production Playwright full flow episode 13 on `banker-web-beryl.vercel.app`: session burner, faucet, open, offer, audience prediction in separate mobile context, timeout tick auto-open, contestant TAKE, finalize, result page 12 tx rows, settled audience page.
- Production demo episode 015 (58.2s video) and lucky-case win episode 016 (five OPENs → outcome 2, $3.16 + bonus); evidence `prod-episodes.json`, `prod-lucky-win.json`.
- Local browser E2E after judge-room/footer update (episode 017): fresh burner + faucet, mobile audience prediction, OPEN case 2, round-2 TAKE `$34.90`, ER payout + base receipt + bonus, 11 tx rows, 0 console errors; evidence `local-episode-17-ui-e2e.json`.
- Public proof verifier `scripts/verify/verify-proofs.ts`: 68/68 required checks passed (no admin key, no writes) verifying onchain program hash, House constants, base confirmations/receipts, privacy evidence, video hashes, offer vectors, unit tests and production health.
- Judge room `/judges`, footer redesign and CopyableCommand tested at 1440 / 900 / 390 with zero console errors and zero horizontal overflow; mobile matrix switches to stacked cards.
- After production test, HouseVault was topped up further with devnet test USDC (mint authority + eSPL deposit + `fund_house_vault`) so demo users can open multiple max-liability episodes; BonusVault funded with devnet SOL.

## 5. Environment and deployment

Vercel Production env (names only): `ADMIN_KEYPAIR_JSON`, `FAUCET_KEYPAIR_JSON`, `APP_URL=https://banker-web-beryl.vercel.app`. Defaults exist for `SOLANA_RPC_ENDPOINT`, `TEE_ENDPOINT`. No secrets committed. `.keys/` and `.env*` gitignored.

Vercel notes:
- Root project directory is `apps/web`; standalone `package-lock.json` + `.npmrc` (`legacy-peer-deps=true`) generated for Vercel's npm install.
- `engines.node = 22.x` pinned; Node 26 failed loading CJS `rpc-websockets` → ESM `uuid`.
- `overrides.rpc-websockets = "9.3.0"` pinned because `rpc-websockets@9.3.9` depends on `uuid@14` ESM, which breaks its own CJS `require('uuid')` in serverless external-module loading.
- `serverExternalPackages` includes Solana/Anchor packages; Turbopack filesystem warnings silenced with `turbopackIgnore` comments.
- GitHub repo connected; Vercel deployment via CLI `--prod`. DNS/domain is the default Vercel URL; no custom domain.

## 6. Known deviations from earlier design docs

1. **Offer curve:** actual deployed curve is 96% → 60% as cases open (see above), not 60% → 96% as originally proposed. UI rules/landing/StepReplay match deployed program.
2. **Magic Actions/commit:** cut due SDK failure; operator-attested base receipt used. No onchain Magic Action, no working permissionless base fallback while delegated.
3. **Hydra / SessionTokenV2 / Ephemeral AudienceRoom / Payments API / Magic Router:** cut, not claimed. Embedded burner + client_tick + shared PredictionBox + direct RPC used.
4. **House account:** base-only, not delegated; single active episode. Episode/CaseBook/PredictionBox delegated to TEE and remain delegated after finalize (no commit).
5. **Debug instructions:** removed before final deploy.
6. **Signature ledger:** canonical run static in proof page; live sigs best-effort server memory + browser localStorage; not a durable DB.
7. **Old docs:** PRD/TRD/DATA-MODEL/etc. carry as-built notes and may show original assumed curve/features; refer here/LIMITS/PROOFS for what shipped.
