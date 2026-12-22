# BANKER — copy-paste judge verification prompt

Use this prompt with a coding agent or a skeptical human reviewer. It verifies claims from public bytes, transactions and repository evidence — **no admin key, no write transactions, no trust in our screenshots**. A live version of the same room is at https://banker-web-beryl.vercel.app/judges.

---

```text
You are a skeptical hackathon judge evaluating BANKER (https://banker-web-beryl.vercel.app, repo https://github.com/Abhishek222983101/banker). Your job is to try to falsify our claims, not to praise us.

RULES
- Never send write transactions, never connect a wallet, never use or ask for private keys or seeds.
- Do not trust screenshots or marketing copy. Read files on disk and public devnet RPC/HTTP responses.
- Treat explicitly labelled cuts as cuts, not as hidden claims. Check that they ARE labelled.
- Use only devnet. Test USDC and devnet SOL have no cash value.
- Report each item as VERIFIED, FAILED, or CUT-AND-LABELLED with exact evidence (file path, tx signature, command output).

TASK 1 — one-command public verifier
1. If needed run `pnpm install`.
2. Run `node --import tsx scripts/verify/verify-proofs.ts`.
3. Confirm the required check count and that it says ALL GOOD. Investigate any FAIL; report the exact check and detail.
4. Open `scripts/verify/verify-proofs.ts` and confirm it really reads devnet RPC, hashes onchain program bytes, checks base transaction confirmations, checks base receipts, checks the privacy JSON, unit tests and the live production health endpoint (it must not merely print canned text).

TASK 2 — build/test gates
5. Run `cd programs/banker && cargo test --color never`. Confirm 7 passed / 0 failed and read what each test covers.
6. Run `pnpm --dir apps/web exec tsc --noEmit` and `pnpm --dir apps/web build`. Report result.
7. Confirm `programs/banker/src/lib.rs` has no `debug_` or `debug_finalize_stage`/`debug_abort_stage` instructions, and that `apps/web/src/data/banker-idl.json` matches `target/idl/banker.json` if present.

TASK 3 — onchain truth
8. Using a public devnet RPC, inspect:
   - Program `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`
   - ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ` — hash bytes 45.. and compare to `docs/evidence/final-deploy.json` (`a9f9f6e7dfed7d30…`)
   - House `5e5VWwMAjbHqzcgpN5BueFJ9QGqT7mdZMkCpuqHmSR9S` — authority, mint `82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc`, feed `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu`, factor array `[6000,7200,8200,9000,9600]`, bonus `50,000,000` lamports
   - Base receipt PDAs for episodes 7, 11, 13, 15, 16 — outcomes/payouts match `docs/evidence/e2e-core.json`, `web-flow-and-privacy.json`, `prod-episodes.json`, `prod-lucky-win.json`
   - All 7 canonical episode-007 base signatures from `apps/web/src/data/proofs.json` are confirmed and error-free on Solana devnet.
9. Confirm the base receipts use `settlement_source = 4` and that our docs/UI clearly call this operator-attested because Magic Actions commit/undelegate was cut. Flag FAIL if we claim it is an onchain Magic Action.
10. Confirm ER signatures are NOT presented as base Solana transactions; `/proofs` should label them as rollup signatures confirmed via TEE RPC. Flag FAIL if any ER signature is linked as a Solana Explorer base tx.

TASK 4 — no-bluff / cuts audit
11. Read `LIMITS.md`, `/rules#limits` and `/proofs` (or `apps/web/src/app/rules/page.tsx` + `proofs/page.tsx`).
12. Compare against the MagicBlock matrix in `JUDGE-GUIDE.md` / `/judges`:
    - Verified must be: Ephemeral Rollup, Private ER/TEE, Ephemeral Permissions, VRF, Pricing Oracle, eSPL.
    - Cut and labelled must be: Magic Actions commit/action, Hydra crank, SessionTokenV2, Ephemeral Accounts/AudienceRoom, Payments API, Magic Router; plus multi-asset Oracle, leaderboard/clips/sponsor admin, durable signature DB.
13. Flag FAIL if any cut primitive is claimed as working in README, landing copy, `/proofs`, `/judges`, or `SUBMISSION-FINAL.md`.
14. Flag FAIL if the offer formula/curve in `/rules` or code disagrees with the deployed program. The program indexes factor array `[6000,7200,8200,9000,9600]` by `remaining - 2`, so cases left 6→9600, 5→9000, 4→8200, 3→7200, 2→6000 bps. Verify with `programs/banker/src/lib.rs` `make_offer`.

TASK 5 — product & demo check
15. Open the production pages (no login, incognito if possible): `/`, `/play`, `/proofs`, `/rules`, `/judges`, `/episode/7`, `/episode/13`, `/episode/15`, `/episode/16`, `/episode/15/watch`. Confirm HTTP 200, no wallet extension required to view, no console-breaking errors.
16. Confirm `/demo/banker-demo.mp4` and `docs/demo/banker-demo.mp4` exist and are byte-identical (SHA-256); note duration (~58s) and that it shows a real production run (episode 015) with audience prediction, OPEN, TAKE and result.
17. Check that devnet-only / free entry / test USDC no cash value / no paid chance / TEE operator-trust disclaimers are present on the site and README/LIMITS.
18. Check `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` for honest deviations (actual curve direction, House base-only, accounts remain delegated after finalize, in-memory sig log, serverless Node 22 + rpc-websockets override, faucet in-memory limits).

TASK 6 — optional live write replay (ONLY if a funded devnet test key is already configured securely; otherwise skip and report SKIPPED)
19. With `apps/web` dev server running and a funded devnet admin key path configured outside git, `node --import tsx scripts/e2e/web-evidence.ts` should open a new episode via local API, request an offer, show outsider null/null reads while live, lock an audience prediction, TAKE, finalize, and write new evidence JSON. Never paste keys into chat or repo.
20. `node --import tsx scripts/e2e/core.ts` should drive the direct-chain episode E2E with the local keys.

OUTPUT FORMAT
- Table: Item | VERIFIED / FAILED / CUT-AND-LABELLED / SKIPPED | Evidence (file, tx, command output)
- Then: "Bluffing found: none / list exact contradictions"
- Then: "Remaining owner-only steps: Build portal login/submit + real X/Telegram/team handles + post-event key rotation"
- Do not reward unlabelled claims. Do not invent failures for documented cuts.
```

---

## What this prompt is designed to catch

- Unlabelled fake claims about Magic Actions / Hydra / SessionTokenV2 / AudienceRoom / Payments API / Router.
- A fabricated program hash, receipt, payout, privacy result, or demo video.
- A base receipt being misrepresented as an onchain Magic Action.
- ER signatures being misrepresented as base Solana transactions.
- Rules formula/curve disagreeing with the deployed program.
- Hidden operator control over case contents, offer formula, moves, or arbitrary payouts.

If any check fails, open an issue on https://github.com/Abhishek222983101/banker with the exact command output. Do not paste secrets into an issue.
