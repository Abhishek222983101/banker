# MagicBlock Solana Blitz v11 — BANKER build workspace

Hackathon: **Solana Blitz v11 · Play the Market (Entertainment Finance)**  
Hard deadline: **2026-12-22 10:00 UTC** (15:30 IST). Target submit **08:00–08:30 UTC**.  
Current state: **research + full product docs + 21st plan + diagrams + setup/toolkit + OpenCode mirror complete; BANKER proposed, awaiting owner Q-001 — no app code yet.**

## Start here

1. `docs/00-START-HERE.md` — status, read order, hard rules, what was finished.
2. `docs/01-BUSINESS/IDEA-STRESS-TEST.md` — is BANKER genuinely better? Verdict + weaknesses/kill criteria.
3. **Six documents:** `docs/02-PRODUCT/PRD.md` · `docs/03-SYSTEM/TRD.md` · `docs/02-PRODUCT/APP-FLOW.md` (+ `WORKFLOWS.md`) · `docs/03-SYSTEM/UI-UX-BRIEF.md` (+ `DESIGN-SYSTEM.md`, `LANDING-SPEC.md`) · `docs/03-SYSTEM/DATA-MODEL.md` · `docs/04-DELIVERY/BUILD-PLAN.md`.
4. **Architecture/design/proof:** `docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md` + rendered `docs/03-SYSTEM/diagrams/README.md`; `THREAT-MODEL.md`; `COMPONENTS-21ST.md`; `CANON.md`; `SETUP-AND-TOOLKIT.md`; `04-DELIVERY/SUBMISSION-KIT.md`.
5. **Research bundle:** `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/` — docs 01–14 + `raw/` (toolkit, diagrams, docs/API snapshots, competitor field, playbooks).
6. **Blocking:** `docs/04-DELIVERY/OPEN-QUESTIONS.md` — Q-001 concept; Q-002 repo/X/Telegram/deploy wallet/Build login; Q-003 hosting; Q-004 name/accent/team.
7. Env check: `bash tools/verify-magicblock-env.sh` (read-only); template `.env.example`.

## What is ready

- **Docs:** PRD, TRD, App Flow, UI/UX Brief, Backend Schema/Data Model, Implementation Plan + stress-test, workflows, architecture, threat model, landing spec, design system, 21st plan, submission kit, setup/toolkit.
- **Diagrams:** 10 Mermaid diagrams rendered to `docs/03-SYSTEM/diagrams/` (master, topology, 3 E2E sequences, failure sequence, state machines, journey map, account ER).
- **21st.dev:** 14 BANKER ids fetched 2026-12-21 (library 96; 0 retrievals left today; 5 adapt / 2 spare / 7 rejected-rewritten logged; no key values in docs). Not yet integrated (no app).
- **Claude toolkit in templates:** og `Claude TOOLKIT.md` + 21st prompt + six docs + design refs copied to `raw/toolkit/` and `docs/reference/`; setup guide `docs/03-SYSTEM/SETUP-AND-TOOLKIT.md` / bundle `14-SETUP-AND-CLAUDE-TOOLKIT.md`.
- **OpenCode mirror:** 114 real Claude skills + 3 plugin commands copied to `~/.config/opencode/` (122 skill dirs, 0 missing; 16 commands); project skills MagicBlock `0.5.4` + Solana `solana-dev 2.9.0` in `.agents/.claude/.codex/.opencode`.
- **Stack:** Anchor `1.0.2`, `ephemeral-rollups-sdk = "=0.18.2"` (`anchor/vrf/access-control/crank`), `session-keys = "=3.1.1"`, `hydra-api = "0.2"`, TS SDK `0.18.3` legacy + web3.js ^1.99 + Anchor JS 0.32.1, devnet TEE; see `docs/03-SYSTEM/INTEGRATIONS.md`.
- **Not built:** no app scaffold/code, deploy wallet, program deploy, live URL, tests, proofs, video, submission. Offer curve/caps `[ASSUMED]` not simulated.

## Next action

**Owner:** answer **Q-001** — approve **BANKER** (recommended conditional on P0 hard gates) or choose fallback **Rip & Own** — plus Q-002/Q-003/Q-004 if possible. Then P0.0 setup → P0.2 9-point spike gate → P0.3 simulation/config freeze → P1 program/E2E → P2 no-wallet UI → P3 proof → P4 video/submit by 08:00–08:30 UTC.

If T0 ≈ 21:30 UTC: P0→23:00, P1→02:30, P2→05:30, P3→07:00, P4→08:00–08:30 submit, buffer→10:00 UTC hard deadline. See `docs/04-DELIVERY/BUILD-PLAN.md`.
