# BANKER — judge verification guide

_Last verified: 2026-12-22. Devnet only. Free entry. Test USDC/prize SOL have no cash value._

This is the paper version of the in-app **[Judge verification room](https://banker-web-beryl.vercel.app/judges)**. Verify us from bytes and transactions, not from screenshots. No admin key is needed.

- **Live app:** https://banker-web-beryl.vercel.app
- **Judge room:** https://banker-web-beryl.vercel.app/judges
- **Proof wall:** https://banker-web-beryl.vercel.app/proofs
- **Rules & scope:** https://banker-web-beryl.vercel.app/rules
- **Repo:** https://github.com/Abhishek222983101/banker
- **Demo film (2:57, voiced + captioned):** https://banker-web-beryl.vercel.app/demo/banker-demo.mp4 (`docs/demo/banker-demo.mp4`)
- **Program (devnet):** `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`
- **Copy-paste reviewer prompt:** [`JUDGE-PROMPT.md`](JUDGE-PROMPT.md)

## 1. Verify in one command

```bash
pnpm install
node --import tsx scripts/verify/verify-proofs.ts
```

This public verifier needs **no admin key and sends no write transaction**. It checks:

1. Required docs/evidence/demo files exist.
2. Devnet program account, BPFLoaderUpgradeable owner, ProgramData address and **onchain bytes SHA-256** (bytes `45..`) equals `docs/evidence/final-deploy.json`; local `target/deploy/banker.so` matches if built.
3. House PDA constants: authority, test-USDC mint, pinned Pyth Lazer SOL/USD feed, factor array `[6000,7200,8200,9000,9600]`, 0.05 SOL bonus, oracle max age + price bounds.
4. All 7 canonical episode-007 base transactions confirm with no error.
5. Episode 007 base receipt fields match evidence: outcome 1, payout `10,270,522`, bonus paid, 6 predictions / 4 correct, source 4.
6. Privacy probe JSON: outsider reads `CaseBook = null`, `PredictionBox = null`, public Episode readable while live; both books readable after finalize; episode 011 payout `40,705,839` + bonus.
7. Onchain receipts for episodes 011, 013, 015, 016, 017 match recorded evidence; lucky-case episode 016 is outcome 2 / payoutKind 2.
8. **Magic Actions (episode 021):** base action tx `B6K1ngJy…` is confirmed; receipt has outcome 1, payout `31,534,353`, source `1`, `0.05` SOL bonus paid; Episode, CaseBook and PredictionBox are owned by the program on base (undelegated).
9. Demo video copies are byte-identical and present; offer math vectors match the program (curve 6→96% … 2→60%); Rust test capture shows 7 passed / 0 failed.
10. Production `/api/health` matches program/authority; **`/api/router`** returns live Magic Router route discovery; **`/api/payments`** returns Payments API health + HouseVault delegation check pinned to the TEE validator.

Expected tail (last run: **74/74** required checks):

```
74/74 required checks passed — ALL GOOD
```

Other gates:

```bash
cd programs/banker && cargo test --color never          # 7 passed
pnpm --dir apps/web exec tsc --noEmit
pnpm --dir apps/web build
```

Full write-path replay (optional; requires a funded devnet admin key + test-USDC mint key, never commit or paste them):

```bash
pnpm setup
node --import tsx scripts/e2e/core.ts                 # direct chain E2E
node --import tsx scripts/e2e/web-evidence.ts         # needs apps/web dev server running
```

## 2. MagicBlock stack — live in this build

| MagicBlock product | Live job in BANKER | Evidence |
|---|---|---|
| **Ephemeral Rollup** | Live loop: offers, choices, reveals, predictions, payout | ER signatures in episode 007 + local/prod runs |
| **Private ER / TEE** | Executes sealed CaseBook + PredictionBox inside the TEE | episodes 007–021 on TEE validator `MTEW…xzo` |
| **Ephemeral Permissions (PER)** | Private no-member CaseBook/PredictionBox; public flip at finalize | episode 011 probe: `docs/evidence/web-flow-and-privacy.json` |
| **MagicBlock VRF** | ER request + callback shuffle cases; nonce recorded | episode 007 deal callback + receipt nonce |
| **Pricing Oracle** | Pinned Pyth Lazer SOL/USD; owner/freshness/bounds/exponent; deterministic offer | `/rules#formula`; Rust test vector from episode 007 |
| **eSPL / test USDC** | Program HouseVault payout once on ER; `payout_paid` guard | receipts + ER finalize sigs; test-only value |
| **Magic Actions** | `finalize` schedules `commit_and_undelegate` with a post-undelegate `record_episode` action; base tx undelegates all 3 accounts, writes receipt (`source 1`) + bonus | episode 021 action tx `B6K1ngJy…`, `docs/evidence/magic-action-episode-21.json` |
| **Magic Router** | Live JSON-RPC `getRoutes` + `getDelegationStatus` discovery | `/api/router`; live stack panel in `/judges` |
| **Payments API** | Live health, balance + delegation check for HouseVault on `devnet-private` | `/api/payments`; live stack panel in `/judges` |

Also verified in the show: Magic Actions + commit_and_undelegate (episode 021, source-1 base receipt + three undelegations), permissionless `client_tick` timeout fallback, operator emergency `admin_cancel_episode` recovery, two terminal payout paths (TAKE offer + lucky-case win), 7 Rust consistency tests, local + production browser E2E.

## 3. Criteria → proof map

| Criterion | What we built | How to verify |
|---|---|---|
| **Creativity** | Live onchain game-show format: TEE-sealed cases, Banker = live market formula, free audience predictions, original branding | `/` replay + `/rules` |
| **Technical depth** | Load-bearing MagicBlock stack + Magic Actions/commit-undelegate + timeout fallback + emergency cancel + negative tests + unit tests + 74-check verifier | verifier script + `PROOFS.md` + stack table |
| **Showcase / demo** | Daylight studio shell + deep baize/brass stage; captioned demo from a real production run | `/demo/banker-demo.mp4`; `/episode/15` |
| **Product & business** | Repeatable live show, locked sponsor liability, public receipts, free audience league surface; free entry, test value only | README business section; `/rules`; `/episode/16` |
| **Actually works** | Fresh production no-wallet runs: TAKE episodes 013/015; lucky-case path 016; timeout tick; Magic Action `finalize` ep 021; 390/1440 checks | `/episode/13`, `/episode/15`, `/episode/16`, `/episode/21`; `docs/evidence/prod-*.json`, `docs/evidence/magic-action-episode-21.json` |
| **Trust & clarity** | Base txs vs ER sigs labelled; privacy outsider-read proof; devnet test-value boundaries; no fake badges | `PROOFS.md`, `/proofs`, `/rules` |

## 4. Evidence index

| Artifact | Location |
|---|---|
| Human proof wall | `/proofs` |
| Canonical episode 007 evidence (7 base txs + 16 ER sigs) | `docs/evidence/e2e-core.json`, `apps/web/src/data/proofs.json` |
| Privacy probe on final deployed binary (episode 011) | `docs/evidence/web-flow-and-privacy.json` |
| Production runs 013/015/016 receipts + base signatures | `docs/evidence/prod-episodes.json` |
| Production lucky-case win path (episode 016) | `docs/evidence/prod-lucky-win.json` |
| Local browser E2E re-test (episode 017, 11 tx rows, 0 console errors) | `docs/evidence/local-episode-17-ui-e2e.json` |
| Magic Actions + commit/undelegate run (episode 021, source 1 base receipt + 3 undelegations) | `docs/evidence/magic-action-episode-21.json` |
| Production Vercel Magic Action repeat (episode 022, 2.839s finalize, base tx `5mMnrr48…`, source 1) | `docs/evidence/prod-episode-22-magic-action.json` |
| Final deploy slot + binary SHA-256 | `docs/evidence/final-deploy.json` |
| Rust unit tests (7 passed) | `docs/evidence/unit-tests.txt` |
| Demo film (2:57, voiced + captioned) | `docs/demo/banker-demo.mp4` + `/demo/banker-demo.mp4`; source `video/` |
| Proof index / reproduction | `PROOFS.md` |
| Pilot scope / trust notes | `LIMITS.md` |
| Exact as-built architecture, APIs, deployment fixes | `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` |
| Submission copy/paste + checklist | `docs/04-DELIVERY/SUBMISSION-FINAL.md` |

## 5. Recorded runs

- **Episode 007 (canonical chain E2E):** open → delegates → activate vault check → PER private accounts → VRF deal → 5 offers at live Oracle prices → 6 audience predictions (4 correct) → OPEN cases 1/2/4/5 → TAKE final offer `$10.27` → ER payout + permission flip → public base receipt + 0.05 SOL bonus.
- **Episode 009 (local browser E2E):** embedded burner + faucet; audience prediction round 1; contestant OPEN case 2; next offer; timeout `client_tick` auto-opened case 1; audience prediction round 2; duplicate prediction rejected `6034`; TAKE; result + settled audience page.
- **Episode 011 (final-binary privacy probe):** fresh outsider keypair with its own TEE auth token reads `CaseBook=null`, `PredictionBox=null`, public Episode readable at offer phase; audience predicted OPEN; contestant TAKE `$40.71` + bonus; after finalize both books readable (520 B / 264 B).
- **Episode 013 (production):** fresh Vercel run; burner + faucet; mobile audience prediction; timeout tick auto-open; TAKE `$28.65`; bonus paid; 12 tx rows; settled audience page.
- **Episode 015 (production demo recording):** audience OPEN prediction landed (1 sealed / 1 correct); contestant OPEN → next offer → TAKE `$28.50`; bonus paid; base receipt `5cSoLbNt…`.
- **Episode 016 (production lucky-case path):** lucky case 6 held; cases 1–5 opened across all five offers ($40.31 → $35.98 → $24.30 → $10.56 → $4.83); final non-lucky open triggers outcome 2 / payout kind 2; payout `$3.16` + bonus.
- **Episode 017 (local browser E2E after judge/footer update):** fresh burner; mobile audience prediction; OPEN case 2; round-2 TAKE `$34.90`; ER payout + base receipt + bonus; 11 tx rows, 0 console errors.
- **Episode 021 (Magic Actions live run):** offer `$39.93` → OPEN case 1 → round-2 offer `$31.53` → TAKE. TEE `finalize` paid test USDC, flipped both books public, scheduled `commit_and_undelegate` with post-undelegate `RecordEpisode`; base action tx `B6K1ngJy…` processed all three undelegations and wrote receipt `source 1` + `0.05` SOL bonus. No admin fallback transaction; all three accounts back under program ownership on base.
- **Episode 022 (production Vercel Magic Action repeat):** offer `$39.73` → OPEN case 1 → round-2 offer `$31.38` → TAKE. Production finalize endpoint completed in **2.839s**; base action tx `5mMnrr48…` ran `ProcessUndelegation` ×3 + `RecordEpisode`; receipt source `1`, bonus paid, all three accounts owned by program on base, no admin fallback tx. Evidence: `docs/evidence/prod-episode-22-magic-action.json`.

## 6. Trust notes

- **TEE privacy** is hardware operator trust + PER enforcement, not ZK; the operator admin key cannot edit hidden cases, change the offer formula, make the contestant's move, or pay arbitrary amounts.
- **Base receipt** is written automatically by the post-undelegate Magic Action (`settlement_source = 1`, episode 021), which also undelegates Episode/CaseBook/PredictionBox and pays the 0.05 SOL bonus. `admin_finalize_episode` (`source 4`) is fallback for older episodes/recoveries. ER payout and permission flips are ER signatures confirmed via TEE RPC.
- **Devnet only, free entry, no paid chance, test USDC + devnet SOL bonus have no cash value.** No TV format affiliation.
- Full scope: `LIMITS.md`.

## 7. Submission status

Build and production are live. Owner-only remaining: Build portal login + final submit with real handles; rotate devnet keys after the event. See `docs/04-DELIVERY/SUBMISSION-FINAL.md`.
