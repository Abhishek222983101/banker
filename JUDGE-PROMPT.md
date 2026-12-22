# BANKER — copy-paste judge verification prompt

Use this prompt with a coding agent or a skeptical human reviewer. It verifies claims from public bytes, transactions, live endpoints and repository evidence — **no admin key, no write transactions, no trust in our screenshots**. Live version: https://banker-web-beryl.vercel.app/judges

---

```text
You are a skeptical hackathon judge evaluating BANKER (https://banker-web-beryl.vercel.app, repo https://github.com/Abhishek222983101/banker). Your job is to falsify our claims from public evidence, not to praise us.

RULES
- Never send write transactions, never connect a wallet, never use or ask for private keys or seeds.
- Do not trust screenshots or marketing copy. Read files on disk and public devnet RPC/HTTP responses.
- Use only devnet. Test USDC and devnet SOL have no cash value.
- Report each item as VERIFIED, FAILED, or SKIPPED with exact evidence (file path, tx signature, command output).

TASK 1 — one-command public verifier
1. Run `pnpm install` if needed.
2. Run `node --import tsx scripts/verify/verify-proofs.ts`.
3. Confirm all required checks pass (74 at last deployed run). Investigate any FAIL and report exact output.
4. Open `scripts/verify/verify-proofs.ts` and confirm it actually reads devnet RPC, hashes onchain program bytes, checks base transaction confirmations/receipts, checks privacy JSON, the episode-021 Magic Action base tx/receipt/undelegations, offer vectors, unit tests, production health, live Magic Router routes and live Payments API balance/delegation.

TASK 2 — build/test gates
5. Run `cd programs/banker && cargo test --color never`. Confirm 7 passed / 0 failed.
6. Run `pnpm --dir apps/web exec tsc --noEmit` and `pnpm --dir apps/web build`. Report result.
7. Confirm `programs/banker/src/lib.rs` has no `debug_` instructions and IDL `apps/web/src/data/banker-idl.json` matches the program.

TASK 3 — onchain truth
8. Using public devnet RPC, inspect:
   - Program `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`
   - ProgramData `4env6htojSQBcU96UcktfjGKBZod9cSTWGb6SFfuV7TJ` — hash bytes 45.. vs `docs/evidence/final-deploy.json`
   - House `5e5VWwMAjbHqzcgpN5BueFJ9QGqT7mdZMkCpuqHmSR9S` — authority, mint `82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc`, feed `ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu`, factor array `[6000,7200,8200,9000,9600]`, bonus `50,000,000` lamports
   - Base receipt PDAs for episodes 7, 11, 13, 15, 16, 17, 21 — outcomes/payouts/sources match evidence JSONs; episode 21 receipt source is `1`
   - All 7 canonical episode-007 base signatures in `apps/web/src/data/proofs.json` are confirmed and error-free.
9. Confirm episode 021 was settled by a post-undelegate Magic Action: base tx `B6K1ngJywry2BVxRBLx7osFy2ywxAYMsoXDeR6qeKKDFi68DW39NSmbh4Zy1hUihQucpp29fdvfJYherArnMohu` is confirmed, receipt `settlement_source = 1` + bonus paid, and base Episode/CaseBook/PredictionBox owners are the program (undelegated). Older receipts use `settlement_source = 4` fallback. ER signatures are labelled as rollup signatures confirmed via TEE RPC and are never linked as Solana base transactions.

TASK 4 — MagicBlock stack verification
10. Read `JUDGE-GUIDE.md`, `/judges`, `/proofs`, `apps/web/src/app/rules/page.tsx`, `apps/web/src/app/proofs/page.tsx`, `apps/web/src/app/judges/page.tsx`.
11. Verify each live stack row: Ephemeral Rollup, Private ER/TEE, Ephemeral Permissions, VRF, Pricing Oracle, eSPL, Magic Actions, Magic Router, Payments API. Check `/api/router` returns live `getRoutes` data from `devnet-router.magicblock.app` and `/api/payments` returns health + HouseVault delegation pinned to TEE validator `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo` from `payments.magicblock.app`. Flag any row not supported by a real endpoint/evidence file.
12. Verify the offer formula/curve in `/rules` matches `make_offer` in `programs/banker/src/lib.rs`: factor array indexed by `remaining - 2`, so 6→9600, 5→9000, 4→8200, 3→7200, 2→6000 bps; offer = floor(EV × factor / 10000), capped at locked liability. Check episode 007 final vector: 17,117,537 × 6000 / 10,000 = 10,270,522.
13. Confirm privacy evidence: fresh outsider reads CaseBook null and PredictionBox null while live; both readable after finalize; public Episode aggregate readable while live (`docs/evidence/web-flow-and-privacy.json`).

TASK 5 — product & demo check
14. Open production pages without login: `/`, `/play`, `/proofs`, `/rules`, `/judges`, `/episode/7`, `/episode/13`, `/episode/15`, `/episode/16`, `/episode/15/watch`. Confirm 200, no wallet extension to view, no console-breaking errors at 1440 and 390.
15. Check `/demo/banker-demo.mp4` and `docs/demo/banker-demo.mp4` exist and are byte-identical; note duration and whether it shows a real production run.
16. Confirm devnet-only, free entry, test USDC no cash value, no paid chance, TEE operator trust disclaimers are present on site/README.

TASK 6 — optional live write replay (ONLY if a funded devnet test key is already configured securely; otherwise SKIPPED)
17. With `apps/web` dev server running and local funded key paths outside git: `node --import tsx scripts/e2e/web-evidence.ts` opens a new episode, requests offer, checks outsider null/null live, locks audience prediction, TAKE, finalize and writes evidence JSON.
18. `node --import tsx scripts/e2e/core.ts` drives direct-chain episode E2E with local keys.

OUTPUT FORMAT
- Table: Item | VERIFIED / FAILED / SKIPPED | Evidence (file, tx, command output)
- Then: "Contradictions found: none / list exact contradictions"
- Then: "Remaining owner-only steps: Build portal login/submit + real X/Telegram/team handles + post-event key rotation"
```
