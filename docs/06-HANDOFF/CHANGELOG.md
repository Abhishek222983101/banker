---
doc: changelog
status: final
last_updated: 2026-12-22 05:50 UTC
---

# CHANGELOG

## 2026-12-22 · Landing page and README for judges

* Landing page: a background for each section, a playable warm up game, quest stamps and pictures for the rule and the three MagicBlock jobs.
* Hero replay now shows the recorded SOL price and the value of the cases still closed.
* README: MagicBlock proof first, step by step judge test, animated banner, architecture and recordings.

## 2026-12-22 — new 2:57 pitch film

- Replaced the 98s film with a 2:57 pitch: why MagicBlock, problem and market, a real show (episode 023) and its Solana transaction, proof, next steps.
- Episode 023 settled through the Magic Action: tx `53pRPmcRppmLzM8Tr3SpTc3hFi8SJAeEqyXmEmwkjHi2xuc4P6EcpooUycvwkGjoL77dkPSKxzZ2dpYZFVLx4nNe`.
- Archive footage: *The Story of Television* (1956), Prelinger Archives, public domain.

## 2026-12-22 — final polish, live stack expansion, voiced demo film, judge dossier

- **Program:** Anchor 1.2.2 devnet `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` (slot 535770992, hash verified), 7 Rust tests; Private ER/TEE, no-member PER, VRF, Pricing Oracle, eSPL payout, timeout fallback, emergency recovery. Finalize now flushes mutated Episode data, schedules `MagicIntentBundleBuilder::commit_and_undelegate` for Episode/CaseBook/PredictionBox with a post-undelegate `record_episode` Magic Action bound to the action-authority PDA; base tx undelegates all three accounts + writes receipt source 1 + pays 0.05 SOL bonus. `admin_finalize_episode` source 4 remains fallback.
- **Web:** Next.js 16.5 / React 19.3; switched to **Instrument Serif + Instrument Sans + IBM Plex Mono**; rebuilt hero with on-air strip, auto-dealing VRF replay stage (shuffle → six cases → Banker offer loop), 4-step flow chips, demo CTA; added interactive `ShowStory` 4-beat section, real-product gallery, result ceremony ribbon/animated payout/stamp/cases; dark showroom footer; removed old surface credits/labels.
- **Live MagicBlock integrations:** **Magic Actions** (`commit_and_undelegate` + post-undelegate receipt action, verified in episode 021 with base action tx `B6K1ngJy…`, source-1 receipt, 3 undelegations; evidence `docs/evidence/magic-action-episode-21.json`), **Magic Router** (`/api/router`, live `getRoutes` + `getDelegationStatus`, `/judges#live-stack`), **Payments API** (`/api/payments`, live health + HouseVault balance/delegation on devnet-private, `/judges#live-stack`); judge room now prints 9 live integrations with 74/74 public verifier.
- **Judge room & dossier:** `/judges` redesigned clean/premium with live stack panels, copyable verifier commands (`CopyableCommand`), criteria cards, stack table, artifacts, failure-case tests; added `judge/{README,manifest.json,EVIDENCE,ARCHITECTURE,PROMPT}`, updated `JUDGE-GUIDE.md`, `JUDGE-PROMPT.md`, `PROOFS.md`, `LIMITS.md`, `README.md`, submission copy, handoff, state.
- **Demo film:** upgraded to a **97.9s voiced, captioned, scored Remotion film** (`docs/demo/banker-demo.mp4`, `/demo/banker-demo.mp4`); storyboard/script/rebuild in `video/README.md` + `video/script.json`; loudness −14 LUFS / −1 dBTP, 0 black frames, 0 silences >0.6s.
- **Verification:** `scripts/verify/verify-proofs.ts` 74/74; production Vercel E2E ep 022 Magic Action repeat (`$31.38`, finalize 2.839s, source 1, 3 undelegations, no fallback; `docs/evidence/prod-episode-22-magic-action.json`); local Playwright E2E ep 017 (`$34.90`) + ep 018 (`$34.81`, new UI, audience 1/1, 0 errors); production pages 1440/390 0 errors/no overflow; Vercel production deployed with video, shots, new fonts, hero, live APIs.
- **Repo cleanup:** removed pre-build spec/diagram/reference folders and old surface credits; added `judge/`, `video/`, `.gitignore` for video build/audio; public repo pushed.
