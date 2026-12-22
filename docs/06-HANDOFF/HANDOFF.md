---
doc: handoff
status: final-build
last_updated: 2026-12-22 00:55 UTC
---

# HANDOFF — BANKER

**State:** build, devnet deploy, production Vercel deploy, proof evidence, and docs complete. Owner must finish Build portal submission (wallet + Telegram/OTP login, team/X handles, final submit) and optionally review the demo video. Hard deadline 2026-12-22 **10:00 UTC**; target submit 08:00–08:30 UTC.

## Live links

- **App:** https://banker-web-beryl.vercel.app
- **Play:** https://banker-web-beryl.vercel.app/play
- **Proofs:** https://banker-web-beryl.vercel.app/proofs
- **Judge room:** https://banker-web-beryl.vercel.app/judges (docs: `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md`)
- **Rules/limits:** https://banker-web-beryl.vercel.app/rules
- **Demo video:** `https://banker-web-beryl.vercel.app/demo/banker-demo.mp4` (file also at `docs/demo/banker-demo.mp4`)
- **Repo:** https://github.com/Abhishek222983101/banker (public, `master`)
- **Program (devnet):** `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`
- **Vercel project:** `abhishek-s-projects-c6c0ff0c/banker-web` (root `apps/web`)
- **Submission draft:** `docs/04-DELIVERY/SUBMISSION-FINAL.md`

## Read first

1. `README.md` — judge-facing front door, live links, what works, cuts, credits.
2. `LIMITS.md` — honest cuts, trust model, devnet/test-value warnings.
3. `PROOFS.md` — proof index and evidence files. `JUDGE-GUIDE.md` / `JUDGE-PROMPT.md` — judge verification room and copy-paste reviewer prompt; run `node --import tsx scripts/verify/verify-proofs.ts` (68/68 checks).
4. `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` — exact shipped architecture, APIs, deployment fixes.
5. `docs/04-DELIVERY/CURRENT-STATE.md`, `DECISIONS.md` (D-012 onward), `OPEN-QUESTIONS.md` resolution log.

## What to do next (owner)

1. **Review demo video** `docs/demo/banker-demo.mp4` (also served from prod). If replacing/editing, keep it honest: real app flows only, no secret/key frames, captions, under ~2 min.
2. **Log into Build portal** (wallet + Telegram/OTP) early. Agent did not attempt because no portal credentials were provided.
3. **Copy final submission fields** from `docs/04-DELIVERY/SUBMISSION-FINAL.md`; fill real X handle, Telegram, team members (only owner knows these — placeholders are marked; do not invent).
4. **Submit** before 08:00–08:30 UTC; capture confirmation screenshot/text into `docs/evidence/`. Hard deadline 10:00 UTC.
5. **After the event:** rotate/abandon the devnet deploy/admin keypair and faucet keypair (the earlier chat-pasted devnet key must not be used for anything real; no key is in git). Rotate test-USDC mint authority too. Keep production alive through judging.

## Verification checklist (already run)

- `anchor build` green; deployed binary hash matches local `target/deploy/banker.so` and onchain dump (`docs/evidence/final-deploy.json`).
- `pnpm --dir apps/web exec tsc --noEmit` green; `pnpm --dir apps/web build` green.
- Local Playwright 1440/390 all pages; zero horizontal overflow at 390 (landing, play, episode result, watch, proofs, rules).
- Local E2E episode 009 covering OPEN, audience predict, timeout tick, duplicate predict 6034, TAKE, finalize.
- Final-binary privacy probe episode 011: outsider caseBook null / predictionBox null while live; readable after finalize; payout + bonus paid. `docs/evidence/web-flow-and-privacy.json`.
- Production E2E episode 013: burner faucet, open, offer, mobile audience predict, timeout auto-open, TAKE `$28.65`, bonus, receipt, 12 tx rows, settled watch. `/api/health` and `/api/episodes/7` 200.
- Production demo episode 015: mobile audience OPEN prediction landed (1 sealed / 1 correct), contestant OPEN -> next offer -> TAKE `$28.50`, base receipt + bonus; recorded 58.2s captioned demo pinned in README/footer. Evidence `docs/evidence/prod-episodes.json`.
- Production lucky-case path episode 016: lucky case 6 held, cases 1–5 opened across five offers, final non-lucky open triggers outcome 2 / payout kind 2, payout `$3.16` + bonus, base receipt; evidence `docs/evidence/prod-lucky-win.json`.
- Local browser E2E episode 017 after judge/footer update: fresh burner, mobile audience prediction, OPEN case 2, `$34.90` TAKE, ER payout + receipt + bonus, 11 tx rows, 0 console errors; `docs/evidence/local-episode-17-ui-e2e.json`.
- Public verifier `node --import tsx scripts/verify/verify-proofs.ts`: **68/68 required checks passed** (no writer/admin key); `/judges`, enhanced dark footer, CopyableCommand cards verified prod 1440/390/900 with 0 errors/overflow.
- HouseVault topped up with test USDC and BonusVault with devnet SOL for demo runs (test value only). House inactive after episodes 013–017; next episode 18. HouseVault/BonusVault topped up for demo runs (test/devnet value only).
- No secrets in git/working tree/client: `.keys/`, `.env*`, `.vercel/`, `.env.local` ignored; verified before commit.

## Known risks / notes

- **Operator-attested settlement:** base receipt is `admin_finalize_episode` (source 4) because Magic Actions cut. ER payout/permission flip is real on TEE. See LIMITS.
- **Vercel runtime pins:** Node 22 + `overrides.rpc-websockets=9.3.0` in `apps/web/package.json`; do not remove without testing production API. Standalone `apps/web/package-lock.json` is generated with npm; pnpm workspace lock also exists at root.
- **Secrets env on Vercel:** `ADMIN_KEYPAIR_JSON`, `FAUCET_KEYPAIR_JSON`, `APP_URL` set in Production only; Preview deployments will not have server keys unless added. Local dev uses ignored files; docs commands for clean clones require keys for chain actions.
- **Signature log:** canonical proof wall episode 007 static; live serverless cross-client ER sigs may be missing after cold start; browser localStorage + result page receipt covers the contestant's own run.
- **Faucet is devnet/demo** and in-memory rate-limited; if the faucet RPC is slow, first move `ensureBurnerFunded` retries.
- **Program old evidence:** episode 007 ran before the final upgrade that removed debug instructions only; episodes 011/013 verify final binary. All settlement behavior unchanged.
- **No Build login test / X-community post / team handles provided.** Owner action required.
- **Do not commit** `.keys/`, `.env*`, `.vercel/`, `.env.local`, or paste private key. Do not rewrite history with secrets (none were committed).
- **Existing docs:** pre-build specs carry AS-BUILT NOTE; authoritative as-built docs win. `PROMPT-LOG.md` untouched as per prior owner rule.

## Key files

```
README.md · LIMITS.md · PROOFS.md · JUDGE-GUIDE.md · JUDGE-PROMPT.md
programs/banker/src/lib.rs
apps/web/src/app/** (incl. judges/) · apps/web/src/components/** · apps/web/src/lib/server/chain.ts
apps/web/src/data/{banker-idl,devnet,proofs,replay}.json
scripts/{ops/setup.ts,e2e/core.ts,e2e/web-evidence.ts,verify/verify-proofs.ts,ops/abort-episode.ts}
config/devnet.json
docs/evidence/{e2e-core,web-flow-and-privacy,setup,final-deploy}.json
docs/04-DELIVERY/{IMPLEMENTATION-AS-BUILT,CURRENT-STATE,SUBMISSION-FINAL,DECISIONS}.md
docs/demo/banker-demo.mp4
```
