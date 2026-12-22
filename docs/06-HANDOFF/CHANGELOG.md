---
doc: changelog
status: final
last_updated: 2026-12-22 05:50 UTC
---

# CHANGELOG

## 2026-12-22 — final polish, live stack expansion, voiced demo film, judge dossier

- **Program:** Anchor 1.2.2 devnet `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` (slot 535682182, hash verified), 7 Rust tests; Private ER/TEE, no-member PER, VRF, Pricing Oracle, eSPL payout, timeout fallback, emergency recovery.
- **Web:** Next.js 16.5 / React 19.3; switched to **Instrument Serif + Instrument Sans + IBM Plex Mono**; rebuilt hero with on-air strip, auto-dealing VRF replay stage (shuffle → six cases → Banker offer loop), 4-step flow chips, demo CTA; added interactive `ShowStory` 4-beat section, real-product gallery, result ceremony ribbon/animated payout/stamp/cases; dark showroom footer; removed old surface credits/labels.
- **Live MagicBlock integrations added:** **Magic Router** (`/api/router`, live `getRoutes` + `getDelegationStatus`, `/judges#live-stack`), **Payments API** (`/api/payments`, live health + HouseVault balance/delegation on devnet-private, `/judges#live-stack`); judge room now prints 8 live integrations with 70/70 public verifier.
- **Judge room & dossier:** `/judges` redesigned clean/premium with live stack panels, copyable verifier commands (`CopyableCommand`), criteria cards, stack table, artifacts, failure-case tests; added `judge/{README,manifest.json,EVIDENCE,ARCHITECTURE,PROMPT}`, updated `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md`, `PROOFS.md`, `LIMITS.md`, `README.md`, submission copy, handoff, state.
- **Demo film:** upgraded to a **97.5s voiced, captioned, scored Remotion film** (`docs/demo/banker-demo.mp4`, `/demo/banker-demo.mp4`); storyboard/script/rebuild in `video/README.md` + `video/script.json`; loudness −14 LUFS / −1 dBTP, 0 black frames, 0 silences >0.6s.
- **Verification:** `scripts/verify/verify-proofs.ts` 70/70; local Playwright E2E ep 017 (`$34.90`) + ep 018 (`$34.81`, new UI, audience 1/1, 0 errors); production pages 1440/390 0 errors/no overflow; Vercel production deployed with video, shots, new fonts, hero, live APIs.
- **Repo cleanup:** removed pre-build spec/diagram/reference folders and old surface credits; added `judge/`, `video/`, `.gitignore` for video build/audio; public repo pushed.
