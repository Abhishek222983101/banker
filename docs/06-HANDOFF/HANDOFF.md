---
doc: handoff
status: filled
last_updated: 2026-12-21 21:10 UTC
---

# HANDOFF

**State:** full research + product docs + 21st plan + diagrams + setup/toolkit + OpenCode mirror complete; **idea lock pending Q-001**; **no app code/scaffold/deploy/proof/video/submission yet.**

## Read first
1. `docs/00-START-HERE.md` (status/read order/current facts).
2. `docs/01-BUSINESS/IDEA-STRESS-TEST.md` — honest verdict: BANKER has highest ceiling, highest execution variance; build conditional on P0 hard gates; pivot Rip & Own if hard gates fail.
3. `docs/02-PRODUCT/PRD.md` + `03-SYSTEM/SYSTEM-ARCHITECTURE.md` + `04-DELIVERY/BUILD-PLAN.md` §P0 only when starting build.
4. `docs/03-SYSTEM/SETUP-AND-TOOLKIT.md` — machine state, toolkit, 21st quota, OpenCode mirror; `docs/03-SYSTEM/CANON.md` — names/seeds/addresses (pending ones clearly marked).
5. Research bundle `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/README.md` (docs 10–14; raw toolkit/diagrams).

## Next 5 actions (blocked on owner Q-001)
1. **Owner answers Q-001** (recommended: BUILD BANKER) + Q-002 (GitHub/X/Telegram/deploy wallet/Build login), Q-003 (hosting), Q-004 (name/accent/team). If "just build", use defaults documented in OPEN-QUESTIONS §Defaults.
2. **P0.0–P0.1:** check env (`bash tools/verify-magicblock-env.sh`), set repo-local git author, create public repo/scaffold, fund devnet deploy wallet, hello-world deploy, Vercel import URL, verify Build login.
3. **P0.2:** run the 9-point devnet/TEE spike gate (hard gates 1–5: delegation/ER write, PER no-member hidden + program read, VRF ER request/callback, Oracle on TEE, eSPL/token HouseVault transfer; stretch 6–9 Hydra, Magic Action, SessionTokenV2, Ephemeral Account; plus Payments/Router). Record signatures in `docs/evidence/spikes/` + `proofs.json`. **Pivot to Rip & Own if hard gates fail after ~2.5h.**
4. **P0.3:** run offer/case simulation 10k, tune/freeze config constants, update CANON/README/rules; confirm Q-005/Q-006/Q-007/Q-009.
5. **P1→P4 per BUILD-PLAN (T0-relative 10.5h to target 08:00–08:30 UTC):** program vertical slice + devnet E2E → no-wallet stage UI (390/1440) → proof/hardening → 60–90s video + README + submit early.

## What exists
- Docs/notebook (listed in START-HERE); 10 rendered diagrams; reference copies.
- 21st library: 14 BANKER ids fetched (96 total cached; 0 retrievals left today; 5 adapt/2 spare/7 rejected logged).
- OpenCode: 114 Claude skills mirrored (122 dirs, 0 missing), 3 plugin commands + 13 pre-existing commands; project skills in `.agents/.claude/.codex/.opencode`.
- Bundle `raw/toolkit/` + `14-SETUP-AND-CLAUDE-TOOLKIT.md`; workspace `docs/reference/`.

## Not done / risks
- **No app code, app scaffold, program deploy, live URL, proof, video, submission.** Offer curve/caps/bonus are `[ASSUMED]`, not simulated. SDK API names/eSPL HouseVault/TEE flow/multi-asset feeds/Payments API eligibility unverified (P0). No deploy wallet/funds; no GitHub repo/host/Build login confirmed.
- Deadline **2026-12-22 10:00 UTC**; ~12h50 at handoff; target submit 08:00–08:30 UTC. Owner decision burns the buffer.
- BANKER high ambition/high integration risk; TEE privacy = operator trust, not ZK; devnet test USDC only; no paid chance; original branding.
- Do not leak keys; don't commit with existing college email; don't edit `PROMPT-LOG.md`; don't fake proof/privacy/timestamps. 21st licences not shown by CLI — check source pages before publishing and add attribution links.
- If owner picks Rip & Own: rewrite PRD/TRD/UI/BUILD-PLAN for fallback; reuse Bunker shell skills, vault/ER/VRF/Oracle patterns; do not reuse BANKER-specific account model blindly.
