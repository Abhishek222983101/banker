---
doc: setup-and-toolkit
status: filled
last_updated: 2026-12-21 21:28 UTC
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# SETUP CONTEXT & CLAUDE TOOLKIT GUIDE — BANKER / MagicBlock Blitz v11

> **Self-sufficient context for the next agent.** Everything already on this machine, how to use it, where the original Claude toolkit lives, how it was mirrored into OpenCode, and the exact app setup to run once Q-001 is approved. No secret values appear here. Original catalog copy: `docs/reference/Claude-TOOLKIT.md` (identical to `~/Documents/templates/Claude TOOLKIT.md`; bundle copy `Documents/templates/magicblock-blitz-v11/raw/toolkit/Claude-TOOLKIT-og.md`).

## 1. Where things are

| Item | Path | Notes |
|---|---|---|
| This workspace | `/home/arch-nitro/magicblock-blitz-v11/` | Docs notebook, skills, env template, tools; git repo initialized, no product code yet |
| Research bundle | `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/` | 13 numbered research docs + `raw/` snapshots (docs/API/playbook/Notion/Bankroll/etc) |
| Original Claude toolkit | `/home/arch-nitro/Documents/templates/Claude TOOLKIT.md` | 36KB; catalogue/setup/verdicts/telemetry; sections A–K; copied to `raw/toolkit/` and workspace reference |
| 21st rules | `/home/arch-nitro/Documents/templates/21st-dev-components-PROMPT.md` | Mandatory workflow; copied to reference/bundle |
| Six-documents templates | `/home/arch-nitro/Documents/templates/magicblock-blitz-v11/raw/toolkit/six-documents-before-vibe-coding.txt` | PRD/TRD/App Flow/UI Brief/Backend Schema/Impl Plan; source Google Doc |
| Design refs index | `.../DESIGN-REFS-INDEX.md` | Links, skills, local reference repos, video playbooks; copied to reference |
| 21st tool | `~/bin/21st-pool` + `~/tools/21st-pool/pool.mjs` | Search free; fetch rotates keys; library `~/.cache/21st-library/`; never print keys |
| 21st keys file | `~/Documents/api keys/21st api keys` (mode 600) | **Never print/read manually**; `21st-pool keys` reports counts/names only; currently **0 retrievals left today** on acc1–10/12/13; library 96 |
| Claude skills | `~/.claude/skills/` (4.5M; 21st-pool, deeper) + plugin cache `~/.claude/plugins/cache/**/skills` | Source for mirror |
| OpenCode skills | `~/.config/opencode/skills/` (122 dirs, 114 mirrored real Claude + 8 pre-existing caveman/ponytail/cavecrew) | All Claude skills present; check script §5 |
| OpenCode commands | `~/.config/opencode/commands/` (16) | Includes 3 mirrored plugin commands: `review-pr.md`, `trailofbits-audit.md`, `diff-review.md` |
| OpenCode config | `~/.config/opencode/opencode.json` | Model `commandcode/deepseek/deepseek-v4.1-flash`; plugins caveman/ponytail/recent-model; no additional skill path needed (default skills dir found) |
| Project skills | `magicblock-blitz-v11/.agents/skills/` + `.claude/.codex/.opencode/skills` | MagicBlock v0.5.4, Solana solana-dev v2.9.0; `~/.config/opencode/skills` also has both |
| Design screenshots refs | `~/bunker/docs/screens/`, `~/innomax-fuellens/docs/assets/shots/`, qorescope assets | View at 390/1440 for shell parity |
| Reference repos | `~/bunker`, `~/qorescope`, `~/innomax-fuellens`, `~/quasar-compostiq`, `~/ethglobal-mumbai/adx`, `~/ethglobal-agentic-markets` | Owner repos; reuse patterns/components per their licenses; do not git-link |
| Exa CLI | `~/bin/exa search "q" -n 8 --highlights`, `exa fetch URL`; key `~/.config/exa/key` | Use for current web facts; MCP also configured |
| Video playbooks | `~/Documents/templates/bunker-video-playbook.md`, `qorescope-video-playbook.md`, `VIDEO-PLAYBOOK.md`, `obs-video-kit/` | For P4 demo |
| State / notebook | `docs/state.json`, `docs/00-START-HERE.md`, `docs/04-DELIVERY/*` | Update each session |

**Do not touch:** `docs/05-SESSIONS/PROMPT-LOG.md` (hook-written, append-only). No secrets in docs/logs/client/git.

## 2. Machine + environment (verified 2026-12-21 ~18:20–21:25 UTC)

| Tool/fact | Observed state |
|---|---|
| OS/platform | Linux, Linux x64; today's date from harness 2026-12-22; UTC clock 2026-12-21 ~21:25 |
| Deadline | 2026-12-22 10:00 UTC (15:30 IST); internal submit target 08:00–08:30 UTC; run `bash tools/verify-magicblock-env.sh` for countdown/env |
| Solana CLI | 3.1.13 (`agave`); `cargo-build-sbf` 3.1.13 |
| Anchor / AVM | Anchor active **1.0.2** (AVM also 0.32.1 installed); run `avm use 1.0.2` before builds |
| Rust/Cargo | 1.99.0; program compiles with platform tools v1.52 measured in research |
| Node/npm/pnpm/yarn | Node 22.23.5, npm 10.9.9, pnpm 10.28.2, yarn 1.22.22 (docs examples use Node 24.10; if tool errors, switch Node 24 via nvm/volta) |
| Python | 3.14.8 |
| GitHub | `gh` authenticated; existing git identity is college email — **do not commit with it**; set repo-local author to owner's GitHub noreply `Abhishek222983101 <141759667+Abhishek222983101@users.noreply.github.com>` per owner repo convention; no AI co-author trailer |
| Vercel CLI | **missing** — deploy via GitHub import in Vercel web (owner login) or install only if approved |
| Playwright | available in `~/bunker/node_modules/.bin/playwright` (also template tools `shoot.mjs`); `playwright` Node module not resolved from plain script unless using that install/tool; use reference repo's Playwright or install `@playwright/test` in app deps |
| mermaid-cli / graphviz | **not installed** (`mmdc`, `dot`, `mermaid-cli` absent); mermaid JS cached under `~/.npm/_npx/.../node_modules/mermaid`; can render via Playwright or use Mermaid code blocks in docs; no system graphviz |
| Fonts | `AlloVariable.woff2` + `Allo-OFL.txt` available in `~/bunker/apps/web/app/fonts/` and `~/innomax-fuellens/apps/web/src/app/fonts/`; Instrument Serif + IBM Plex Mono via `next/font/google` in reference layout |
| `graft` | workspace has `graft/` map; `graft ask/skeleton/callers` when code exists (no app code yet) |
| 21st library | 96 components cached; all 14 BANKER wishlist ids fetched; 0 retrievals left today (resets daily) |
| Env check | `bash tools/verify-magicblock-env.sh` read-only; probes getVersion/statusAPI/RPC/toolchain and deadline countdown |
| No secrets created/read | No deploy wallet, no funded key, no transactions sent, no app scaffold yet |

**Live probes (2026-12-21, save in `raw/live/`):** devnet-as/us/tee validator 2.1.3; devnet-eu 2.2.0; base RPC solana-core 4.5.0; status API all services live; `sessions 11,672,522 / users 51,482 / activeUsers 1,124` (Build API metrics 18:29 UTC). All public ERs 2.x; TEE endpoint `https://devnet-tee.magicblock.app` validator `MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo`; PER current program `ACLseoPoyC3cBqoUtkbjZ4aDrkurZW86v19pXz2XQnp1` (not `BTWAq…`); VRF scoped callbacks; Oracle ER-only; exponent from canonical list; conf=0. Full verified table: `docs/03-SYSTEM/INTEGRATIONS.md`, bundle `04-TECH-STACK.md`/`05-PATTERNS-GOTCHAS.md`, `09-SOURCES-CONFLICTS.md`. **Treat live facts as of Dec 21; re-probe endpoints in P0.**

## 3. Setup guide — once Q-001 is approved

> These are steps for P0; do not run app scaffold before Q-001. Never paste key values into docs/chat/logs.

1. **Owner decisions** (`BUILD-PLAN P0.0`): Q-001–Q-004. Check Build login (wallet+Telegram), X/Telegram handles, GitHub org/repo, host. Set repo-local git identity. `date -u` + env check.
2. **Env:** copy `.env.example` → `.env.local` (ignored); fill endpoint names only, values server-side later. Add `.keys/` to `.gitignore`; create devnet deploy wallet via `solana-keygen new -o .keys/deploy.json` (never print seed); fund devnet SOL via `solana airdrop`/approved faucet; check `solana config set --url https://rpc.magicblock.app/devnet`.
3. **Anchor program (P0.1/P1.1):** `avm use 1.0.2`; scaffold `programs/banker` Anchor; `Cargo.toml` pins:
   `anchor-lang = "=1.0.2"` (or `1.0.2`); `ephemeral-rollups-sdk = { version = "=0.18.2", features = ["anchor", "vrf", "access-control", "crank"] }`; `hydra-api = "0.2"`; `session-keys = "=3.1.1"`. Add features one at a time as spikes pass; check crate docs/source for exact APIs before coding. `#[ephemeral]` before `#[program]`; `MagicIntentBundleBuilder`; scoped `#[vrf]`/`#[vrf_callback]`; `require_hydra_crank`; `#[action]` escrow auth.
4. **TS/web (P0.1/P2.1):** `pnpm` workspace with `apps/web` Next 16.5/React 19.3.1/Tailwind v4.3/TS; deps as TRD §2; fonts from Bunker; tokens per DESIGN-SYSTEM; `@magicblock-labs/ephemeral-rollups-sdk@0.18.3` (legacy) + `@solana/web3.js@^1.99.0` + `@coral-xyz/anchor@0.32.1` + `@magicblock-labs/gum-sdk ^3.0.10` (session). Run `pnpm install` only after scaffold; commit lockfile. Check installed `.d.ts` for exact methods (`create_request_randomness_ix_const` etc.).
5. **Spike gate (P0.2):** run 9-point gate + Payments/Router per BUILD-PLAN; save signatures in `docs/evidence/spikes`; update `proofs.json`. If hard gate fails after focused attempts (~2.5h total), pivot per D-005.
6. **Sim/config (P0.3):** `python3 scripts/sim/offer_sim.py`; freeze config/catalog; update `CANON.md` and docs; seed script funds HouseVault/BonusVault (devnet test USDC mint/faucet per Q-007).
7. **Hosting:** push public GitHub repo → Vercel **Add New Project → Import Git Repository** (owner login); set root `apps/web`/build command; add server env vars names from `.env.example` (never client `NEXT_PUBLIC_*` secrets); confirm HTTPS URL. If `vercel link` used later, check `.gitignore` didn't re-ignore `.env.example`.
8. **Faucet/rate limit:** fund server faucet float with minimal devnet SOL/test USDC; rate-limit via KV if env present, else best-effort caps documented; no deployer key client-side. Test `/api/faucet` caps and cluster guard.
9. **Build form:** login verified; project metadata/team/categories ready; submit fields from `SUBMISSION-KIT.md` at P4. No fake addresses.
10. **Verification:** `bash tools/verify-magicblock-env.sh`; `pnpm typecheck && pnpm test && pnpm build`; `node tools/shoot.mjs`; Playwright incognito flow; `tools/check-docs.mjs`; proof link check.

## 4. Claude Code -> OpenCode mirror (complete as of 2026-12-21 21:25 UTC)

### 4.1 What was mirrored

- **Skills:** all **114 real Claude skills** (user-level `~/.claude/skills` + plugin cache `~/.claude/plugins/cache/**/SKILL.md` + workspace `.claude/skills`; `template` excluded as it is a skeleton, not a skill) copied to `~/.config/opencode/skills/<name>/`. OpenCode dir has **122** entries with a `SKILL.md` = 114 mirrored + 8 pre-existing (`cavecrew`, `caveman`, `caveman-commit`, `caveman-compress`, `caveman-help`, `caveman-review`, `caveman-stats`, `ponytail`). Result: **0 Claude skills missing**.
- **Commands/workflows:** all **3** plugin command Markdown files mirrored to `~/.config/opencode/commands/`:
  - `pr-review-toolkit/1.0.1/commands/review-pr.md` → `review-pr.md`
  - `trailofbits/insecure-defaults/2.0.3/commands/audit.md` → `trailofbits-audit.md`
  - `trailofbits/differential-review/1.1.4/commands/diff-review.md` → `diff-review.md`
  - Pre-existing OpenCode commands remain: caveman-* (6), exa, ponytail-* (6) = 16 commands total.
  - Raw reference copies of plugin agents (15) and Arkiv hook files (2) in `~/.config/opencode/claude-mirror/{agents,hooks,commands}/` — **inactive** (not auto-loaded). Some raw plugin commands (`review-pr`, `trailofbits-audit`) reference Claude-only tooling (`Task`, `Workflow`, `${CLAUDE_PLUGIN_ROOT}`); use the underlying mirrored skills or adapt commands.
- **Project skills already mirrored in workspace:** `.agents/skills`, `.claude/skills`, `.codex/skills`, `.opencode/skills` (MagicBlock v0.5.4, solana-dev v2.9.0; `.claude/skills` also design/process skills 16 dirs); global OpenCode also contains all of them.
- **Design/process skill set available in OpenCode:** `frontend-design`, `charles-design-laws`, `charles-polish`, `charles-unslop`, `charles-ux-animation`, `impeccable`, `hallmark`, `diagram-design`, `diagram-design`, `arch-keeper`, `context-interview`, `deep-dive`, `doc-sync`, `handoff`, `start-here`, `status`, `frontend-design`, `webapp-testing`, `21st-pool`, `deeper`, `hackathon-prd`, `validate-submission`, `hackathon-helper`-related, `supply-chain-risk-auditor`, `differential-review`, `semgrep`, `codeql`, `sharp-edges`, `mcp-builder`, `writing-for-agents`, `writing-shape`, `doc-coauthoring`, `domain-modeling`, `grill-me`, `grilling`, `tdd`, `prototype`, etc.

### 4.2 What was NOT mirrored (and why)

- **Plugin hooks:** e.g., Arkiv plugin `hooks/hooks.json` SessionStart/UserPromptSubmit hooks and any context broker. Hooks run on every prompt/tool and add tokens/risk; owner instruction was to mirror skills/workflows, not activate plugin lifecycle hooks. Arkiv skills themselves were mirrored; do not enable Arkiv hooks unless needed for an Arkiv task. For completeness the 2 Arkiv hook files are copied **raw, inactive** to `~/.config/opencode/claude-mirror/hooks/`. Similarly no Claude `settings.json` hooks copied; OpenCode keeps its own caveman/ponytail/recent-model plugins.
- **Plugin agents:** 15 Claude plugin agent files copied **raw, inactive** to `~/.config/opencode/claude-mirror/agents/` (namespaced `plugin__file.md`) for reference; **not** converted to active OpenCode agent configs because their frontmatter/tool schema differs (`Task`, `Workflow`, etc.) and would change agent routing. Skills/review commands cover the relevant tasks; copy/adapt manually if a specific agent is needed.
- **Plugin command caveat:** `review-pr.md` and `trailofbits-audit.md` are raw mirrors; they may reference Claude plugin tooling/agents (`Task`, `Workflow`, `${CLAUDE_PLUGIN_ROOT}`) and be partially non-functional in OpenCode. `diff-review.md` delegates to the mirrored `differential-review` skill and works. Treat raw copies as reference; use skills directly or adapt commands when running.
- **Claude-specific MCP config:** OpenCode has its own MCP config; Exa/21st/graft tools already available per environment. No secrets copied.
- **`template` skill:** excluded (template directory, not a real skill).
- **Claude session transcripts/`~/.claude-usage`:** not copied (private state; no need).

### 4.3 Verify mirror (read-only)

```bash
python3 - <<'PY'
import os,glob
claude=set()
for base in [os.path.expanduser('~/.claude/skills'), os.path.expanduser('~/.claude/plugins/cache'), '/home/arch-nitro/magicblock-blitz-v11/.claude/skills']:
    for p in glob.glob(base+'/**/SKILL.md', recursive=True):
        name=os.path.basename(os.path.dirname(p))
        if name!='template': claude.add(name)
oc=set(os.listdir(os.path.expanduser('~/.config/opencode/skills')))
print('claude',len(claude),'opencode',len(oc),'missing',sorted(claude-oc))
PY
ls ~/.config/opencode/commands | sort
```

Expected: `claude 114 opencode 122 missing []`; commands list includes review-pr, trailofbits-audit, diff-review.

**To re-mirror on another machine:** copy each Claude skill directory (`SKILL.md` + relative resources/scripts) into `~/.config/opencode/skills/<name>/`; copy plugin commands to `~/.config/opencode/commands/<namespaced>.md`; never copy secrets/transcripts. Check each skill's relative script paths still resolve inside its folder.

## 5. Original Claude toolkit — how to use (condensed from `docs/reference/Claude-TOOLKIT.md`)

- **Read before installing anything new.** Pick by project need, not hype; read plugin hooks first; telemetry off (`DO_NOT_TRACK=1`, `IMPECCABLE_NO_TELEMETRY=1`, `OPENSPEC_TELEMETRY=0`, `CODE_MODERNIZATION_TELEMETRY=0`, `SUPERPOWERS_DISABLE_TELEMETRY=1`, `GRAPHIFY_BACKEND=none`); only one process framework at a time; beware lookalikes (`rea-tools/rea` trojan; PyPI `graphifyy`; paid third-party “shadcn MCP”).
- **Installed already / on this machine** (as of toolkit + observed): Exa (`~/bin/exa`, key `~/.config/exa/key`), Context7 MCP, Playwright MCP/Playwright binary, `graft` (workspace map), Trail of Bits skills, Anthropic example/document skills, built-ins (`/code-review` etc.), 21st-pool, `context-kit`, design skills, 21st library; `gh` authenticated; fonts/Playwright in ref repos. **Not installed:** Vercel CLI, mmdc, graphviz, Superpowers/BMAD/SpecKit (skip — conflict/ceremony), Neon/Railway not relevant to BANKER (no DB needed), Figma/Mobbin MCP (not needed). Check `docs/reference/Claude-TOOLKIT.md` for exact install commands/star counts/caveats if adding.
- **For this project's UI build order:** `frontend-design` (direction; already set in `DESIGN-SYSTEM` §0) → `charles-design-laws` (structure/UX) → build → `charles-unslop` (tells) → `charles-ux-animation` (motion) → `charles-polish` → `npx impeccable detect <url>` clean → screenshots `node tools/shoot.mjs` (or Playwright via `~/bunker` module).
- **For research/current facts:** Exa high-signal queries (`~/bin/exa search`, `--highlights`) or `exa` MCP; Context7 for library docs; read installed skill references for MagicBlock/Anchor/Next before coding. Cap web queries; do not burn time re-researching after P0.
- **For code memory:** `graft ask/skeleton/callers` (workspace map exists; after code, `graft build` optionally); `docs/` notebook is canonical context; no need for Graphify/Claude-Mem.
- **For security before deploy/submit:** `trailofbits-audit` command / `differential-review` / `supply-chain-risk-auditor` / `sharp-edges`; use after code exists, not now.
- **For demo video:** Bunker/Qorescope video playbooks + OBS kit + `Documents/templates/bunker-video-playbook.md`; `brag`/Remotion optional; no paid/TTS dependency required. Use own voice or captions; record real app.
- **For 21st:** read `docs/reference/21st-dev-components-PROMPT.md`; free search; keys file never printed; `21st-pool fetch` rotates keys automatically; current quota 0; cached 14 BANKER components; adapt/re-token/log per `COMPONENTS-21ST.md`; check licences/links before publish.
- **21st-pool quick commands:** `21st-pool keys` (counts/names only), `21st-pool search "q" --type c --limit 5 --json`, `21st-pool get ID`, `21st-pool fetch docs/03-SYSTEM/21st-wishlist.txt`, `21st-pool library`, `21st-pool contrast #fg #bg`. Never run `21 login/logout`, never print/paste keys; owner accepted rotating own free accounts (no proxies/identity tricks/bulk crawling/AI training).
- **Screenshots/tools:** `node tools/shoot.mjs <url> ...` (see file), or `~/bunker/node_modules/.bin/playwright` scripts; docs checker `node tools/check-docs.mjs`; plan verifier `tools/handoff.mjs`. `docs/reference/REF-BUNKER-DESIGN-SYSTEM.md`, `REF-QORESCOPE-DESIGN-SYSTEM.md`, `REF-INNOMAX-DESIGN-SYSTEM.md`, `REF-INNOMAX-PROTOTYPE-UI-MAP.md` are local copies for quick reads.

## 6. Known gaps / risks to surface to owner

| Gap | Impact | Plan |
|---|---|---|
| Q-001 not confirmed | Cannot start code; deadline burns (~13h at docs finish) | Owner decision now; recommend BANKER; fallback Rip & Own |
| Q-002/Q-003/Q-004 | No repo/wallet/hosting/name/build login verified | P0.0 15 min; owner login required for Build portal/X/Telegram/host |
| No deploy wallet / no devnet funds yet | Hello deploy + spikes blocked | Create `.keys/deploy.json` + airdrop/owner-approved float in P0.0 |
| 21st retrieval quota 0 today | No more component fetches until daily reset; 14 fetched | Use cached/free; no blockers |
| Payments API gasless eligibility unknown | F-17 may be cut | P0 spike #10; fallback faucet/eSPL/base withdraw; label cut |
| eSPL HouseVault exact flow/API names unverified | P1 design risk | Read installed crate/TS types in P0; spike #5; fallback documented (`TRD T-07`, `SYSTEM-ARCHITECTURE §14`) |
| Multi-asset Oracle feed IDs not pinned | Offer catalog multi-asset risk | P0 fetch `pyth_lazer_list.json`; fallback SOL/USD-only |
| No database/analytics/accounts | Rate limiting best effort without KV | Use KV if env available otherwise per-wallet caps+server budget; document |
| Skills copied across plugin ecosystems may reference missing plugin paths/hooks | Some skills may partially fail when invoked outside Claude | Test only skills you need; skills' own relative files copied; don't enable hooks; ask if a specific skill errors |
| Vercel CLI absent; Build login untested | Deployment/submission risk | Web import; test login now; submit early; buffer 1.5h |
| No time for security audit | Residual risks | Threat tests + honest LIMITS + no overclaim; never fake proof |
| Existing git identity college email | Wrong commit authorship | Set repo-local identity per owner convention before first commit |

## 7. Maintenance of this document

Update when: Q-001 decided; program/app scaffold created; repo/program IDs/mint/vault addresses known; hosting URL live; 21st quota/ids change; skills mirror changes; a tool gets installed/removed; P0/P1 gates pass. Keep secret-free. Add actual absolute paths/signatures/links only when observed. Link new docs from `docs/00-START-HERE.md` and `README.md`; mirror to bundle `14-SETUP-AND-CLAUDE-TOOLKIT.md` when changed significantly.
