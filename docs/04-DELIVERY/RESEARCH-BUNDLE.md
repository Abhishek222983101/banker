> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.

# Research bundle & notebook (single source of truth map)

**Local research bundle:** `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/`  
**Build workspace / product docs:** `/home/arch-nitro/magicblock-blitz-v11/`  
**Deadline:** 2026-12-22 10:00 UTC; target submit 08:00–08:30 UTC. **No app code before Q-001 confirmed.**

## Read in this order (session start)
1. Workspace `docs/00-START-HERE.md` → `docs/state.json` → `docs/04-DELIVERY/CURRENT-STATE.md` → `OPEN-QUESTIONS.md` → `DECISIONS.md`.
2. Verdict: workspace `docs/01-BUSINESS/IDEA-STRESS-TEST.md`.
3. Bundle `README.md` → `12-AMBITION-AND-CONCEPTS.md` → `13-BANKER-ARCHITECTURE-AND-BUILD.md` → `10-COMPETITOR-INTELLIGENCE.md` → `11-HACKATHON-WINNER-PLAYBOOK.md` → `14-SETUP-AND-CLAUDE-TOOLKIT.md`.
4. Product docs (six documents) in workspace: `02-PRODUCT/{PRD,WORKFLOWS,APP-FLOW}.md`; `03-SYSTEM/{TRD,DATA-MODEL,SYSTEM-ARCHITECTURE,UI-UX-BRIEF,DESIGN-SYSTEM,LANDING-SPEC,COMPONENTS-21ST,THREAT-MODEL,CANON,SETUP-AND-TOOLKIT}.md`; `04-DELIVERY/{BUILD-PLAN,SUBMISSION-KIT}.md`.
5. Code/build session: only current phase of workspace `docs/04-DELIVERY/BUILD-PLAN.md`; use `INTEGRATIONS.md` + skills; verify installed SDK types.

## Bundle file map
- `01-EVENT.md` — confirmed event rules, deadline/timezones, prizes, eligibility, judging, exact submission-form fields.
- `02-OFFICIAL-IDEAS-AND-PRIOR-WINNERS.md` — 5 official ideas + V10 winners.
- `03-V11-FIELD-AND-GAPS.md` — round 1 field scan/saturation (superseded in depth by `10`).
- `04-TECH-STACK.md` — current endpoints/validators/SDK lines/program IDs/fees/limits (live probe 2026-12-21).
- `05-PATTERNS-GOTCHAS.md` — working code shapes/traps (delegation, PER, VRF, Oracle, Hydra, actions, sessions, eSPL, custody, tests).
- `06-IDEA-SHORTLIST.md` — round 1 shortlist/fallback Rip & Own.
- `07-BUILD-PLAN-AND-SUBMISSION.md` — general remaining-hours plan/submission checklist (round 1; BANKER-specific plan in workspace `BUILD-PLAN.md`).
- `08-SETUP-LOG.md` — everything installed/created; raw additions.
- `09-SOURCES-CONFLICTS.md` — sources, contradictions/live facts.
- **`10-COMPETITOR-INTELLIGENCE.md`** — bias/repeat-winner/partner evidence, Forge/Colosseum benchmarks, 20 deep V11 profiles, full 92-repo registry, open lanes, criteria matrix.
- **`11-HACKATHON-WINNER-PLAYBOOK.md`** — 606-winner playbook + Ambition Prompt + Solana/Colosseum/Bankroll lessons.
- **`12-AMBITION-AND-CONCEPTS.md`** — 12 concepts scored; **BANKER** primary; fallbacks Rip & Own / The Break / Bank Run.
- **`13-BANKER-ARCHITECTURE-AND-BUILD.md`** — BANKER rules, all-primitive map, accounts/state/routing/instructions/UI/build phases/cuts/demo/submission (round 3 workspace docs supersede details with DATA-MODEL/SYSTEM-ARCH/BUILD-PLAN/CANON where different).
- **`14-SETUP-AND-CLAUDE-TOOLKIT.md`** — machine setup guide, toolkit use, Claude→OpenCode mirror log, gaps.
- `raw/docs-source/` — official docs snapshot (47 pages, commit 7c52769, 2026-12-21).
- `raw/build-api/` — live event/panels/highlights/community captures.
- `raw/github/` — V11 search TSV, repo JSON, 20 competitor README captures.
- `raw/playbook/` — 606-winners playbook + Ambition Prompt + Jina capture; `raw/notion/` block JSON.
- `raw/related-projects/` — Bankroll source/blog.
- `raw/live/` — status/metrics/verify-env captures.
- `raw/official-examples/` — 9 official examples snapshot.
- `raw/magicblock-skill-v0.5.4/` — skill source snapshot.
- `raw/toolkit/` — **og `Claude TOOLKIT.md` (36KB)**, 21st prompt, six-docs templates, design refs index.
- `raw/diagrams/` — 10 rendered BANKER diagrams (SVG/PNG/MMD) copied from workspace `docs/03-SYSTEM/diagrams/`.
- `raw/field-notes/` — install logs; add build-session evidence here if useful.
- `raw/x/x-posts.md` — captured X posts/screenshot index.

## Workspace add-ons (not in bundle; canonical product docs)
- Six docs + `IDEA-STRESS-TEST`, `SYSTEM-ARCHITECTURE`, `THREAT-MODEL`, `COMPONENTS-21ST`, `CANON`, `SETUP-AND-TOOLKIT`, `SUBMISSION-KIT`.
- `docs/03-SYSTEM/diagrams/` rendered diagrams + index; `docs/reference/` toolkit/design references.
- 21st library (`~/.cache/21st-library/`, 96 cached; 14 BANKER ids fetched; 0 retrievals left 2026-12-21); wishlist `docs/03-SYSTEM/21st-wishlist.txt`.
- OpenCode skills mirror (`~/.config/opencode/skills/` 122 dirs, 114 Claude + 8 pre-existing; commands 16 incl. 3 plugin commands).

## Current state (2026-12-21 21:10 UTC)
- Docs/research/setup/mirror complete. **No app code, deploy, live URL, proof, video, submission.** Owner **Q-001** blocks code; P0.0/0.2 spike gate next.
- Deadline 2026-12-22 10:00 UTC; target submit 08:00–08:30 UTC; ~12h50 left at update.
- BANKER = highest ceiling, highest execution variance; 5 hard gates must pass in P0 or pivot to Rip & Own. No paid chance; devnet test USDC only; TEE operator trust stated.
