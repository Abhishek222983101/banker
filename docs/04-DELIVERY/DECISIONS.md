---
doc: decisions
status: filled
last_updated: 2026-12-21 18:40 UTC
---

# DECISIONS

## D-001 — Research-first; no app code before concept pick [DECISION]
- Date: 2026-12-21
- Why: deadline ~15h; field is saturated; wrong concept wastes the entire window. Research bundle + skills + env check are done first.
- Reversal: owner explicitly says "build now" and names concept.

## D-002 — Default network devnet, no real funds [DECISION]
- Date: 2026-12-21
- Why: 15h build; mainnet rent/risk (PNL Royale paid ~3.87 SOL program rent) and unaudited game logic. Devnet MVPs are accepted (V10/V11 evidence).
- Reversal: owner explicitly confirms cluster mainnet + funds + review time.

## D-003 — Stack baseline: Anchor 1.0.2 + ephemeral-rollups-sdk 0.18.2 [DECISION]
- Date: 2026-12-21
- Evidence: AVM has 1.0.2 installed; all public ERs probed at validator 2.1.3/2.2.0; SDK 0.18.x reads both validator 1.x and 2.x logs; VRF callback CU fix in 0.18.2+; official examples use Anchor 1.0.2. TS web3.js line + Anchor JS client 0.32.1.
- Alternative: Anchor 1.2.2 + SDK 0.20.2 is field-proven (Bagdraft V11, validator 2.x) but AVM 1.2.2 is not installed here and 0.20 removes anchor-compat.
- Reversal: if starting from a current 0.20 example or a compile issue forces it; then pin 0.20.2 + Anchor 1.2.2.

## D-004 — Skills installed project-wide [DECISION]
- MagicBlock dev skill v0.5.4 + Solana Foundation solana-dev v2.9.0 copied to `.agents/skills/`, `.claude/skills/`, `.codex/skills/`, `.opencode/skills/`.
- Why: agents must not rely on stale training data; MagicBlock APIs changed fast (PER permissions, VRF callbacks, Hydra).

## D-005 — Concept shortlist: BANKER primary; Rip & Own fallback [PENDING owner]
- Date: 2026-12-21 19:40 UTC
- Deep research round 2 reviewed Ambition Prompt + 606-winner playbook + MagicBlock strategic context + 92 V11 repos + competitor/bias history + ecosystem/Colosseum winners.
- **Primary: BANKER** — live onchain game show; all MagicBlock primitives load-bearing; no game-show format in 92 V11 repos; strong showiness/product/fit. Architecture: research `13-BANKER-ARCHITECTURE-AND-BUILD.md`.
- **Fallback 1: Rip & Own** — official Draft night + real owned cards + sell/keep floor; lower concept risk; direct contrast with Bagdraft.
- **Fallback 2: The Break** — live group-break show for tokenized cards; strong product market but card/gacha crowded + bye.fun adjacent.
- **Wildcard: Bank Run** — original hidden RUN/STAY coordination game; rules need simulation.
- Owner must confirm Q-001 before app code. If BANKER spike gate fails after ~2.5h, pivot to Rip & Own.

## D-006 — If BANKER: devnet free-entry sponsored-prize framing [DECISION if BANKER confirmed]
- Free entry / skill qualification / sponsor-funded prize pool, no paid chance, devnet test USDC, clear disclaimers; original name/branding (no trademarked show names); TEE operator trust stated honestly in LIMITS.
- Why: avoids gambling/regulatory framing and trademark issues; aligns with MagicBlock CEO "change the asset / create value for users instead of draining".

## D-007 — Full product docs prepared; Q-001 still blocks app code [DECISION on process / docs are proposal until Q-001]
- Date: 2026-12-21 21:10 UTC
- Wrote six-document set + architecture/design/threat/proof/submission/setup docs per owner request; rendered 10 Mermaid diagrams; verdict brief in `01-BUSINESS/IDEA-STRESS-TEST.md`.
- Why: self-sufficient context so next agent/owner has no bottlenecks/hallucinations; no app code until Q-001 confirmed.
- Reversal: owner confirms BANKER → enter P0.0 immediately; if Rip & Own → rewrite PRD/TRD/UI/BUILD-PLAN using research 06/13 fallback notes, reuse shell/vault/ER/VRF learnings.

## D-008 — Working design direction: Bunker-family light shell + emerald/baize/brass stage [owner-confirmed shell/fonts/rules; accent/name ASSUMED pending Q-004]
- Date: 2026-12-21 21:10 UTC
- Shell/typography/no-purple/no-gradient/no-glow/hairlines/one rich hero moment = owner-confirmed from Bunker/Qorescope/innomax references. BANKER-specific proposal: neutral daylight studio shell + ONE deep baize `#0B2B24` stage with cream `#F4EFE3`/brass `#D8B56A`; emerald `#0A5C45` accent <5% outside stage; Allo/Instrument Serif/IBM Plex Mono; eight-signature stage `BankerStage`; four-number rule (Market/Offer/Sealed/Paid).
- Why: baize/brass is the game-show material world; daylight shell keeps camera/readability/proof-first clarity; avoids casino/crypto dark/purple slop.
- Reversal: Q-004 name/accent change; update tokens in DESIGN-SYSTEM/UI brief/README after contrast checks.

## D-009 — 21st.dev plan: 14 fetched, 5 adapt / 2 spare / 7 rejected-rewritten [DECISION]
- Date: 2026-12-21 21:10 UTC
- Fetched 14 ids with `21st-pool` (all keys show 0 retrievals left today; library 96; no key values printed). Plan in `COMPONENTS-21ST.md`: adapt 29806, 23527, 13057, 44106, 52971; spare 46765, 53648; reject/rewrite 8426, 6067, 19171, 28470, 36173, 53747, 47560.
- Why: free sources first; no gradients/glows/betting odds/GSAP bloat; re-token everything; licences check before publish, visible links back.
- Reversal: if a chosen piece fails in integration, use free/custom alternative (already noted in plan); no more retrieval until daily reset.

## D-010 — Claude toolkit copied to templates; skills/workflows mirrored to OpenCode [DECISION]
- Date: 2026-12-21 21:10 UTC
- Copied og `Claude TOOLKIT.md` + 21st prompt + six-docs templates + design refs to `Documents/templates/magicblock-blitz-v11/raw/toolkit/` and workspace `docs/reference/`; setup guide at `docs/03-SYSTEM/SETUP-AND-TOOLKIT.md` + bundle `14-SETUP-AND-CLAUDE-TOOLKIT.md`.
- Mirrored all 114 real Claude skills to `~/.config/opencode/skills/` (0 missing; 122 dirs incl. 8 pre-existing) and 3 plugin commands to `~/.config/opencode/commands/`. Did NOT activate plugin hooks or convert 15 plugin agents (token/risk/schema; documented); raw inactive copies of 15 plugin agents + 2 Arkiv hook files + 3 commands live in `~/.config/opencode/claude-mirror/` for reference.
- Why: owner asked to mirror all skills/workflows and make context self-sufficient.
- Reversal: copy a specific plugin agent/hook manually if a task needs it; re-run verification snippet in SETUP §4.3.

## D-011 — Architecture refinements for speed/solvency [ASSUMED; freeze only after owner Q-001/Q-005/Q-006 + P0 spikes]
- Date: 2026-12-21 21:10 UTC
- 1) One `CaseBook` PDA (6 slots, private no-members) + one `PredictionBox` (16 seats × 5 rounds, private no-members) instead of six case accounts; opened values public in `Episode.revealed_cases`, lucky/unopened revealed at finalize. 2) `House` single active episode is delegated to TEE with Episode/CaseBook/PredictionBox and committed+undelegated at terminal so liability accounting/checks happen on ER; sequential episodes supported. 3) `finalize`/`abort_show` release `House.locked_liability` on ER before commit; base `settle_receipt`/`abort_refund` only write receipts and pay SOL bonus once (no double release). 4) Operator server uses House key only for setup/open/fund; no hidden-state reads/offer control; all moves/recovery permissionless. 5) Case caps + locked liability; offer = floor(capped remaining live value × factor_bps / 10,000) capped by `min(liability_locked, vault balance − reserve)`, fail closed on invalid/stale Oracle. 6) Prediction seats capped 16 (`seat_owners` public for reload; choices hidden; results copied per resolved round).
- Why: reduces account/permission/commit risk, gives exact solvency checks and no-wallet setup without a backend outcome owner.
- Verify in P0/P1: House delegation/commit across sequential episodes; HouseVault eSPL delegation exact flow; PredictionBox/Episode sizes <10,240 B; exact SDK APIs. Reversal: separate Case PDAs / per-round prediction boxes / base-layer vault fallback per `SYSTEM-ARCHITECTURE §14` and TRD T-04/T-07; log reversal in DECISIONS + LIMITS.
