# Diagrams — BANKER

Rendered from the Mermaid code blocks in the docs with Mermaid 11 (Playwright Chromium, 1600px viewport, clean SVG/PNG). **Source of truth = `.mmd` + the Mermaid block in the doc**; regenerate after edits with `scripts/ops/render-mermaid.mjs` (to be added at P0; temporary renderer used: `/tmp/opencode/mb/render-mermaid.mjs`). SVGs are text-searchable and crisp; PNGs are previews.

| File | Source doc / block | What it shows |
|---|---|---|
| `SYSTEM-ARCHITECTURE-01` | `SYSTEM-ARCHITECTURE.md` §1 | **Master architecture**: people/keys → Next app/API → base program → TEE program → MagicBlock programs/feeds/token/actions |
| `SYSTEM-ARCHITECTURE-02` | `SYSTEM-ARCHITECTURE.md` §2 | **Deployment/network topology**: browser → Vercel → base RPC/Router → TEE ER → VRF/Oracle/eSPL/Hydra/Session |
| `SYSTEM-ARCHITECTURE-03` | `SYSTEM-ARCHITECTURE.md` §4 | **E2E sequence 1**: open → delegate → activate → permissions → VRF request/callback → Oracle offer → Hydra arm |
| `SYSTEM-ARCHITECTURE-04` | `SYSTEM-ARCHITECTURE.md` §5 | **E2E sequence 2**: audience sealed prediction → contestant TAKE / OPEN / last case / timeout → reveal + prediction copy |
| `SYSTEM-ARCHITECTURE-05` | `SYSTEM-ARCHITECTURE.md` §6 | **E2E sequence 3**: finalize → eSPL payout once → flip public → commit + Magic Action receipt/bonus → fallback → withdraw |
| `SYSTEM-ARCHITECTURE-06` | `SYSTEM-ARCHITECTURE.md` §7 | **Failure sequence**: Hydra tick/client tick; VRF timeout abort; Oracle pause/abort; action stripped → settle fallback |
| `SYSTEM-ARCHITECTURE-07` | `SYSTEM-ARCHITECTURE.md` §10 | **Episode state machine** Created → Delegated → Sealed → Dealing → OfferPending/Offer → Accepted/WonLastCase/Aborted → Finalized |
| `WORKFLOWS-01` | `WORKFLOWS.md` §1 | **Journey map**: landing, lobby, live episode, audience, result, proof, leaderboard, abort |
| `WORKFLOWS-02` | `WORKFLOWS.md` §3 | **Workflow state machine** (with paused/refunded/fallback states) |
| `DATA-MODEL-01` | `DATA-MODEL.md` §10 | **Account relationships**: ShowConfig, House, HouseVault, BonusVault, Episode, CaseBook, PredictionBox, Receipt, AudienceRoom, Crank |

**Reading notes:** sequence diagrams are wide but SVG scales to fit; zoom in docs/browser or open the SVG/PNG in a viewer. `data-model` ER diagram is illustrative; exact fields/types in `DATA-MODEL.md`. If a diagram disagrees with `DATA-MODEL.md`/`SYSTEM-ARCHITECTURE.md` text, the text + later `DECISIONS.md` entry wins until the diagram is regenerated.
