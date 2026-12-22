# BANKER — judge verification guide

_Last verified: 2026-12-22. Devnet only. Free entry. Test USDC/prize SOL have no cash value._

This is the paper version of the in-app **[Judge verification room](https://banker-web-beryl.vercel.app/judges)**. If you are a judge, a skeptic, or an AI reviewer: verify us from bytes and transactions, not from screenshots. No admin key is needed.

- **Live app:** https://banker-web-beryl.vercel.app
- **Judge room:** https://banker-web-beryl.vercel.app/judges
- **Proof wall:** https://banker-web-beryl.vercel.app/proofs
- **Rules & limits:** https://banker-web-beryl.vercel.app/rules
- **Repo:** https://github.com/Abhishek222983101/banker
- **Demo video:** https://banker-web-beryl.vercel.app/demo/banker-demo.mp4 (`docs/demo/banker-demo.mp4`, 58.2s)
- **Program (devnet):** `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`
- **Copy-paste reviewer prompt:** [`JUDGE-PROMPT.md`](JUDGE-PROMPT.md)

## 1. Verify in one command

```bash
pnpm install
node --import tsx scripts/verify/verify-proofs.ts
```

This public verifier needs **no admin key and sends no write transaction**. It checks:

1. Required files exist (README, LIMITS, PROOFS, as-built doc, evidence JSON, unit test capture, demo video copies).
2. Devnet program account exists, owned by BPFLoaderUpgradeable; ProgramData address matches `docs/evidence/final-deploy.json`; **onchain program bytes SHA-256** (bytes `45..` of ProgramData) equals the recorded build hash `a9f9f6e7dfed7d30…`; local `target/deploy/banker.so` matches if built.
3. House PDA constants: authority, test-USDC mint, pinned Pyth Lazer SOL/USD feed, factor array `[6000,7200,8200,9000,9600]`, 0.05 SOL bonus, non-zero Oracle max age and price bounds.
4. All 7 canonical episode-007 base transactions confirm on devnet with no error.
5. Episode 007 base receipt fields match `docs/evidence/e2e-core.json` / `apps/web/src/data/proofs.json`: outcome 1, payout `10,270,522`, bonus paid, 6 predictions / 4 correct, `settlement_source = 4`.
6. Privacy probe JSON: outsider reads `CaseBook = null`, `PredictionBox = null`, public `Episode` readable while live; both books readable after finalize; episode 011 payout `40,705,839` + bonus.
7. Onchain base receipts for episodes 011, 013, 015, 016 match the recorded production evidence; lucky-case path (episode 016) is outcome 2 / payoutKind 2; all receipts use `settlement_source = 4` (operator-attested — explicitly labelled cut, not hidden).
8. Demo video copies are byte-identical and present; offer math vectors match the program (curve 6→96% … 2→60%); Rust test capture shows 7 passed / 0 failed.
9. Production `/api/health` returns `ok`, `network=devnet`, matching program ID and authority.

Expected tail (at last run: **68/68** required checks):

```
68/68 required checks passed — ALL GOOD
```

Other gates:

```bash
cd programs/banker && cargo test --color never          # 7 passed
pnpm --dir apps/web exec tsc --noEmit
pnpm --dir apps/web build
```

Full write-path replay (optional; requires a funded devnet admin key + test-USDC mint key, never commit or paste them):

```bash
pnpm setup                                            # idempotent devnet setup if needed
node --import tsx scripts/e2e/core.ts                 # direct chain E2E, fresh episode
node --import tsx scripts/e2e/web-evidence.ts         # needs apps/web dev server running; writes privacy + web-flow JSON
```

## 2. MagicBlock integration matrix — 6 verified, 6 cut

The bar is **load-bearing**: a primitive counts only if it does a real job in a live episode. We do not claim products we cut.

| MagicBlock product | Verified job in BANKER | Status | Evidence / replacement |
|---|---|---|---|
| Ephemeral Rollup | Live loop: offers, choices, reveals, predictions, payout | **Verified** | 16 ER signatures in episode 007 + local/prod runs |
| Private ER / TEE | Executes sealed CaseBook + PredictionBox inside TEE | **Verified** | episodes 007–016 run on TEE validator `MTEW…xzo` |
| Ephemeral Permissions (PER) | Private no-member CaseBook/PredictionBox; public flip at finalize | **Verified** | episode 011 probe: `docs/evidence/web-flow-and-privacy.json` |
| MagicBlock VRF | ER request + callback shuffle cases; nonce recorded | **Verified** | episode 007 deal callback + receipt nonce |
| Pricing Oracle | Pinned Pyth Lazer SOL/USD; owner/freshness/bounds/exponent; deterministic offer | **Verified** | `/rules#formula`; Rust test vector from episode 007 |
| eSPL / test USDC | Program HouseVault payout once on ER; `payout_paid` guard | **Verified** | receipts + ER finalize sigs; test-only value |
| Magic Actions commit + action | Would commit terminal state + trigger base receipt action | **Cut** | SDK builder failed (`Custom 3007` / `InvalidInstructionData`); replaced by operator-attested `admin_finalize_episode` (`settlement_source = 4`) |
| Hydra crank | Would schedule deadline ticks | **Cut** | permissionless `client_tick` fallback, tested local + production |
| SessionTokenV2 / wallet sessions | Would let external wallets sign scoped ER actions | **Cut** | embedded devnet burner cookie + TEE auth token |
| Ephemeral Accounts / AudienceRoom | Would create separate audience reaction room | **Cut** | audience shares delegated Episode + private PredictionBox (16 seats) |
| Payments API | Would add gasless deposit/withdraw | **Cut** | free entry; server faucet for devnet burner + direct RPC |
| Magic Router | Would discover delegation/routing | **Cut** | direct devnet RPC + TEE endpoint |

Also deliberately out of scope and labelled: multi-asset Oracle catalog (SOL/USD only), leaderboard/clips/sponsor admin, durable cross-client signature DB, automated axe audit, formal 10k fuzz/latency benchmark. See [`LIMITS.md`](LIMITS.md).

## 3. Criteria → proof map

| Criterion | What we built | How to verify |
|---|---|---|
| **Creativity** | Live onchain game-show format: TEE-sealed cases, Banker = live market formula, free audience predictions. Original BANKER branding. | `/` replay + `/rules`; no price-direction/pack-rip mechanic |
| **Technical depth** | 6 load-bearing MagicBlock primitives; timeout fallback; emergency cancel; negative tests; unit tests; honest cuts. | verifier script + `PROOFS.md` + matrix above |
| **Showcase / demo** | Daylight studio shell + deep baize/brass stage; 58.2s captioned demo from a real production run. | `/demo/banker-demo.mp4`; `/episode/15` |
| **Product & business** | Repeatable live show, locked sponsor liability, public receipts, free audience league surface; free entry, test value only. | README business section; `/rules`; `/episode/16` |
| **Actually works** | Fresh production no-wallet runs: TAKE path episodes 013/015; lucky-case win path episode 016; timeout tick; no console errors/overflow at 390/1440. | `/episode/13`, `/episode/15`, `/episode/16`; `docs/evidence/prod-*.json` |
| **Integrity / no bluffing** | Base txs vs ER sigs labelled; operator-attested settlement labelled; TEE operator trust stated; cuts listed; no secrets committed. | `LIMITS.md`, `/rules#limits`, `/proofs` |

## 4. Evidence index

| Artifact | Location |
|---|---|
| Human proof wall | `/proofs` |
| Canonical episode 007 evidence (7 base txs + 16 ER sigs) | `docs/evidence/e2e-core.json`, `apps/web/src/data/proofs.json` |
| Privacy probe on final deployed binary (episode 011) | `docs/evidence/web-flow-and-privacy.json` |
| Production runs 013/015/016 receipts + base signatures | `docs/evidence/prod-episodes.json` |
| Production lucky-case win path (episode 016) | `docs/evidence/prod-lucky-win.json` |
| Local browser E2E re-test after judge room/footer update (episode 017, 0 console errors, 11 tx rows) | `docs/evidence/local-episode-17-ui-e2e.json` |
| Final deploy slot + binary SHA-256 | `docs/evidence/final-deploy.json` |
| Rust unit tests (7 passed) | `docs/evidence/unit-tests.txt` |
| Demo video (58.2s, captioned) | `docs/demo/banker-demo.mp4` + `/demo/banker-demo.mp4` |
| Proof index / reproduction | `PROOFS.md` |
| Honest limits / trust model | `LIMITS.md` |
| Exact as-built architecture, APIs, deployment fixes | `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` |
| Submission copy/paste + checklist | `docs/04-DELIVERY/SUBMISSION-FINAL.md` |

## 5. What actually happened in the recorded runs

- **Episode 007 (canonical chain E2E):** open → delegates → activate vault check → PER private accounts → VRF deal → 5 offers at live Oracle prices → 6 audience predictions (4 correct) → OPEN cases 1/2/4/5 → TAKE final offer `$10.27` → ER payout + permission flip → base receipt + 0.05 SOL bonus.
- **Episode 009 (local browser E2E):** embedded burner + faucet; audience prediction in round 1; contestant OPEN case 2; next offer; timeout `client_tick` auto-opened case 1; audience prediction in round 2; duplicate prediction rejected `6034`; TAKE; result + settled audience page.
- **Episode 011 (final binary privacy probe):** fresh outsider keypair with its own TEE auth token reads `CaseBook=null`, `PredictionBox=null`, public `Episode` readable while live at offer phase; audience predicted OPEN; contestant TAKE `$40.71` + bonus; after finalize both books readable (520 B / 264 B).
- **Episode 013 (production):** fresh Vercel production run; browser burner + faucet; mobile audience prediction; timeout tick auto-open; TAKE `$28.65`; bonus paid; 12 tx rows on result page; settled audience page.
- **Episode 015 (production demo recording):** audience OPEN prediction landed (1 sealed / 1 correct); contestant OPEN → next offer → TAKE `$28.50`; bonus paid; base receipt `5cSoLbNt…`; recorded as the 58.2s demo video.
- **Episode 016 (production lucky-case path):** lucky case 6 held; cases 1–5 opened across all five offers ($40.31 → $35.98 → $24.30 → $10.56 → $4.83); final non-lucky open triggers outcome 2 / payout kind 2; payout `$3.16` + bonus; base receipt `49bKG6cQ…`.
- **Episode 017 (local browser E2E after judge-room/footer update):** fresh burner + faucet; round-1 offer `$40.26`; mobile audience OPEN prediction; contestant OPEN case 2; round-2 offer `$34.90`; TAKE; ER payout + base receipt + bonus; 11 tx rows, 0 console errors; audience `1 sealed / 1 correct`.

## 6. Known limits (read these before judging)

- **Magic Actions cut** → base receipt is operator-attested (`settlement_source = 4`). ER payout/permission flip is real on TEE. Base fallback `settle_receipt`/`abort_refund` are not usable while delegated accounts remain uncommitted; emergency recovery uses `admin_cancel_episode`, exercised on episode 010.
- **No Hydra / SessionTokenV2 / separate Ephemeral AudienceRoom / Payments API / Magic Router / multi-asset Oracle.** Replacements are tested and stated above.
- **TEE operator trust, not ZK.** The operator admin key drives setup, offer-nudging, finalization and emergency cancel; it cannot edit hidden case contents, change the offer formula, make the contestant's move, or pay arbitrary amounts. Faucet/burner is demo-only devnet UX.
- **Devnet only.** Test USDC mint and 0.05 devnet SOL bonus have no cash value; free entry; no paid chance; not affiliated with any TV format.
- **No durable cross-client signature DB.** Canonical episode 007 proof is static in the repo/app; live signature logs use server memory + contestant localStorage; base receipts remain readable onchain.
- **No formal 10k fuzz / latency benchmark / automated axe audit.** We ran 7 Rust consistency tests, local browser E2E, final-binary privacy probe and production browser runs, and checked desktop 1440 + mobile 390 manually/automated Playwright for overflow/console errors.

## 7. Submission status

Build is complete and production is live. Owner-only remaining steps: Build portal wallet + Telegram/OTP login, fill real X/Telegram/team handles, submit using `docs/04-DELIVERY/SUBMISSION-FINAL.md`, capture confirmation, and rotate devnet keys after the event. The demo video, proof wall, repo, README, limits, and judge room are already public.
