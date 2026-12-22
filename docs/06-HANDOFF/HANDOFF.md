---
doc: handoff
status: final
last_updated: 2026-12-22 05:50 UTC
---

# HANDOFF — BANKER

**State:** build, devnet program (Magic Actions + commit_and_undelegate live), Vercel production, judge room, 74/74 public verifier, 97.9s voiced demo film, evidence and docs complete. Owner-only remaining: Build portal login/submit + real handles + post-event key rotation.

## Live

- App: https://banker-web-beryl.vercel.app
- Play: https://banker-web-beryl.vercel.app/play
- Judge room: https://banker-web-beryl.vercel.app/judges
- Proofs: https://banker-web-beryl.vercel.app/proofs
- Rules: https://banker-web-beryl.vercel.app/rules
- Film: https://banker-web-beryl.vercel.app/demo/banker-demo.mp4 (`docs/demo/banker-demo.mp4`, 97.9s, voiced + captioned + scored)
- Repo: https://github.com/Abhishek222983101/banker
- Program devnet: `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` (slot `535770992`, hash `b77cef8b782f9408…`)
- Submission copy: `docs/04-DELIVERY/SUBMISSION-FINAL.md`

## Read first

1. `judge/README.md` — judge/agent dossier (README, manifest.json, EVIDENCE.md, ARCHITECTURE.md, PROMPT.md in `judge/`).
2. `README.md`, `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md`, `PROOFS.md`, `LIMITS.md`.
3. `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md`, `CURRENT-STATE.md`, `SUBMISSION-FINAL.md`.
4. `video/README.md` — storyboard, voiceover script, audio/score, rebuild.

## Owner next actions

1. Review 97.9s demo film; if replacing/upload elsewhere keep real product flows, voice/captions, no secrets.
2. Log into Build portal (wallet + Telegram/OTP); copy fields from `docs/04-DELIVERY/SUBMISSION-FINAL.md`; fill real X/Telegram/team handles; submit; save confirmation.
3. Rotate devnet admin/faucet/mint keys after event. The extra 13 SOL key pasted in chat was never stored/spent; rotate it.
4. Keep prod alive for judging.

## Verified

- Public verifier `node --import tsx scripts/verify/verify-proofs.ts`: **74/74 required checks** (no admin key/writes): onchain program bytes hash, House constants, base txs + base receipts 7/11/13/15/16/17, privacy JSON, episode 021 Magic Action base tx + source-1 receipt + three undelegated accounts, lucky path, demo film hashes, offer vectors, Rust capture, production health, Magic Router `/api/router`, Payments API `/api/payments`.
- `cargo test`: 7/7; `tsc --noEmit`; `next build`; Vercel prod build green.
- Local Playwright E2E ep 017 and ep 018 (new hero/story/font): fresh burner, mobile audience prediction 1/1, OPEN case, next offer, TAKE, ER payout + base receipt + bonus, 0 console errors; 390/900/1440 no overflow.
- Production pages checked: `/`, `/judges`, `/proofs`, `/rules`, `/play`, `/episode/17` (desktop/mobile, 0 console errors, no overflow); `/api/router` + `/api/payments` live.
- HouseVault/BonusVault funded for demos; House inactive after episode 022; next episode 023. Episodes 021 (local) and 022 (production Vercel, 2.839s) verified Magic Action base receipt (source 1) + three undelegations.

## Notes

- Vercel runtime pinned Node 22 + `rpc-websockets@9.3.0`; standalone `apps/web/package-lock.json`; secrets in Production env only.
- No secrets committed/logged; `.keys/`, `.env*`, `.vercel/` ignored. Extra 13 SOL key untouched/exposed — rotate after event.
- Do not edit `docs/05-SESSIONS/PROMPT-LOG.md` / old session logs (removed from current docs tree).
- Key files: `programs/banker/src/lib.rs`, `apps/web/src/**`, `scripts/{e2e,ops,verify}/**`, `video/**`, `judge/**`, `docs/{evidence,demo}/**`.
