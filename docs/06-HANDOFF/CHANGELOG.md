---
doc: changelog
status: filled
last_updated: 2026-12-21 18:40 UTC
---

# CHANGELOG

## 2026-12-22 02:15 UTC — judge verification room, public proof verifier, reviewer prompt + showroom footer

- Added `/judges` page ("Inspect the show.") with stat cards, one-command verification panel (`CopyableCommand` copy buttons), no-bluff clause, six criteria cards, honest MagicBlock integration matrix (6 verified / 6 cut), artifact links, failure-case tests, CTA; responsive cards at mobile; added Judges to header nav and links from landing/proofs/README/footer.
- Added root `JUDGE-GUIDE.md` and `JUDGE-PROMPT.md` (copy-paste skeptical judge prompt); added public verifier `scripts/verify/verify-proofs.ts` + `pnpm verify:proofs`; verifier passes **68/68 required checks** (onchain program hash, House constants, base tx/receipt checks for episodes 7/11/13/15/16/17, privacy JSON, demo video hashes, offer vectors, Rust tests, prod health). Removed unused broken scaffold scripts from root `package.json`.
- Redesigned footer into dark baize showroom shell: brand/CTA/title, Play + Judge guide + 58s demo actions, Show/Verify/Build columns, status strip with program/slot/tests, legal/credits, oversized BANKER wordmark; fixed job-list inline flow and mobile matrix card layout; stacked command cards.
- Re-tested end-to-end: local browser episode 017 (fresh burner, mobile audience prediction 1/1, OPEN case 2, TAKE `$34.90`, ER payout + base receipt + bonus, 11 tx rows, 0 errors; evidence `local-episode-17-ui-e2e.json`), production pages `/`, `/judges`, `/proofs`, `/rules`, `/play`, `/episode/17` at 1440/390 with 0 console errors and no overflow, `/judges` at 900w. Redeployed production; docs/state sync updated.

## 2026-12-22 00:55 UTC — BANKER built, deployed, proven (final build entry)

- **Program:** Anchor 1.2.2 program `programs/banker/src/lib.rs` implemented and deployed devnet at `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX` (slot 535682182). Accounts: base House/BonusVault; TEE Episode/CaseBook/PredictionBox; base EpisodeReceipt. Private ER/TEE, no-member PER, VRF, Pricing Oracle, eSPL payout, permissionless client_tick, emergency cancel. Debug instructions removed before final deploy; binary hash verified against onchain dump.
- **Devnet setup:** test-USDC mint, House/HouseVault/BonusVault, config in `config/devnet.json`; HouseVault and BonusVault topped up for demo runs.
- **Web app (`apps/web`):** Next 16.5.0 + React 19.3.1 Bunker-family daylight shell + baize/brass stage. Pages: `/`, `/play`, `/episode/[id]`, `/episode/[id]/watch`, `/proofs`, `/rules`. API: health/current/session/faucet/episodes/advance/choice/predict/finalize. Embedded burner HttpOnly cookie + devnet faucet, TEE auth, server orchestration, retry-safe auto drive, localStorage signature cache, friendly error mapping. Adapted 4 21st components (OfferTicker, HoldButton, ReceiptStamp, TicketCard) with README attribution.
- **Evidence:** episode 007 full base+ER proof; (`docs/evidence/e2e-core.json`); raw privacy + web-flow probe on final binary episode 011 (`docs/evidence/web-flow-and-privacy.json`: outsider CaseBook null / PredictionBox null while live, readable after finalize; payout $40.71 + bonus); final-deploy hash/slot JSON (`docs/evidence/final-deploy.json`). Local episode 009 browser E2E tested OPEN, predictions, duplicate 6034, timeout tick, TAKE, finalize. Production episode 013 Vercel E2E tested full flow incl. audience mobile + timeout tick + payout $28.65 + 12 tx rows.
- **Production deploy:** Vercel `banker-web` at `https://banker-web-beryl.vercel.app`; Node 22 + `rpc-websockets` 9.3.0 override + standalone npm lock generated for `apps/web`; Production env secrets set server-side only; repo GitHub connected.
- **Docs:** added `README.md`, `LIMITS.md`, `PROOFS.md`, `IMPLEMENTATION-AS-BUILT.md`, `SUBMISSION-FINAL.md`; rewrote CURRENT-STATE/HANDOFF; appended DECISIONS D-012..D-017 and OPEN-QUESTIONS resolution; added AS-BUILT NOTE to pre-build spec docs; corrected deployed curve in PRD/DATA-MODEL/LANDING-SPEC; `/rules` and `/proofs` match deployed code.
- **Cuts recorded:** Magic Actions commit/undelegate (operator-attested base receipt), Hydra crank (client_tick fallback), SessionTokenV2 (embedded burner), Ephemeral AudienceRoom (shared TEE PredictionBox), Payments API/Router (free direct RPC), multi-asset Oracle, leaderboard/clips/sponsor admin, durable signature DB. TEE operator trust and devnet/no-cash-value stated everywhere. Build portal submission/video/owner handles remain owner-side.

## 2026-12-21 21:10 UTC — docs, 21st plan, diagrams, toolkit, OpenCode mirror
- Added full product-grade docs: `01-BUSINESS/IDEA-STRESS-TEST.md`; six documents `PRD`, `TRD`, `APP-FLOW`/`WORKFLOWS`, `UI-UX-BRIEF`/`DESIGN-SYSTEM`/`LANDING-SPEC`, `DATA-MODEL`, `BUILD-PLAN`; supporting `SYSTEM-ARCHITECTURE`, `THREAT-MODEL`, `COMPONENTS-21ST`, `SUBMISSION-KIT`, `CANON`, `SETUP-AND-TOOLKIT`.
- Rendered 10 Mermaid diagrams (SVG/PNG/MMD) in `docs/03-SYSTEM/diagrams/`; copied to bundle `raw/diagrams/`.
- Fetched 14/14 21st components (library 96; all keys 0 left today; 5 adapt, 2 spare, 7 rejected/rewritten logged); components not yet integrated (no app).
- Copied og Claude toolkit + 21st prompt + six-docs templates + design references into bundle `raw/toolkit/` and workspace `docs/reference/`; added `14-SETUP-AND-CLAUDE-TOOLKIT.md` and setup guide.
- Mirrored 114 real Claude skills + 3 plugin commands to OpenCode (122 skill dirs, 0 missing; 16 commands); plugin hooks/agents not activated (documented).
- Updated `.env.example` for BANKER names; state/START-HERE/CURRENT-STATE/DECISIONS/OPEN-QUESTIONS/HANDOFF/SCENARIOS. No app code/user-visible app yet.

## 2026-12-21 19:40 UTC — deep research round 2 + BANKER concept
- Added research docs 10–13: competitor intelligence (92 V11 repos + 20 profiles + bias analysis), playbook synthesis, 12-concept ambition search, BANKER architecture/build plan.
- Added raw playbook/ambition/Notion captures + Bankroll source snapshot.
- Updated workspace docs/state/README/AGENTS to `concept-decision-banker`, updated HACKATHON-RESEARCH-INDEX.
- No user-visible app yet.

## 2026-12-21 — research + workspace setup
- Added research bundle `magicblock-blitz-v11` under Documents/templates (9 docs + raw evidence).
- Created build workspace context kit; installed MagicBlock + Solana skills project-wide.
- Added `.env.example`, `tools/verify-magicblock-env.sh`, research pointer; filled event/stack/open-questions/decisions/current-state.
- No user-visible app yet.
