---
doc: current-state
status: filled
last_updated: 2026-12-21 21:10 UTC
---

# CURRENT-STATE

## Real / done [OBSERVED]
- Research bundle `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/`: 14 docs + raw evidence (~8.2MB) including competitor intel (92 V11 repos, 20 profiles, bias evidence), playbook, 12-concept scoring, BANKER architecture; added `14-SETUP-AND-CLAUDE-TOOLKIT.md`, `raw/toolkit/` copies, `raw/diagrams/`.
- Workspace docs (complete for Q-001 decision, **no app code**):
  - `docs/01-BUSINESS/IDEA-STRESS-TEST.md` — weighted comparison/verdict, weaknesses, objections.
  - Six documents: `docs/02-PRODUCT/{PRD,WORKFLOWS,APP-FLOW}.md`; `docs/03-SYSTEM/{TRD,DATA-MODEL,SYSTEM-ARCHITECTURE,UI-UX-BRIEF,DESIGN-SYSTEM,LANDING-SPEC,DATA-MODEL,THREAT-MODEL,CANON,SETUP-AND-TOOLKIT,COMPONENTS-21ST}.md`; `docs/04-DELIVERY/{BUILD-PLAN,SUBMISSION-KIT}.md`.
  - Diagrams: 10 Mermaid blocks validated/rendered to SVG/PNG/MMD in `docs/03-SYSTEM/diagrams/` (master, topology, 3 E2E sequences, failure sequence, 2 state machines, journey map, ER diagram) + index README; copies in bundle `raw/diagrams/`.
  - Reference copies: `docs/reference/{Claude-TOOLKIT.md,21st-dev-components-PROMPT.md,SIX-DOCUMENTS-TEMPLATES.txt,DESIGN-REFS-INDEX.md,REF-BUNKER-DESIGN-SYSTEM.md,REF-QORESCOPE-DESIGN-SYSTEM.md,REF-INNOMAX-DESIGN-SYSTEM.md,REF-INNOMAX-PROTOTYPE-UI-MAP.md}`.
- **21st.dev:** wishlist 14 ids fetched 14/14 on 2026-12-21 with keys acc1–10,12,13 (names only; 0 retrievals left today; library 96). `COMPONENTS-21ST.md` logs 5 adapt, 2 spare, 7 rejected/rewritten; none integrated yet (no app code). No key value printed/committed.
- **OpenCode mirror:** 114 real Claude skills copied to `~/.config/opencode/skills/` (122 dirs total with 8 pre-existing; 0 missing); 3 plugin commands copied (`review-pr`, `trailofbits-audit`, `diff-review`); 16 total commands. Plugin hooks/15 plugin agents not activated (documented in SETUP-AND-TOOLKIT §4.2). Project skills in `.agents/.claude/.codex/.opencode` retained.
- **Toolkit:** og `Claude TOOLKIT.md` (36KB) copied to `raw/toolkit/Claude-TOOLKIT-og.md` + workspace `docs/reference/Claude-TOOLKIT.md`; setup guide in workspace + bundle `14`.
- Live probes 2026-12-21 ~18:20–18:35 UTC: devnet-as/us/tee + mainnet ER 2.1.3, devnet-eu 2.2.0; base RPC solana-core 4.5.0; status API services live; Build API metrics captured.
- Toolchain verified: solana 3.1.13, Anchor active 1.0.2 (AVM also 0.32.1), cargo/rustc 1.99.0, Node 22.23.5, pnpm 10.28.2, yarn 1.22.22, gh authenticated, Python 3.14.8; Vercel CLI missing; mmdc/graphviz absent (Mermaid rendered via Playwright+Mermaid JS); `AlloVariable.woff2`+OFL available in reference repos; Playwright binary/browser available.
- No secrets created/read; no transactions sent; no app scaffold/code committed.

## Planned / not built [PLANNED]
- Concept **BANKER** docs complete; **not approved** (Q-001). Fallback Rip & Own. No app scaffold/program/frontend/tests/deploy/proof/video/submission.
- No devnet deploy wallet funded, no product GitHub repo, no hosting link, no Build login check.
- BANKER spikes unrun; D-003 pins source-verified, not build-verified. Payments API eligibility/test-USDC mint/faucet unknown. Offer curve/simulation not run (constants `[ASSUMED]`); no 21st component integrated/rendered.
- App code blocked until Q-001 confirmed. BUILD-PLAN T0-relative 10.5h plan ready; target submit 08:00–08:30 UTC.

## Unverified / assumptions [ASSUMED/UNKNOWN]
- Owner approves BANKER (recommendation: yes, conditional on P0 hard gates); actual V11 official entry count unknown (92 systematic repo hits, 276 Luma going).
- Node 22 compatibility with all tooling (docs use Node 24.10; upgrade if needed).
- Payments API gasless devnet USDC works with our mint/burner (spike P0); eSPL HouseVault exact flow; multi-asset Oracle feed IDs (fallback SOL-only); TEE/Hydra/Action/Session/Ephemeral combined behavior.
- Architecture refinements proposed `[ASSUMED pending Q-001]`: one CaseBook + one PredictionBox (no six case accounts); House single active episode delegated with terminal commit; server operator-only setup; abort_show releases House liability on ER while abort_refund writes receipt; emerald/baize/brass design tokens.
- Legal status of future real-money variant not reviewed; current pilot free/test/devnet.
- 21st source licences not shown by CLI; check source pages before publishing.

## Deadline
As of 2026-12-21 21:10 UTC: **~12 h 50 min** to hard deadline 2026-12-22 10:00 UTC; **~10 h 50 min** to target submit 08:00–08:30 UTC. Docs round done in ~33 min; owner decision is now the only blocker for code.
