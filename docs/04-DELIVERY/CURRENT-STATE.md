---
doc: current-state
status: final
last_updated: 2026-12-22 05:50 UTC
---

# CURRENT-STATE

## Live and verified

- **Production app:** https://banker-web-beryl.vercel.app (Vercel project `banker-web`, root `apps/web`, Node 22). Env secrets only server-side.
- **Repo:** https://github.com/Abhishek222983101/banker (public, `master`).
- **Program:** devnet `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`, ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ`, final slot `535770992`, SHA-256 prefix `b77cef8b782f9408` matching onchain bytes. Evidence: `docs/evidence/final-deploy.json`.
- **Routes:** `/` landing (auto-dealing VRF replay stage, interactive four-beat story, real product gallery, tabbed MagicBlock jobs, formula, sponsor/product angle, FAQ), `/play`, `/episode/[id]` live + result, `/episode/[id]/watch`, `/proofs`, `/judges`, `/rules`; APIs health/current/session/faucet/episodes/advance/choice/predict/finalize/router/payments.
- **Live MagicBlock stack:** Ephemeral Rollup, Private ER/TEE, Ephemeral Permissions, VRF, Pricing Oracle (Pyth Lazer SOL/USD), eSPL/test USDC, **Magic Actions** (`commit_and_undelegate` + post-undelegate `record_episode` action; base receipt source 1 + 0.05 SOL bonus, episode 021), **Magic Router** (live `getRoutes` + `getDelegationStatus` via `/api/router` + judge room), **Payments API** (live health/balance/delegation via `/api/payments` + judge room), plus permissionless `client_tick` timeout and emergency `admin_cancel_episode` recovery.
- **UI/UX:** Instrument Serif + Instrument Sans + IBM Plex Mono; daylight studio shell; dark baize/brass stage; on-air broadcast strip; auto-playing VRF shuffle → six cases deal → Banker offer loop (stops on interaction, reduced-motion safe); interactive ShowStory; result ceremony ribbon + animated payout/stamp/cases; showroom footer; mobile responsive 390 / 900 / 1440.
- **Judge/agent dossier:** `/judges` page, `judge/README.md`, `judge/manifest.json`, `judge/EVIDENCE.md`, `judge/ARCHITECTURE.md`, `judge/PROMPT.md`, `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md`.
- **Public proof verifier:** `scripts/verify/verify-proofs.ts` → **74/74 required checks passed**, no admin key, no writes (onchain program hash, House constants, base tx confirmations + base receipts for episodes 7/11/13/15/16/17, privacy JSON, episode 021 Magic Action base tx + source-1 receipt + three undelegated accounts, demo film hashes, offer vectors, Rust test capture, production health, live Magic Router, live Payments API).
- **Verification:** `cargo test` 7/7; `tsc --noEmit`; `next build`; Vercel production build green.

## Evidence and recorded runs

| Run | Path / result | Evidence |
|---|---|---|
| Episode 007 (canonical chain E2E) | 7 base txs + 16 ER sigs, 5 offers, 6 predictions / 4 correct, TAKE `$10.27`, 0.05 SOL bonus, base receipt | `docs/evidence/e2e-core.json` |
| Episode 011 (privacy probe, final binary) | outsider CaseBook/PredictionBox `null/null` live, both readable after finalize; payout `$40.71`, bonus paid | `docs/evidence/web-flow-and-privacy.json` |
| Episode 009 (local browser) | audience predict, OPEN case, timeout tick, duplicate predict 6034, TAKE, finalize | local test log / screenshots |
| Episode 013 (production) | audience prediction, timeout tick auto-open, TAKE `$28.65`, bonus, receipt, 12 tx rows | `docs/evidence/prod-episodes.json` |
| Episode 015 (production demo) | audience 1 sealed / 1 correct, OPEN → next offer → TAKE `$28.50`, base receipt + bonus | `prod-episodes.json`; storyboard `video/README.md` |
| Episode 016 (production lucky-case) | five OPENs → outcome 2 / payout kind 2, `$3.16` + bonus, base receipt | `docs/evidence/prod-lucky-win.json` |
| Episode 017 (local UI E2E) | fresh burner, audience 1/1, TAKE `$34.90`, receipt + bonus, 11 tx rows, 0 console errors | `docs/evidence/local-episode-17-ui-e2e.json` |
| Episode 018 (local live stage capture, post hero/story upgrade) | offer `$40.15` → OPEN case 2 → `$34.81` → mobile audience predict 1/1 → TAKE; receipt + bonus; 0 console errors | live screenshots `video/public/shots/live-stage*.png`, `watch-live-mobile.png` |
| Episode 020 (dev finalize sanity, source-4 fallback) | TAKE `$28.18`, fallback `admin_finalize_episode` settled receipt source 4 + bonus; used to verify fallback still works | verified onchain |
| **Episode 021 (Magic Actions live)** | offer `$39.93` → OPEN case 1 → `$31.53` → TAKE. TEE `finalize` payout + public flip + `commit_and_undelegate`; base action tx `B6K1ngJy…` ran `ProcessUndelegation` ×3 + `RecordEpisode`; receipt source `1`, bonus paid; Episode/CaseBook/PredictionBox owned by program on base; no admin fallback | `docs/evidence/magic-action-episode-21.json` |
| **Episode 022 (production Vercel Magic Action E2E)** | offer `$39.73` → OPEN case 1 → `$31.38` → TAKE. Production `POST /api/episodes/22/finalize` completed in 2.839s; base action tx `5mMnrr48…` ran `ProcessUndelegation` ×3 + `RecordEpisode`; receipt source `1`, bonus paid, accounts owned by program on base; no admin fallback tx | `docs/evidence/prod-episode-22-magic-action.json` |

## Demo film

- **97.9s, 1920×1080, H.264/AAC, loudness −14 LUFS, −1 dBTP, captions, voiceover, synthesized score + SFX**; zero black frames, zero audio silences >0.6s.
- Files: `docs/demo/banker-demo.mp4`, `apps/web/public/demo/banker-demo.mp4`, served at `/demo/banker-demo.mp4`.
- Source: `video/` (Remotion scenes, `script.json`, word-timestamp timeline, voice/music tools, `README.md` storyboard).
- Hero on landing has **Watch the demo**; footer and README linked.

## House / funds

- House inactive after episodes 013–022; next episode 023. Episodes 021 and 022 have all three show accounts undelegated back to the program on base; older episodes remain delegated to the TEE.
- HouseVault topped up with devnet test USDC; BonusVault ~0.6 SOL; faucet ~1.9 SOL; admin ~7.7 SOL; extra 13 SOL key untouched and unspent. Test value only.

## Owner-only remaining

1. Build portal login (wallet + Telegram/OTP).
2. Copy `docs/04-DELIVERY/SUBMISSION-FINAL.md` into form; fill real X/Telegram/team handles; submit; save confirmation.
3. Rotate devnet admin/faucet/mint keys after the event (extra key pasted in chat is exposed).
