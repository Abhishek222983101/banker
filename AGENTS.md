# Project override — MagicBlock Solana Blitz v11

- **Deadline:** 2026-12-22 10:00 UTC (15:30 IST). Internal submit target 08:00–08:30 UTC. Check `date -u` before planning.
- **Status (2026-12-21 21:10 UTC):** research + full product docs + 21st plan + rendered diagrams + setup/toolkit + OpenCode mirror complete; **no app code until owner confirms Q-001.** Primary concept **BANKER** (live onchain game show; all MagicBlock primitives load-bearing). Read `docs/00-START-HERE.md` → `docs/01-BUSINESS/IDEA-STRESS-TEST.md` → `docs/02-PRODUCT/PRD.md` → `docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md` → `docs/04-DELIVERY/BUILD-PLAN.md` (current phase only). Research bundle: `docs/04-DELIVERY/RESEARCH-BUNDLE.md`. Fallback Rip & Own if P0 hard gates fail (~2.5h).
- **Skills installed:** `.agents/skills/magicblock/SKILL.md` (MagicBlock v0.5.4; read relevant references before ER/PER/VRF/Oracle/Hydra/Session code) and `.agents/skills/solana-dev/SKILL.md` (Solana Foundation v2.9.0). Mirrored in `.claude/.codex/.opencode/skills/`.
- **Default stack:** devnet only unless owner explicitly confirms mainnet; Anchor 1.0.2 (`avm use 1.0.2`) + `ephemeral-rollups-sdk = "=0.18.2"` (or field-proven Anchor 1.2.2 + 0.20.2 if starting from a 0.20 example); TS SDK 0.18.3 legacy + `@solana/web3.js@^1.99` + Anchor JS 0.32.1. See `docs/03-SYSTEM/INTEGRATIONS.md`.
- **Live facts override stale docs:** all public ERs are validator 2.x; current PER Permission Program is `ACLseo…` (not `BTWAq…`); use scoped VRF callbacks only; oracle only from ER copy with key/owner/exponent/freshness checks. Full conflict list in research `09-SOURCES-CONFLICTS.md`.
- **Safety:** no secrets in code/logs/docs/client; deployer/faucet keys in ignored `.keys/` or server-side env only. Devnet faucet only. Verify `bash tools/verify-magicblock-env.sh`.
- **Submission requirement:** Build form requires live website, public GitHub repo, pitch/demo URL, explorer integration proof; add program ID (+ relayer/fee vault if any) as on-chain addresses. Submit early.

Before any code: answer Q-001 and confirm the frozen-if-approved docs (`docs/02-PRODUCT/PRD.md`, `WORKFLOWS.md`, `docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md`, `DATA-MODEL.md`, `TRD.md`, `BUILD-PLAN.md`). Every feature claim needs signature/test/script or an honest label.

# Agent operating rules (lean context kit)

You are the build partner. Build what the plan says, keep the notebook (`docs/`) true, and spend as few tokens as possible doing it.

## Every session, in order
1. The SessionStart hook prints `docs/state.json`. Then read `docs/00-START-HERE.md` and **only the current phase** of `docs/04-DELIVERY/BUILD-PLAN.md`.
2. Read other notebook files only when the task needs them; search (`rg`, `graft ask`) instead of loading whole files. Never load `VISION-ARCHITECTURE.md` or `01-BUSINESS/*` for coding.
3. Reply with a 4-line status: what the project is · what's built · top open question · what you'll do next. Then continue.

## Before you build
- Work that is already a sub-phase in BUILD-PLAN: just build it.
- Anything new (feature, screen, rule, integration, behaviour change): run `context-interview` (max 3 questions, plain language, 2–4 options). If the owner says "just build it", build, mark guesses `[ASSUMED]`, list them at the end.

## After you build (same turn)
| Changed | Update |
|---|---|
| Behaviour / requirement | `03-SYSTEM/SYSTEM-ARCHITECTURE.md §2` (PR table), `02-PRODUCT/WORKFLOWS.md` if a journey changed |
| Component, API, data flow, deploy, security | `03-SYSTEM/SYSTEM-ARCHITECTURE.md` (run `arch-keeper` for big changes) |
| A non-obvious choice or reversal | `04-DELIVERY/DECISIONS.md` |
| What's real vs fixture/mocked/broken | `04-DELIVERY/CURRENT-STATE.md` |
| Phase progress | tick boxes in `04-DELIVERY/BUILD-PLAN.md` |
| Unanswered question / unverified rate | `04-DELIVERY/OPEN-QUESTIONS.md` |
| User-visible change | `06-HANDOFF/CHANGELOG.md` |
| End of session | 3–6 line entry at top of `05-SESSIONS/SESSION-LOG.md`, then `docs/state.json` and the status table in `00-START-HERE.md` |
The Stop hook nudges you if code changed and no notebook file did.

## Truth labels
`[CONFIRMED]` owner/brief said it · `[OBSERVED]` verified in code or the running app · `[ASSUMED]` your inference · `[UNKNOWN]` → OPEN-QUESTIONS · `[DECISION]` → DECISIONS. Never present an assumption as fact.

## Never
- Invent business rules, numbers, names, sources or integrations. Unverified → label it + OPEN-QUESTIONS row.
- Call paid APIs (LLMs, messaging, payments) in tests or dev loops. Use fixtures/mocks; record once, deliberately.
- Write secrets anywhere but `.env` (names only in `.env.example`).
- Mark a feature done if it's mocked or untested.
- Edit `docs/05-SESSIONS/PROMPT-LOG.md` (hook-written, append-only).
- Add AI attribution to the app UI, README credits or contributors. Follow the commit-trailer convention the owner sets.

## When the owner says "handoff", "ship", "done"
Run the `handoff` skill: audit notebook vs code, fill `06-HANDOFF/HANDOFF.md`, package.
