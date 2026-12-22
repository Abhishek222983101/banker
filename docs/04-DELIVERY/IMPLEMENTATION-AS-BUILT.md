---
doc: implementation-as-built
status: final
last_updated: 2026-12-22 06:50 UTC
---

# IMPLEMENTATION AS BUILT — BANKER

Authoritative summary of what shipped. Verify claims with `node --import tsx scripts/verify/verify-proofs.ts` (74/74 required checks, no admin key).

## 1. Surfaces

| Surface | URL / path | Notes |
|---|---|---|
| Landing | `/` (`apps/web/src/app/page.tsx`) | On-air strip; auto-dealing VRF replay stage; 4-step hero flow; interactive `ShowStory` (4 beats, auto-advance, click to control); real product gallery; `LandingTabs`; formula; sponsor/product angle; FAQ; showroom footer. |
| Play | `/play` | Free qualification, lucky case picker, one-click episode open via embedded burner + faucet. |
| Live contestant | `/episode/[id]` | Live Private ER stage, countdown, hold-to-confirm TAKE, OPEN picker, auto offer/finalize/timeout tick, tx log, result ceremony. |
| Audience | `/episode/[id]/watch` | Free sealed TAKE/OPEN prediction per round; settled slip and round-by-round correctness. |
| Proof wall | `/proofs` | Canonical episode 007 base/ER evidence, privacy probe ep 011, Magic Action episode 021, Oracle/VRF/eSPL, scope/trust. |
| Judge room | `/judges` | Live Magic Router + Payments API panels (`LiveStack`), 74-check verifier panel with copy buttons (`CopyableCommand`), criteria cards, live stack matrix with Magic Actions, artifacts, failure-case tests. |
| Rules | `/rules` | Format, catalog, actual curve, timeout/abort, audience, settlement, safe harbor. |
| APIs | `/api/*` | health, current, session, faucet, episodes (GET/POST), episodes/[id], advance, choice, predict, finalize, router, payments. |
| Judge dossier | `judge/` | README, manifest.json, EVIDENCE.md, ARCHITECTURE.md, PROMPT.md; live `/judges`; docs `JUDGE-GUIDE.md`/`JUDGE-PROMPT.md`. |
| Demo film | `video/`, `docs/demo/banker-demo.mp4`, `/demo/banker-demo.mp4` | 97.9s voiced/captioned/scored Remotion film; storyboard in `video/README.md`. |

## 2. Stack

- **Program:** Rust + Anchor **1.2.2**, `anchor-spl 1.2.2`, `ephemeral-rollups-sdk 0.20.2`, `pyth-solana-receiver-sdk 2.0.0`; AVM 1.2.2. Program ID `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`; ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ`; slot `535770992`; hash `b77cef8b782f9408…`.
- **Web:** Next.js **16.5.0** (App Router/Turbopack), React **19.3.1**, plain CSS tokens (`apps/web/src/app/globals.css`), **Instrument Serif + Instrument Sans + IBM Plex Mono** via `next/font/google`, lucide-react, sonner, fetch polling.
- **Hosting:** Vercel project `banker-web` (`apps/web`, Node 22, `rpc-websockets@9.3.0` override, standalone npm lock). Secrets in Production env only.
- **Video:** Remotion 4 + neural TTS voiceover + synthesized score/SFX; outputs −14 LUFS / −1 dBTP H.264/AAC.

## 3. Program

Accounts: `House` (base-only singleton: authority, mint, oracle feed, max age, price bounds, bonus 50M lamports, factor array, active episode lock, liability, counters), `BonusVault` (base), `Episode` (TEE), `CaseBook` + `PredictionBox` (TEE, private no-member PER), `EpisodeReceipt` (base).

Instructions (final IDL 22): init_house, open_episode, delegate_episode, delegate_case_book, delegate_prediction_box, activate_episode, init_permissions, start_show, deal_callback, make_offer, predict, contestant_choice, client_tick, finalize, abort_show, fund_house_vault, record_episode, settle_receipt, abort_refund, admin_finalize_episode, admin_cancel_episode, process_undelegation (SDK-generated). Debug instructions removed before final deploy.

Flow: open → delegate accounts to TEE → activate (HouseVault coverage: locked liability + 0.10 USDC reserve) → init_permissions (private no-member) → start_show (VRF) → make_offer (Pyth Lazer SOL/USD + hidden book + curve) → audience predict + contestant_choice (TAKE/OPEN) or client_tick timeout → finalize (ER payout once + public book flip + flush mutated Episode data + `MagicIntentBundleBuilder::commit_and_undelegate` for Episode/CaseBook/PredictionBox + post-undelegate `record_episode` action bound to the action-authority PDA/escrow) → base committor transaction processes `ProcessUndelegation` for all three accounts then calls `RecordEpisode` (base receipt source 1 + 0.05 SOL bonus once). `admin_finalize_episode` (source 4) remains the operator fallback for older episodes or stripped/failed actions; `settle_receipt`/`abort_refund` fallbacks and emergency `abort_show` + `admin_cancel_episode` remain available.

Constants: 6 cases (0.035/$5, 0.055/$8, 0.085/$12, 0.115/$16, 0.180/$24, 0.260/$35; caps sum 100 USDC); 5 offer rounds; 16 seats; 20s decision window; 90s VRF timeout; 8s grace; reserve 0.10 USDC. Offer: `value_i = min(floor(qty_lamports * price_raw / 1e11), cap_micro)`; `remaining_ev = sum over unopened cases`; `offer = floor(ev * factor_bps / 10000)`, clipped to locked liability. Factor array `[6000,7200,8200,9000,9600]` indexed by `remaining - 2` → 6:9600, 5:9000, 4:8200, 3:7200, 2:6000 bps (96%→60% as cases open).

7 Rust tests (`#[cfg(test)]`): cap sum, floor/cap, curve mapping, ep7 offer vector `17,117,537 × 6000 / 10000 = 10,270,522`, liability clip, masks, constants; captured `docs/evidence/unit-tests.txt`.

## 4. Web/API

`apps/web/src/lib/server/chain.ts`: config/IDL static imports; devnet base RPC (`https://rpc.magicblock.app/devnet`); TEE auth via SDK `getAuthToken` + nacl; admin/faucet keys from env JSON in prod or ignored local files; IDL instruction builder; sendTx (base status polling); sendEr (TEE, memo uniqueness, skipPreflight, status polling); burner HttpOnly cookie helpers; faucet queue + in-memory limits; `createEpisode` (custody, open, three delegations, activate with retry, init_permissions with 700k CU, start_show VRF); `advanceEpisode` (make_offer / client_tick + make_offer); `contestantChoice`/`predictFor` (ensure burner funded then TEE-sign as burner); `finalizeEpisode` (ER finalize 1.4M CU with `program_id`, then polls the base receipt up to 15s for the post-undelegate Magic Action; uses `admin_finalize_episode` source 4 only if no source-1 receipt lands, and tolerates a delayed action race); `readEpisodeRawAny` reads Episode from TEE and falls back to base for undelegated episodes; `readEpisodeView` merges Episode/Receipt + static ep7 + server/localStorage sigs; `readRouterStatus` (Magic Router JSON-RPC getRoutes + getDelegationStatus), `readPaymentsApiStatus` (Payments API /health + /v1/spl/balance on devnet-private).

Client auto-drive: EpisodeClient polls 1.2s; phase 4 → advance make_offer; deadline passed → advance client_tick; phase 7/8 → finalize; retries with 2.5s backoff; clock offset corrected; desktop stage keys + mobile decision dock; localStorage signature cache; friendly error mapping (6034 duplicate prediction, deadline, phase, audience full, etc.). `LiveStack` client fetches `/api/router` and `/api/payments` every 30s.

UI: Instrument Serif display, Instrument Sans UI, IBM Plex Mono data; light studio shell + deep baize/brass stage; on-air strip; StageReplay auto-deal loop (VRF shuffle → case stagger deal → offer; any interaction stops loop; reduced-motion instant); ShowStory 4-beat interactive tabs; inside-product gallery using real screenshots; result ribbon + animated payout/stamp/case reveal; dark showroom footer; 390/1440/900 checks; focus rings; skip link; aria labels.

## 5. Live integrations

| Product | Job | Evidence |
|---|---|---|
| Ephemeral Rollup | Live loop, offers, moves, reveals, predictions, payout | ER sigs ep7; prod runs |
| Private ER / TEE | Sealed CaseBook/PredictionBox execution | ep7–21 on TEE validator MTEW…xzo |
| PER | No-member private accounts + public flip at finalize | privacy probe ep11 |
| VRF | Shuffle + nonce | ep7 deal callback/receipt |
| Pricing Oracle | Pinned Pyth Lazer SOL/USD, validation, deterministic offer | `/rules#formula`, unit tests |
| eSPL/test USDC | HouseVault single payout on ER | receipts + ER finalize sigs |
| Magic Actions | `finalize` schedules commit+undelegate with post-undelegate `record_episode`; base tx undelegates 3 accounts + writes receipt source 1 + pays bonus | `docs/evidence/magic-action-episode-21.json`; episode 021 action tx `B6K1ngJy…` |
| Magic Router | Live route discovery + delegation probe | `/api/router`, `/judges#live-stack` |
| Payments API | Live health/balance/delegation check on devnet-private | `/api/payments`, `/judges#live-stack` |
| Timeout + recovery | permissionless client_tick; abort_show + admin_cancel_episode | ep9/ep10/ep13 |

## 6. Verification

- `node --import tsx scripts/verify/verify-proofs.ts` → **74/74** required checks (onchain bytes hash, House constants, base confirmations, receipts 7/11/13/15/16/17, privacy JSON, episode 021 Magic Action base tx + source-1 receipt + three undelegated accounts, lucky path, demo copy hashes, offer vectors, Rust capture, prod `/api/health`, `/api/router`, `/api/payments`).
- `cargo test` 7/7; `tsc --noEmit`; `next build`; Vercel prod build.
- Production E2E episodes 013/015/016/022; local E2E 009/011/017/018/019/020/021; episodes 021 (local) and 022 (production Vercel, 2.839s) verified Magic Actions live (source-1 receipt, three undelegations, no admin fallback) and episode 020 verified the source-4 fallback; 0 console errors/no overflow desktop+mobile.
- Demo film QA: 97.9s, −14.0 LUFS, peak −0.9 dBFS, 0 black frames, 0 silences >0.6s.

## 7. Deployment notes

Vercel Production env: `ADMIN_KEYPAIR_JSON`, `FAUCET_KEYPAIR_JSON`, `APP_URL=https://banker-web-beryl.vercel.app`; devnet program/mint ids in `apps/web/src/data/devnet.json`. Vercel root `apps/web`, Node 22, `overrides.rpc-websockets=9.3.0`, standalone npm lock, `.npmrc legacy-peer-deps=true`. No secrets in repo; `.keys/`, `.env*`, `.vercel/` ignored.

## 8. Source map

```
programs/banker/src/lib.rs      program + 7 unit tests
apps/web/src/app/**             pages + API routes (/, /play, /episode/[id], watch, proofs, judges, rules, api/*)
apps/web/src/components/**      StageReplay, ShowStory, EpisodeClient, WatchClient, PlayClient, LiveStack, CopyableCommand, UI primitives
apps/web/src/lib/server/chain.ts devnet/RPC/TEE/router/payments helpers
apps/web/src/data/**            IDL, devnet config, proofs, replay
scripts/e2e/**, scripts/ops/**, scripts/verify/verify-proofs.ts
video/**                        Remotion film source, script, tools, storyboard
judge/**                        Judge/agent dossier + manifest
docs/**                         As-built docs, evidence, demo, assets
```
