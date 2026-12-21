---
doc: start-here
status: filled
last_updated: 2026-12-21 21:10 UTC
---
# MagicBlock Blitz v11: start here

> Solana Blitz v11 (Play the Market / Entertainment Finance) on MagicBlock's stack. Deadline **2026-12-22 10:00 UTC**. **Primary concept: BANKER — a live onchain game show using every MagicBlock primitive.** Full product-grade docs + 21st plan + diagrams + setup/toolkit + OpenCode mirror are complete. **Awaiting owner confirmation Q-001; no app code yet.**

## Current state (2026-12-21 21:10 UTC)

| | |
|---|---|
| Stage | `docs-complete-awaiting-Q001` — six documents + architecture/design/threat/proof/submission docs + 21st + setup done; no app scaffold |
| Next | **Owner answers Q-001: build BANKER (recommended) or fallback Rip & Own.** Then P0.0 owner setup → P0.2 9-point spike gate |
| Blocking questions | Q-001 concept; Q-002 Build login/GitHub/X/Telegram/deploy wallet; Q-003 hosting; Q-004 final name/emerald accent/team handles; Q-005 config constants |
| Live link | none |
| Deadline | 2026-12-22 10:00 UTC — target submit **08:00–08:30 UTC** |
| Time left at last update | ~12 h 50 min to deadline (~10 h 50 min to target) |
| Docs verdict | `01-BUSINESS/IDEA-STRESS-TEST.md` — strongest ceiling, highest execution variance; build only if P0 hard gates pass; pivot Rip & Own if not |

## Read in this order

1. **This file** → `state.json` → `04-DELIVERY/CURRENT-STATE.md` → `04-DELIVERY/OPEN-QUESTIONS.md` → `04-DELIVERY/DECISIONS.md`.
2. **Verdict:** `01-BUSINESS/IDEA-STRESS-TEST.md` (is BANKER genuinely better?).
3. **Six documents:** `02-PRODUCT/PRD.md` → `03-SYSTEM/TRD.md` → `02-PRODUCT/APP-FLOW.md` (+ `WORKFLOWS.md`) → `03-SYSTEM/UI-UX-BRIEF.md` + `DESIGN-SYSTEM.md` + `LANDING-SPEC.md` → `03-SYSTEM/DATA-MODEL.md` → `04-DELIVERY/BUILD-PLAN.md`.
4. **Architecture/proof/risk:** `03-SYSTEM/SYSTEM-ARCHITECTURE.md` (+ `diagrams/README.md` rendered diagrams), `CANON.md`, `INTEGRATIONS.md`, `THREAT-MODEL.md`, `COMPONENTS-21ST.md`, `SETUP-AND-TOOLKIT.md`, `04-DELIVERY/SUBMISSION-KIT.md`.
5. **Research bundle (evidence):** `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/README.md` → `10` competitor intel, `11` playbook, `12` concept scoring, `13` BANKER architecture, `14` setup/toolkit copy. Raw in `raw/`, including `raw/toolkit/Claude-TOOLKIT-og.md`, `raw/diagrams/`.
6. **Only current build phase every coding session:** `04-DELIVERY/BUILD-PLAN.md` §P0/P1/P2/P3/P4. Read others only when needed; search with `rg`/`graft ask` instead of loading whole files.

## What was finished this round

- **Docs (all under `docs/`):**
  - `01-BUSINESS/IDEA-STRESS-TEST.md` — weighted 11-project comparison, verdict, weaknesses/kill criteria, competitive objections.
  - `02-PRODUCT/PRD.md`, `02-PRODUCT/WORKFLOWS.md`, `02-PRODUCT/APP-FLOW.md` — frozen-if-approved rules, fairness invariants, AC-01…AC-18, journeys, screens S-01…S-10, action states.
  - `03-SYSTEM/TRD.md`, `DATA-MODEL.md`, `SYSTEM-ARCHITECTURE.md`, `THREAT-MODEL.md`, `CANON.md` — stack pins, schemas/invariants, architecture/authority/routing, threat register TH-01…TH-36, names/PDA seeds/env.
  - `03-SYSTEM/UI-UX-BRIEF.md`, `DESIGN-SYSTEM.md`, `LANDING-SPEC.md`, `COMPONENTS-21ST.md` — Bunker-family shell + emerald/baize/brass stage, tokens/contrast/type/motion/a11y, 11-section landing with copy, 21st fetch verdicts.
  - `04-DELIVERY/BUILD-PLAN.md`, `SUBMISSION-KIT.md` — T0-relative 10.5h plan to 08:00–08:30 UTC submit, phase/subphase gates, cut lines, demo/README/submission kit, deadline runbook.
  - `03-SYSTEM/SETUP-AND-TOOLKIT.md`, `docs/reference/*` — machine setup guide, toolkit use, mirror log, copies of og Claude toolkit + 21st prompt + six docs + design system references.
- **Diagrams:** 10 Mermaid diagrams validated/rendered (6+ SVG/PNG/MMD sets in `docs/03-SYSTEM/diagrams/`: master, topology, 3 E2E sequences, failure sequence, state machines, journey map, account ER); copies in bundle `raw/diagrams/`.
- **21st.dev:** wishlist 14 ids fetched 14/14 on 2026-12-21 via `21st-pool` (keys acc1–10,12,13, names only; **0 retrievals left today**; library 96). Plan: 5 adapt, 2 spare, 7 rejected/rewritten; details `COMPONENTS-21ST.md`; no key values printed/committed.
- **Claude toolkit → templates/workspace:** copied og `Claude TOOLKIT.md` (36KB), 21st prompt, six-docs templates, design-refs index, Bunker/Qorescope/innomax design references to `docs/reference/` and bundle `raw/toolkit/`; setup guide in `14-SETUP-AND-CLAUDE-TOOLKIT.md` + workspace.
- **OpenCode mirror:** all 114 real Claude skills copied to `~/.config/opencode/skills/` (122 dirs = 114 + 8 pre-existing; 0 missing); 3 plugin commands copied to `~/.config/opencode/commands/`; project `.agents/.claude/.codex/.opencode` skills intact. Plugin hooks/agents not enabled (documented in SETUP-AND-TOOLKIT §4.2).
- **Truth:** no app code/scaffold/program/deploy wallet/transactions/live link/video/submission. 21st components fetched but **not integrated** (no app exists).

## Hard rules

1. **No app code until Q-001 is answered** and owner confirms BANKER (or picks fallback). Then P0.0 starts; read only `BUILD-PLAN` P0.
2. **Devnet only.** No mainnet funds unless owner explicitly confirms cluster + funds + review time.
3. Eligibility: **ER + VRF load-bearing minimum**; BANKER aims for every primitive load-bearing with a real job, not a badge. Any cut is labelled in `LIMITS.md` + `/proofs`, never silently hidden.
4. Every claim needs a signature, test, script, or explicit label (`live/replay/demo/cut/stale`); never fake privacy/proof/payout.
5. Never put deployer/faucet/House keys in code, logs, docs, client bundles, or git. Keys server-side or ignored `.keys/`; `.env.example` names only.
6. Follow `INTEGRATIONS.md` + skill references over stale examples; verify installed crate/npm `.d.ts` before coding; run the **9-point spike gate** (`BUILD-PLAN` P0.2) before show logic.
7. Submit early (target 08:00–08:30 UTC); verify live/video/repo/proof links in incognito before deadline.
8. No paid chance / gambling framing: BANKER is free entry, sponsor-funded prizes, skill qualification, devnet test USDC (no cash value); original name/branding (no trademarked TV marks).
9. If hard gates fail or P0 spikes pass no path in ~2.5h, pivot to **Rip & Own** or cut explicitly — do not burn the clock on dead integrations.
10. Set repo-local git author to owner GitHub noreply; no AI attribution in UI/README credits/commit trailers (unless owner says); never edit `docs/05-SESSIONS/PROMPT-LOG.md`.

## Key paths

- Workspace: `/home/arch-nitro/magicblock-blitz-v11/`
- Bundle: `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/` (docs 01–14 + `raw/`)
- Rendered diagrams: `docs/03-SYSTEM/diagrams/` (bundle `raw/diagrams/`)
- 21st plan/wishlist: `docs/03-SYSTEM/COMPONENTS-21ST.md`, `docs/03-SYSTEM/21st-wishlist.txt`, cache `~/.cache/21st-library/`
- Setup/toolkit: `docs/03-SYSTEM/SETUP-AND-TOOLKIT.md`, references `docs/reference/`
- Env check: `bash tools/verify-magicblock-env.sh` (read-only); template `.env.example`
- Skills: workspace `.agents/skills/magicblock` / `.agents/skills/solana-dev` (mirrored); global `~/.config/opencode/skills/` (122 dirs)
- Notebook: `docs/state.json`, `docs/04-DELIVERY/{BUILD-PLAN,CURRENT-STATE,DECISIONS,OPEN-QUESTIONS}.md`, `docs/05-SESSIONS/SESSION-LOG.md`

## Truth labels

`[CONFIRMED]` official/owner/live source · `[OBSERVED]` probed this machine/chain/code · `[ASSUMED]` inference needing check · `[UNKNOWN]` → OPEN-QUESTIONS · `[DECISION]` locked choice (or proposed-pending if marked).
