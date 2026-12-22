# Project override — MagicBlock Solana Blitz v11

- **Deadline:** 2026-12-22 10:00 UTC (15:30 IST). Internal submit target 08:00–08:30 UTC. Check `date -u` before planning.
- **Status (2026-12-22 06:50 UTC):** **BANKER built, devnet + Vercel deployed, proven.** Read `docs/00-START-HERE.md`, `judge/README.md`, `README.md`, `LIMITS.md`, `PROOFS.md`, `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md`, `docs/04-DELIVERY/SUBMISSION-FINAL.md`. Live: https://banker-web-beryl.vercel.app · repo: https://github.com/Abhishek222983101/banker · demo: `/demo/banker-demo.mp4`. Live stack now includes Magic Actions + commit_and_undelegate (episode 021, source-1 base receipt + 3 undelegations), Magic Router, Payments API. Remaining owner-only: Build portal login/submit, real X/Telegram/team handles, post-event key rotation. Roadmap scope notes are in LIMITS.md (durable sig DB, external wallets, multi-asset Oracle, sponsor tooling).
- **Skills installed:** `.agents/skills/magicblock/SKILL.md` (MagicBlock v0.5.4; read relevant references before ER/PER/VRF/Oracle/Hydra/Session code) and `.agents/skills/solana-dev/SKILL.md` (Solana Foundation v2.9.0). Mirrored in `.claude/.codex/.opencode/skills/`.
- **As-built stack:** devnet only; Anchor 1.2.2 + `ephemeral-rollups-sdk = "=0.20.2"` + `pyth-solana-receiver-sdk = "=2.0.0"`; web Next.js 16.5.0 + React 19.3.1 + `@solana/web3.js@1.99`; Vercel Node 22 with `rpc-websockets` override 9.3.0. Details in `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md`.
- **Live facts override stale docs:** all public ERs are validator 2.x; current PER Permission Program is `ACLseo…` (not `BTWAq…`); use scoped VRF callbacks only; oracle only from ER copy with key/owner/exponent/freshness checks. Full conflict list in research `09-SOURCES-CONFLICTS.md`.
- **Safety:** no secrets in code/logs/docs/client; deployer/faucet keys in ignored `.keys/` or server-side env only. Devnet faucet only. Verify `bash tools/verify-magicblock-env.sh`.
- **Submission requirement:** Build form requires live website, public GitHub repo, pitch/demo URL, explorer integration proof; add program ID (+ relayer/fee vault if any) as on-chain addresses. Submit early.

Q-001 is resolved: BANKER was built and shipped. Pre-build specs carry an as-built note; use `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md`, `LIMITS.md`, `PROOFS.md` and `CURRENT-STATE.md` for what is true now. Every feature claim needs signature/test/script or an honest label.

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
