---
doc: current-state
status: final-build
last_updated: 2026-12-22 00:55 UTC
---

# CURRENT-STATE

## Shipped and live [VERIFIED]

- **Production app:** `https://banker-web-beryl.vercel.app` (Vercel project `abhishek-s-projects-c6c0ff0c/banker-web`, root `apps/web`, Node 22 runtime; env keys stored server-side only).
- **Repo:** `https://github.com/Abhishek222983101/banker` (public, `master`).
- **Program:** devnet `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`, ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ`, final deploy slot `535682182`, binary SHA-256 prefix `a9f9f6e7dfed7d30` matches `solana program dump`. Debug instructions removed before final deploy. Evidence: `docs/evidence/final-deploy.json`.
- **App routes:** `/` landing + episode-007 replay; `/play`; `/episode/[id]` live stage + result; `/episode/[id]/watch`; `/proofs`; `/judges` judge verification room; `/rules`; `/api/*` (health, current, session, faucet, episodes, advance, choice, predict, finalize). Redesigned dark showroom footer, header Judges link, CopyableCommand verification cards.
- **Judge / proof docs:** `JUDGE-GUIDE.md` (criteria map, 6 verified / 6 cut MagicBlock matrix, evidence index, limits), `JUDGE-PROMPT.md` (copy-paste skeptical reviewer prompt), public verifier `scripts/verify/verify-proofs.ts` (**68/68 required checks passed**, no keys/writes), `PROOFS.md`, `LIMITS.md`, `README.md`; `/judges` live.
- **Verified toolchain:** Anchor 1.2.2 + AVM 1.2.2, ephemeral-rollups-sdk 0.20.2, pyth-solana-receiver-sdk 2.0.0, Next.js 16.5.0, React 19.3.1, Node 22.23.5, pnpm 10.28.2, Vercel CLI 69.7.0. `anchor build`, `tsc --noEmit`, `next build` all green.
- **Verified primitives:** Private ER/TEE, no-member PER + public flip, MagicBlock VRF, Pricing Oracle SOL/USD, eSPL HouseVault payout, base operator-attested receipt + 0.05 SOL bonus, permissionless `client_tick` timeout fallback, embedded burner + devnet faucet.
- **Verified runs:**
  - Episode 007 full chain E2E, 7 base txs + 16 ER sigs, payout `$10.27`, 5 offers, 6 predictions / 4 correct, 0.05 SOL bonus. `docs/evidence/e2e-core.json`.
  - Episode 009 local browser E2E: open, audience predict, contestant OPEN, next offer, timeout auto-tick, duplicate predict rejected (6034), TAKE, finalize, result & settled watch.
  - Episode 011 final-binary API/chain probe: outsider reads CaseBook null / PredictionBox null / Episode readable while live; both readable after finalize; payout `$40.71`, bonus paid. `docs/evidence/web-flow-and-privacy.json`.
  - Episode 013 production browser E2E on Vercel: fresh burner + faucet, show opened, offer live, separate mobile audience locked prediction, timeout tick auto-opened case, contestant TAKE `$28.65`, base receipt + bonus, 12 tx rows on result page, audience settled page showed correct round.
  - Episode 015 production demo run recorded as video: audience OPEN prediction landed (1 sealed / 1 correct), contestant OPEN → next offer → TAKE `$28.50`, base receipt + bonus paid; 58.2s captioned MP4 in `docs/demo/` + `/demo/banker-demo.mp4`. Receipts + base signatures: `docs/evidence/prod-episodes.json`.
  - Episode 016 production lucky-case win path: five OPEN moves across five offers (lucky case 6 held), final non-lucky open triggered outcome 2 / payout kind 2, payout `$3.16` test USDC + `0.05` SOL bonus, base receipt recorded. `docs/evidence/prod-lucky-win.json`.
  - Episode 017 local browser E2E after /judges + footer + verifier additions: fresh burner, mobile audience OPEN prediction, OPEN case 2, next offer `$34.90`, TAKE, ER payout + base receipt + bonus, 11 tx rows, 0 console errors; `docs/evidence/local-episode-17-ui-e2e.json`. Production pages `/`, `/judges`, `/proofs`, `/rules`, `/play`, `/episode/17` checked at 1440/390 with 0 errors and no horizontal overflow; mobile judge matrix stacks as cards.
  - Mobile 390px checks: no horizontal overflow on all six top pages; desktop 1440px screenshots reviewed.
- **House funding:** HouseVault topped up with additional test USDC via mint + eSPL deposit + `fund_house_vault` after payouts; BonusVault restored with devnet SOL. House inactive after episodes 013–017; next episode 18 at last check (HouseVault/BonusVault topped up with test USDC/devnet SOL only). Test USDC only, no cash value.
- **Docs:** `LIMITS.md`, `PROOFS.md`, `README.md`, `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` are authoritative. Spec docs carry an AS-BUILT NOTE; factor curve lines corrected where wrong.
- **21st.dev:** 14/14 fetched on 2026-12-21; 4 components actually adapted (OfferTicker #29806, HoldButton #23527, ReceiptStamp #52971, TicketCard #44106), attributed in README; rest rejected/spare/not integrated. No key values printed/committed.

## Honest cuts [CUT / NOT CLAIMED]

- Magic Actions commit+undelegate / post-commit action — SDK failure on this ER stack; base receipt is operator-attested (`admin_finalize_episode`, source 4). Base `settle_receipt`/`abort_refund` not usable while accounts remain delegated; emergency recovery `admin_cancel_episode`.
- Hydra crank — permissionless `client_tick` used instead.
- SessionTokenV2 / wallet extensions — embedded devnet burner cookie + TEE auth token.
- Ephemeral Accounts / separate AudienceRoom — audience shares Episode + PredictionBox, 16 seats.
- Payments API / Magic Router / paid entry — free entry, direct devnet RPC.
- Multi-asset Oracle catalog — SOL/USD only.
- Leaderboard, clipping, audience reactions, sponsor admin — not built.
- Durable signature DB — canonical episode 007 static evidence + server memory Map + browser localStorage; on Vercel cross-client audience ER signatures may be missing from live result log after cold starts.
- Trust model — TEE hardware/operator trust, not ZK; operator admin key can start/offer-nudge/finalize/cancel but not alter hidden contents, offer formula, contestant move, or pay arbitrary amounts.
- Devnet only; test USDC + devnet SOL have no cash value; free entry; sponsor-funded pilot; not affiliated with TV formats.

## Open / remaining for owner

- Demo video file produced: `docs/demo/banker-demo.mp4` + `apps/web/public/demo/banker-demo.mp4`, served at `/demo/banker-demo.mp4`; README + footer linked.
- Build portal login/submission: owner handles wallet + Telegram/OTP login, project X/Telegram/team handles and final submission form. Copy-paste draft in `docs/04-DELIVERY/SUBMISSION-FINAL.md`.
- Project X/Telegram/team handles are not known; use placeholders in form, do not invent.
- Post-event: rotate admin/faucet devnet keys because one devnet keypair was pasted into chat earlier (not committed/logged); rotate the test-USDC mint authority/admin after judging. No secrets in repo.

## Deadline

As of 2026-12-22 00:55 UTC: hard deadline 10:00 UTC (~9h), target submit 08:00–08:30 UTC. Build + deploy complete; remaining work is video, final incognito verification, docs commit/push, and owner submission.
