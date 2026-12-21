# Claude Code toolkit: catalogue for later setup

> **Built:** 24 Oct 2026, during the Pickle City research.
> **What it covers:** every tool you've mentioned, plus the ones the research found. Each has the link, what it does, when to use it, the install command and the risks.
> **Sources:** install commands are copied from each repo's own README (checked 24 Oct 2026). Star counts were checked with `gh` the same day.
> **Pickle City decisions:** `~/picklecity-rebuild/02-research/03-setup-decisions.md`. **Full research:** `~/picklecity-rebuild/02-research/02-tooling-skills-repos.md`.

## How to use this list
1. **Pick by project need, not by hype.** Star counts on 2026 skill repos are inflated: 100k–376k stars in a few months.
2. **Install at project scope.** Read the plugin's hooks first: `hooks/` or `.claude-plugin/`. Hooks run on every prompt or tool call, and that is where tokens and risk come from.
3. **Turn telemetry off** before first run (see "Telemetry block" at the end).
4. **Beware lookalikes:**
   - `rea-tools/rea` shipped a trojan;
   - Graphify's real PyPI package is **`graphifyy`** (double y);
   - "shadcn MCP" on shadcn.io is a paid third-party product, not the official one.
5. **Only one process framework at a time:** Superpowers *or* BMAD *or* Spec Kit. Stacking them gives conflicting instructions.

---

## A. Already set up on this machine
| Tool | What | Status / how to use |
|---|---|---|
| **Exa** (search) | Neural web search; MCP + CLI | MCP at user scope; CLI `~/bin/exa search "q" -n 8 --highlights`, `exa fetch URL`. Key in `~/.config/exa/key` |
| **Context7 MCP** | Current library docs (Next.js, Drizzle…) | Connected |
| **Playwright MCP** · github.com/microsoft/playwright-mcp | Real browser for agents: navigate, click, screenshots | Connected (`claude mcp add playwright npx @playwright/mcp@latest`). One browser shared across agents; for parallel work use your own headless script (e.g. `~/picklecity-rebuild/tools/shoot.js`) |
| **graft 0.21.1** (now **Trail-Code**) · github.com/trailhq/Trail-Code | A code map for agents: who calls what, `file:line`, cheap file skeletons | `graft build .` then `graft ask "<question>"`, `graft skeleton <file>`, `graft callers <symbol>`. Telemetry already off. Skips `.gs` files |
| **Trail of Bits security skills** · github.com/trailofbits/skills | insecure-defaults, supply-chain-risk-auditor, static-analysis (Semgrep/CodeQL), differential-review, sharp-edges, agentic-actions-auditor | Installed user-wide. Run before any deploy |
| **Anthropic example-skills + document-skills** · github.com/anthropics/skills | Includes **frontend-design**, webapp-testing, docx/pdf/pptx/xlsx, canvas-design, theme-factory, skill-creator… | Installed |
| Built-ins | `/code-review`, `/security-review`, `/simplify`, claude-api skill, dataviz skill, plan mode | Always available |

---

## B. Context and understanding code
| Tool | Link | What it does | Use when | Install | Watch out |
|---|---|---|---|---|---|
| **graft / Trail-Code** | github.com/trailhq/Trail-Code (10.7k★, MIT) | Code graph + (≥0.22) "learnings" saved from sessions; `trail check` flags diffs that contradict past decisions | Any repo over a few thousand lines; big legacy code | `npm install -g @trailhq/trail-code` then `trail init --dry-run`, then **`trail init --agents claude --no-global`** | Without `--no-global` it writes **machine-wide hooks** into `~/.claude/settings.json`. `trail init` also reads your past session transcripts and PR comments; decline if unwanted. Opt-out telemetry: `trail telemetry disable` |
| **Graphify** | github.com/Graphify-Labs/graphify · graphify.com (134k★, Apache-2.0) | Code + docs + PDFs → knowledge graph, `GRAPH_REPORT.md`, interactive `graph.html` | A large multi-repo codebase where you want a picture of it | `uv tool install graphifyy` then `graphify install --project` | The doc pass sends docs to the first LLM key it finds (including Moonshot/China): set `GRAPHIFY_BACKEND=none`. A hook fires before every Read/Grep/Glob. 1,600+ open issues |
| **REA** (the viral "reverse engineer anything") | github.com/morluto/rea (376k★, MIT) | Inspect software **without source**: binaries (Ghidra/IDA/Hopper), Electron/JS, APKs, websites, HAR, WASM | Only when you have a binary/app and no source, and it's legal to inspect | `npx rea-agents setup` | Fake lookalike repo `rea-tools/rea` = trojan. Don't use on third-party apps you have no rights to. Flutter: build identification only |
| **code-modernization** (Anthropic) | claude-plugins-official/plugins/code-modernization | Legacy code → business-rule cards (Given/When/Then with `file:line`) → proof that old and new behave the same | Rewriting a legacy system with no docs | `/plugin install code-modernization@claude-plugins-official` | Telemetry hooks on every prompt: `CODE_MODERNIZATION_TELEMETRY=0`. Multi-agent, so token-heavy |

## C. Design and UI quality
| Tool | Link | What it does | Use when | Install | Watch out |
|---|---|---|---|---|---|
| **frontend-design** (Anthropic) | github.com/anthropics/claude-code/tree/main/plugins/frontend-design | Anti-template design direction: palette, type, layout, writing; lists today's "AI default" looks to avoid | **Every** new UI | Already installed (as part of example-skills). Or `/plugin install frontend-design@claude-plugins-official` | None (prompt only) |
| **Impeccable** | github.com/pbakaus/impeccable · impeccable.style (86k★, Apache-2.0) | 24 design commands (`critique`, `audit`, `polish`, `typeset`…) + a deterministic 62-rule "slop detector" | Polishing an existing product UI | `npx impeccable install`, or `/plugin marketplace add pbakaus/impeccable` then install from `/plugin` | Hooks after every UI edit + at Stop: start with them **off**. Telemetry: `npx impeccable telemetry off` / `DO_NOT_TRACK=1`. Downloads a native engine to `~/.impeccable/bin` |
| **Hallmark** | github.com/Nutlope/hallmark (31.6k★, MIT) | Anti-slop design skill with page "macrostructures" and an eval harness | Second opinion on art direction | `npx skills add nutlope/hallmark -g` | Page-oriented; less suited to dense ops UIs |
| **/awwwards + /jury** | github.com/juliobsz/skills (926★, MIT) | `/awwwards`: award-level marketing sites (Next.js/Astro + GSAP/Lenis/WebGL, screenshot QA to 8/10). `/jury`: scores any site like an Awwwards jury with real measurements | A landing page, portfolio or launch site. `/jury`'s `shoot.mjs` + `audit.mjs` scripts are a free QA check (LCP/CLS, axe, tap targets) for any site | `npx skills add juliobsz/skills -g` (or `-g --skill jury` for one) | "Heavy token use", says its own README. Not for app/dashboard UIs. The skills CLI has telemetry: `DO_NOT_TRACK=1` |
| **UI/UX Pro Max** | github.com/nextlevelbuilder/ui-ux-pro-max-skill (140k★) | Searchable library: styles, palettes, font pairs, UX rules | A quick lookup of patterns | See README | Its `stack/` template grants `Read(//home/**)` and enables every project MCP: **don't use the template**. Independent tests: noisy output |
| **Taste Skill** | github.com/Leonxlnx/taste-skill (102k★) | Art direction from award galleries; variance/motion "dials" | Marketing pages | See README | Landing-page focus |
| **shadcn/ui MCP** (official) | ui.shadcn.com/docs/mcp | Browse and install components from shadcn and your own registries | Any React/Tailwind app | `npx shadcn@latest mcp init --client claude` | Use the official one only |
| **21st.dev Magic MCP** | github.com/21st-dev/magic-mcp | Community component search + AI generation (paid) | Inspiration only | See README | Prompts go to their servers |
| **Figma MCP** (official) | github.com/figma/mcp-server-guide | Read designs, variables, screenshots; write to the canvas | When a designer works in Figma | `claude mcp add --transport http figma https://mcp.figma.com/mcp` | OAuth to your Figma |
| **Chrome DevTools MCP** | github.com/ChromeDevTools/chrome-devtools-mcp (54k★) | Performance traces, network, console, Lighthouse-style checks | Speed passes on web apps | `/plugin marketplace add ChromeDevTools/chrome-devtools-mcp` then `/plugin install chrome-devtools-mcp@chrome-devtools-plugins` | |
| **OneRedOak design-review agent** | github.com/OneRedOak/claude-code-workflows/tree/main/design-review | A `/design-review` subagent that checks the rendered page (responsive, a11y, consistency) via Playwright | Any UI project | **Copy** `design-review-agent.md` into `.claude/agents/` and adapt it | Plain templates |
| **Vercel agent-skills** | github.com/vercel-labs/agent-skills (33k★) | `react-best-practices` (70 ranked rules), `web-design-guidelines`, `composition-patterns` | Next.js/React projects | `npx skills add vercel-labs/agent-skills` | `web-design-guidelines` fetches its rules from a URL each run; pin a copy |
| **threeui.com** | threeui.com | A catalogue of Three.js/WebGL components and templates | One signature 3D moment on a marketing page | (website) | Check licences; never on low-end phone apps |

## D. Engineering process
| Tool | Link | What it does | Use when | Install | Watch out |
|---|---|---|---|---|---|
| **Superpowers** | github.com/obra/superpowers (304k★, MIT) | Brainstorm → plan → TDD → subagent build with two-stage review → verify before "done" | Long builds where you want strict discipline | `/plugin install superpowers@claude-plugins-official` | A SessionStart hook injects heavy instructions every session. Telemetry: `SUPERPOWERS_DISABLE_TELEMETRY=1` |
| **BMAD Method** | docs.bmad-method.org · github.com/bmad-code-org/BMAD-METHOD (54k★) | Persona agents (product owner, architect, scrum master, dev, QA) from idea → PRD → architecture → stories → build | Big greenfield products with long planning | `npx bmad-method install` (or `npx skills add bmad-code-org/BMAD-METHOD --skill '*'`) | Heavy ceremony, slow start; custom licence (read before client work) |
| **GitHub Spec Kit** | github.com/github/spec-kit (143k★, MIT) | constitution → specify → plan → tasks → implement | Spec-driven teams | `uv tool install specify-cli` then `specify init <project>` | Heavy ceremony |
| **OpenSpec** | github.com/Fission-AI/OpenSpec (73k★, MIT) | Living specs + change folders for existing codebases | Lighter spec-driven work | `npm install -g @fission-ai/openspec@latest` then `openspec init` | Telemetry: `OPENSPEC_TELEMETRY=0` |
| **unlazy** | github.com/Leonxlnx/unlazy (4.1k★, MIT) | Acceptance-gate files + a "Depth Tree" that gives every sub-task the full budget + a Stop hook that blocks finishing until gates pass | Rarely: huge audits where completeness matters more than cost | `npx skills add Leonxlnx/unlazy` | Multiplies tokens by design; the Stop hook forces extra rounds |
| **feature-dev** (Anthropic) | claude-plugins-official/plugins/feature-dev | 7-phase feature flow with explorer/architect agents | Feature work in a big codebase | `/plugin install feature-dev@claude-plugins-official` | Overlaps Superpowers |
| **pr-review-toolkit** (Anthropic) | claude-plugins-official/plugins/pr-review-toolkit | 6 reviewers incl. **silent-failure-hunter** and type-design-analyzer | Any production code, especially money code | `/plugin install pr-review-toolkit@claude-plugins-official` | Official |
| **code-review** (Anthropic) | claude-plugins-official/plugins/code-review | Parallel review agents with confidence scoring | Every PR (the built-in `/code-review` is similar) | `/plugin install code-review@claude-plugins-official` | |
| **security-guidance** (Anthropic) | claude-plugins-official/plugins/security-guidance | Warnings on edits + an LLM diff review at every Stop | Release branches | `/plugin install security-guidance@claude-plugins-official` | Hooks on every Bash call; spends Opus tokens every turn |
| **claude-md-management** (Anthropic) | claude-plugins-official/plugins/claude-md-management | Audit and refresh CLAUDE.md | Long-lived projects | `/plugin install claude-md-management@claude-plugins-official` | |
| **LSP plugins** (Anthropic) | claude-plugins-official: typescript-lsp, pyright-lsp, gopls-lsp, rust-analyzer-lsp (installed)… | Real go-to-definition and type errors for the agent | Typed codebases | `/plugin install typescript-lsp@claude-plugins-official` (needs `npm i -g typescript-language-server typescript`) | |
| **addyosmani/agent-skills** | github.com/addyosmani/agent-skills (110k★, MIT) | 26 engineering skills (ADRs, observability, hardening…) | Cherry-pick 2–3 as files | See README | Ships its own hooks; overlaps Superpowers |

## F. UI component sources (copy-the-source registries and building blocks)
All the shadcn-style registries below install **source files you own** (`npx shadcn@latest add @<registry>/<item>` after adding the registry to `components.json`), so there's no runtime lock-in. Judge each component by its accessibility, its bundle cost and whether its motion *means* something.

| Source | Link | What it is | Use when | Verdict for app/dashboard work | Watch out |
|---|---|---|---|---|---|
| **shadcn/ui** | ui.shadcn.com (126k★, MIT) | The base component system; Radix *or* Base UI primitives; blocks; charts (Recharts) | Every React app, as the foundation | **USE** as the base, restyled to your own tokens | The default look is recognisable; always re-token it |
| **Base UI** | github.com/mui/base-ui (11k★, MIT, very active) | Unstyled, accessible primitives from the MUI/Radix/Floating UI people | As the primitive layer under shadcn | **USE** | |
| **Bklit UI** | bklit.com · github.com/bklit/bklit-ui (1.8k★, MIT) | 16 chart types built on **visx + d3 + Motion + Number Flow**: area, bar, line, **live line**, **heatmap**, **gauge**, ring, funnel, sankey, radar…; a chart "studio" | Dashboards that must look designed, not default Recharts | **USE** for dashboards (e.g. utilisation heatmap, live money line, gauge for courts used) | Young; check each chart's keyboard and screen-reader behaviour and its bundle size; apply the dataviz skill's rules |
| **Number Flow** | github.com/barvian/number-flow (7.8k★) | Animated number transitions | KPI tiles, money totals that update live | **USE**: motion that means "this number changed" | |
| **Motion** (ex-Framer Motion) | github.com/motiondivision/motion (34k★) | The animation library | The few transitions that explain a change | **USE**, sparingly | Don't animate everything |
| **Sonner** | github.com/emilkowalski/sonner (13k★) | Toasts | Confirmations ("₹2,000 saved · receipt sent") | **USE** | |
| **Vaul** | github.com/emilkowalski/vaul (8.7k★) | Mobile drawer / bottom sheet (used by shadcn's Drawer) | Mobile bottom sheets | **MAYBE** | Its README says **unmaintained** (last push Oct 2025). Prefer a Base UI dialog or a small Motion sheet |
| **cmdk** | github.com/dip/cmdk (13k★) | Command palette | Desktop search-everything | **USE** for owner/admin views | |
| **React Aria** | github.com/adobe/react-spectrum (16k★) | Accessibility-first hooks (date/time pickers, number fields) | Hard inputs (date ranges, Indian number formats) | **MAYBE** | Heavier API |
| **Kokonut UI** | kokonutui.com · github.com/kokonut-labs/kokonutui (2.2k★, MIT, active) | 102 animated components (Tailwind + Motion + shadcn): tear-to-confirm button, wheel picker, detent dial, AI inputs, backgrounds | Cherry-picking one tactile interaction (e.g. a confirm gesture for a money action, a wheel time-picker) | **CHERRY-PICK ONLY** | Many pieces are effects; adopting it wholesale gives the "animated AI-site" look |
| **Componentry** | componentry.dev · github.com/harshjdhv/componentry (617★, MIT) | Animated effects (particle typography, cursor effects) | One hero moment on a marketing page | **SKIP** for apps | Effects, not product UI |
| **Tremor** | github.com/tremorlabs/tremor (3.7k★) · tremor-npm (16k★) | Dashboard components + charts | Older dashboards | **SKIP** for new work | The npm package hasn't been pushed since Jan 2025 |
| **21st.dev** | 21st.dev | Community component marketplace + paid AI builder | Inspiration | **SKIP** as a source | Mixed quality and licences |

## E. Data and automation
| Tool | Link | What it does | Use when | Install | Watch out |
|---|---|---|---|---|---|
| **api-anything** | github.com/goodnight000/api-anything (1.4k★, not on npm) | Learns a website's private requests so an agent can call the site like an API | Research agents pulling public data repeatedly | `git clone https://github.com/goodnight000/api-anything.git && cd api-anything && npm ci && npm install -g "$(npm pack --silent)"` | Terms-of-service risk on sites you don't own; it stores logged-in sessions; never on bank or partner portals |

---

## Quick picks by project type
| Project | Use | Skip |
|---|---|---|
| **Client web app / dashboard** (like Pickle City) | frontend-design, shadcn MCP, Playwright screenshots, `/jury` scripts for QA, pr-review-toolkit, typescript-lsp, Trail of Bits before deploy, graft once code is big | BMAD, unlazy, 3D |
| **Marketing / landing site** | `/awwwards` + `/jury`, frontend-design, Taste Skill or Hallmark, threeui for one 3D moment, Chrome DevTools MCP for speed | Process frameworks |
| **Legacy rewrite without docs** | code-modernization, graft/Trail-Code, a differential test old vs new | REA (unless there's no source) |
| **No source, only an app/binary** (legal) | REA | |
| **Big greenfield product, many people** | Superpowers *or* BMAD *or* Spec Kit (one only), feature-dev agents, OpenSpec | Stacking frameworks |
| **Security-critical** | Trail of Bits skills, security-guidance on release branches, `/security-review` | |
| **Hackathon, multi-chain agent product** (like Bunker) | hackathon-helper, native-services-js, agent-kit-plugin, Context7, Exa (capped), diagram-design + mermaid-cli, 21st-pool, dataviz, Neon, Trail of Bits before submit, a sponsor matrix + `sponsor:check` | Process frameworks, big multi-agent workflows |

## Telemetry block (add to a project's `.claude/settings.json` → `"env"`, or your shell profile)
```json
{ "env": {
  "DO_NOT_TRACK": "1",
  "IMPECCABLE_NO_TELEMETRY": "1",
  "OPENSPEC_TELEMETRY": "0",
  "CODE_MODERNIZATION_TELEMETRY": "0",
  "SUPERPOWERS_DISABLE_TELEMETRY": "1",
  "GRAPHIFY_BACKEND": "none"
} }
```
Also run `trail telemetry disable` (Trail-Code) and `npx impeccable telemetry off`. Note: `DISABLE_TELEMETRY=1` also turns off Claude Code's own usage telemetry.

## G. Launch videos & design review (added 12 Nov 2026)
Quick pick for a ≤3-minute hackathon demo tonight: **Brag** (fastest, auto-builds the video from your project). Fallback: **Remotion** if you already work in Node/React. Nothing else here records your screen.

| Tool | Link | What it does | Use when | Install / with Claude Code | Cost / licence | Watch out |
|---|---|---|---|---|---|---|
| **Brag** (`/brag`) | github.com/latent-spaces/brag (~21k★, 1.6k forks) | Agent skill: turns a project into a short launch video (music, motion, share copy), built on Hyperframes | Hackathon or launch demo from a repo or site | `npx skills add https://github.com/latent-spaces/brag --skill brag`, or the Claude Code plugin marketplace. Needs Node 22+ and FFmpeg | MIT | Runs third-party `npx` tooling and lets the agent write files and render. Optional hosted service letsbrag.app gets your site link. Review code first. No last-activity date shown |
| **Remotion** | remotion.dev · guide: milleemd.com/guides/claude-x-remotion/ | Code-based video editor (React): footage, captions, graphics, render. The guide has you describe edits to Claude Code | Repeatable, code-controlled video; more control, more setup | Node.js + ffmpeg + Chrome, then follow remotion.dev setup. Describe edits to Claude Code | Free for individuals and teams of up to 3. Company License for 4+ people (usage-priced) | Needs coding. Not a screen recorder. Third-party sites quote conflicting prices: check remotion.dev/license |
| **Happy Zebras Director** | happyzebras.com/director/ | Free guide: record one phone take, Claude cuts, captions, frames, adds graphics and sound | Talking-head or brand videos, not screen demos | Paste the guide link into Claude Code and follow it. It asks before irreversible steps | Free guide; no licence shown | Built for creators filming themselves |
| **Reel Studio** | getreelstudio.com | Desktop app (Mac Apple silicon, Windows): turns talking-head footage into a reel with captions, b-roll, music | Short-form talking-head reels | Not an MCP or skill. Drives the Claude Code or Codex desktop app using your existing plan | $20/mo, 14-day refund. AGPL v3 (MIT up to 0.1.4). Buildable free from source | Not a screen recorder. Paid on top of your Claude plan |
| **Obscura** | github.com/h4ckf0r0day/obscura (Apache-2.0) | Rust headless browser engine (V8, CDP, Puppeteer/Playwright compatible) for scraping and agents | **Not a demo-video tool** | Do not install for this project | Apache-2.0 | **Dual-use:** stealth, anti-detect and tracker-blocking features evade bot detection. Unknown maintainer. Skip unless you have a clear, permitted scraping need |
| **landing-craft skill** (Notion) | app.notion.com/p/landing-craft-skill-40c9e40f62df81cd927fcce40f58e787 | Could not read: page has no readable body (login or not loaded) | Landing page design | n/a | n/a | **Link only, not verified** |
| **Better Interface** (Figma skill 61238) | figma.com/community/skill/61238/better-interface | Could not verify: Figma page returned 403 | UI polish | n/a | Unknown | **Link only, not verified** |
| **Find Animation Opportunities** (68151) | figma.com/community/skill/68151/find-animation-opportunities | Figma's blog: finds where to animate and where not to. Third-party listing: read-only, proposes animation recipes, credited to Emil Kowalski | Motion review of a landing or UI | Figma page 403. No Figma listing found in search | Unknown | Figma page not verified directly |
| **Superfuture Design Review** (65434) | figma.com/community/skill/65434/superfuture-design-review | Figma's blog credits Superfuture (Joey Primiani). Ranks findings from blocking to polish, each with a fix. Runs in Figma Agent or Figma Make | Landing or UI design review | Figma page 403. Run in Figma Agent or Make after selecting screens | Unknown | Figma page not verified directly |
| **Bento Board UI** (72022) | figma.com/community/skill/72022/bento-board-ui | Could not verify: page 403, search found nothing | Bento-grid layouts (unconfirmed) | n/a | Unknown | **Not confirmed to exist. Link only** |
| **Accessibility Review** (75662) | figma.com/community/skill/75662/accessibility-review | Could not verify: page 403 | Accessibility review of UI | n/a | Unknown | **Link only, not verified** |

Figma skill pages returned HTTP 403 to our fetch tool, so their details come from secondary sources and need a check in a browser before use.

## H. Lean context kit + design skills + token rules (added 30 Nov 2026)
**One command for a new project:** `~/Documents/templates/context-kit/new-project.sh <dir> "<Name>"` → AGENTS/CLAUDE with token rules, 3 hooks, 15 skills, notebook skeleton, screenshot tool, graft map. Details: `~/Documents/templates/context-kit/README.md`. First used on `~/logithon-2026`.

### Token-saving rules (in the kit's CLAUDE.md)
| Rule | Why |
|---|---|
| Opus plans and reviews; Sonnet builds; `Explore` subagent for searches | Most tokens go to building; Sonnet is enough there |
| `graft map` → `graft ask` / `skeleton` / `callers` → read line ranges | `graft build` (no `--deep`) is $0 and replaces whole-file reads |
| One build phase per session; tick BUILD-PLAN + SESSION-LOG, then `/compact` | Next session needs only START-HERE + one phase |
| SessionStart hook prints `state.json` + last session | No re-explaining context |
| Don't re-read files after editing; `jq` slices of big JSON | Avoids duplicate context |
| Context7 for library docs; capped Exa queries only in research phases | Web search is the most expensive context |
| Fixtures/mocks for paid APIs in dev and tests | No wasted credits (LLM, WhatsApp, payments) |
| Impeccable `detect` per phase, not as an every-edit hook | Hooks on every edit burn tokens |
| Short test output (`--reporter=dot`); screenshots only of changed routes | Less noise in context |

### Design skills in the kit (all project-scope, pinned in `skills-lock.json`)
| Skill | Source | Use |
|---|---|---|
| **frontend-design** (Theo's copy) | `~/Documents/theo design skiill/frontend-design-SKILL.md` | Set direction first: subject, world, one signature moment; type rules |
| **charles-design-laws · charles-unslop · charles-ux-animation · charles-polish** | github.com/LemonFace0309/charles-skills (commit 3769248) | Laws → audit AI tells → motion with UX laws → final polish |
| **impeccable** | github.com/pbakaus/impeccable | `npx impeccable detect <url>` must be clean per phase |
| **hallmark** | github.com/Nutlope/hallmark | Second opinion only when something still looks generic |
| **diagram-design** | github.com/cathrynlavery/diagram-design | Architecture diagrams for docs and decks |
| **unslop** (plugin, optional) | github.com/heydamir/unslop · `claude plugin install unslop --marketplace heydamir/unslop` (older CLI: `claude plugin marketplace add heydamir/unslop` then `claude plugin install unslop@heydamir`) | `/unslop` audit; CC BY 4.0. Install per project |

### 20 UI tricks (murphmaxxing.com/vault/20-ui-tricks-fix-ai-slop-website, read 30 Nov 2026)
Folded into the kit's `DESIGN-SYSTEM.md §1` as 16 hard rules: no purple/gradients/glows/blobs · tinted neutral + one accent < 5% · depth by surface + hairline · no emoji, one icon set · no pill badge, stat banner or fake reviews · plain copy, no hype words · left-align · one primary button 44–48 px · sentence case · not Inter, headings 400–500 · 4-pt spacing · radius by size · one easing `cubic-bezier(0.22,1,0.36,1)`, 120–180 ms / 300–500 ms · one rich product moment.

### Not verified
| Item | Status |
|---|---|
| "10 Free Claude Skills Developers Should Know" (sohailsystems.notion.site) | Page renders only with JavaScript; contents not read. Paste the list to review it |

## I. Set up for Turnstile / QoreChain (added 2 Dec 2026)
| Tool | Scope | Command / where | Use for |
|---|---|---|---|
| graft **0.30.1** | global | `npm i -g @nanonets/graft@latest` | code map, `graft ask/skeleton/callers` (upgraded from 0.21.1) |
| Playwright MCP | project (`~/turnstile/.mcp.json`) | `claude mcp add -s project playwright -- npx -y @playwright/mcp@latest` | click through the app, e2e checks, screenshots |
| Context7 MCP | project | `claude mcp add -s project context7 -- npx -y @upstash/context7-mcp@latest` | current library docs (Next, Drizzle, Hono) |
| shadcn MCP | project (kit) | approve on first `claude` start in the project | components, restyled to our tokens |
| Cloudflare security-audit skill | project | `npx skills add https://github.com/cloudflare/security-audit-skill` | security pass at each phase gate (validates its own findings) |
| Matt Pocock skills | user plugin | `claude plugin install mattpocock-skills@claude-plugins-official` then `/setup-matt-pocock-skills` | TS specs, grill-me, TDD, review |
| `/deeper` skill | user (`~/.claude/skills/deeper`) | hand-written from the "Ambition prompt" doc | make a plan/prompt expert-level; outside check, never self-grade |
| Foundry **forge 1.10.1** | global (`~/.foundry/bin`) | `curl -L https://foundry.paradigm.xyz \| bash && foundryup` | Solidity contracts + tests (QoreChain EVM, chain id 9800) |
| Neon CLI 9.3 | global | `neonctl` (logged in, free plan) | Postgres project/branch + connection strings |
| Railway CLI 5.77 | global | `railway login` (personal account, $5 credit) | always-on services (facilitator, operator, watchtower, indexer, sellers) |
| Vercel / Render / gh CLIs | global | logged in | web hosting / fallback host / repos |
| 21st CLI 1.18 | global | `21st search/get <id>`; `21st usage` for credits; `21st login` to switch account when credits run out | fetch component code (keep 21st internals untouched) |

**Skipped on purpose:** Superpowers (clashes with the kit's loop), Graphify + Claude-Mem (graft + docs notebook cover it), Figma MCP (free seat = 20 calls/month), Mobbin MCP (paid Pro), Framer + Blender MCPs (not for Next.js code).

### Doc method that won (now the default for new projects)
Six-docs order (PRD → TRD → App Flow → UI brief → Backend schema → Implementation plan; flag contradictions before building) + Paradigm Labs depth (one deep SYSTEM-ARCHITECTURE with diagrams and modules, BUILD-PLAN with sub-phases, acceptance checks run for real, cut lines) + d3coy extras (COVERAGE matrix, CLAIMS, JUDGE-QA) + agent-first layout: YAML front-matter, stable IDs (PR/F/US/AC/FL/S/API/T/TH/D/P/E/Q), a `CANON.md` of names, `llms.txt` at repo root.

### Resolved from section H "Not verified"
The Notion "10 Free Claude Skills" page was read on 2 Dec: Cloudflare Security Audit, Ponytail, Matt Pocock, Impeccable, Hallmark, Unslop, Taste Skill, Superpowers, Graphify, Diagram Design (install commands in each repo's README).

---
## I. Added 2 Dec 2026 (Build Before Q-Day, Kavach docs session)
### Doc set that worked (use for any hackathon product)
Kit notebook + these, in `docs/`: `03-SYSTEM/SYSTEM-ARCHITECTURE.md` (shape of the ETHGlobal-winning ADX doc: §0 how to use · ground truth table · requirements word for word + traceability matrix · decisions · principles · stack · repo layout · mermaid master/sequence/state diagrams · modules in depth · data model · authority model · API summary · security · perf budget · observability · env vars · deploy · risks/fallbacks), `04-DELIVERY/BUILD-PLAN.md` (phases → sub-phases with goal/files/acceptance/evidence, IST checkpoints, cut lines, difficulty ranking, phase gate), `04-DELIVERY/BUILD-PROMPT.md` (8-step loop + STOP/NEVER + depth prompt), `03-SYSTEM/{TRD,DATA-MODEL,API,INTEGRATIONS}.md`, `02-PRODUCT/{PRD,WORKFLOWS}.md`, root `THREAT_MODEL.md`, `docs/_local/LOCAL-NOTES.md` (gitignored: local paths, funds, keys). Example: `~/kavach-arena/docs/`.
Completeness checklist: "Six Documents Before Vibe Coding" (PRD, TRD, App Flow, UI brief, Backend Schema, Implementation Plan): Google Doc 1LMxJSz4Wb5EBrVxmNchVcXYn75R0Y1FzhE1LLSU23Dg.

### Prompts
- **Depth prompt** (Felix Rieseberg via the "Ambition Prompt" guide; packaged as `sharpen` in Lauren Tan's pstack, MIT): "I want a deeper version of this task, not a bigger one. Before rewriting it: 1) what would a top professional do that I'm not asking for, 2) the rawest material they'd start from, 3) the specific methods and tools, 4) what, other than you or me, would show the result is right. Then rewrite my prompt to ask for exactly that. Leave choices that are mine open." Use for the hardest build phases.

### Reviewed, verdicts
| Item | Verdict |
|---|---|
| 34 free plugins list (Google Doc 1HB8SyVvZwKad-XF-X6byMGRVkU3SN4ii) | Already covered or not needed for builds: Superpowers, Graphify, Playwright MCP, Karpathy skills, Matt Pocock skills, Unslop, Impeccable. Worth a look: **Ponytail** (less code, `/plugin marketplace add DietrichGebert/ponytail`), **Caveman** (terse answers), **Claude Code Setup** (official recommender). Skip for hackathons: video/3D/Instagram/career tools |
| murphmaxxing "5 essential skills" | Ponytail, Condom (security + legal audit, `/condom quick`), Matt Pocock skills, Karpathy skills, Impeccable. Condom is useful before a public launch |
| MCPs: Mobbin (Pro plan, OAuth, 60 req/min, real app screens), Figma (needs Figma files), Framer (Framer sites), Blender (3D) | Mobbin only if paid; none needed for these builds; shadcn MCP is in the kit |
| "10 Free Claude Skills" Notion (sohailsystems) | Resolved via Exa: agent-browser, ui-ux-pro-max, remotion-best-practices… nothing we need |
| Groq API (free) | Works as the LLM for agent demos: gpt-oss-120b, qwen3.8-27b, gpt-oss-20b (weak, for "fooled model" demos), llama-prompt-guard-2. Keys stored per project in `.secrets/groq.keys` |
| 21st CLI | Logged in; search/get work; AI generate needs credits (0 on free). Switch accounts when the download quota ends |
| Vercel Hobby cron | Daily only: use GitHub Actions cron for */10 jobs |

## J. Added 2 Dec 2026 (Qorescope docs session): only what's new beyond H and I
| Item | How / verdict |
|---|---|
| **murphmaxxing "9 moves from Claude slop"** | 2nd de-slop pass after the 20 tricks. **No cream + orange; no one-italic-serif-word headlines; no fake dashboard in the hero; one real subject, big; a headline that says what it does; one detail only your product could have; a scroll that feeds the next section.** Folded into the kit's DESIGN-SYSTEM rule 17 in ~/qorescope |
| `/deeper` skill | Installed user-level at `~/.claude-usage/skills/deeper/SKILL.md` (manual-only: `disable-model-invocation`) |
| MCP gap | This config dir (`~/.claude-usage`) has no Context7/Playwright MCP (they live in `~/.claude.json`). Put them in each project's `.mcp.json`: `npx -y @upstash/context7-mcp@latest`, `npx @playwright/mcp@latest --headless` |
| Upstash Redis free via CLI | `vercel integration add upstash/upstash-kv --name <x> --plan free -e production -e preview -e development`. The first time, it stops on a terms URL the human opens once → retry |
| Neon via CLI | `neonctl projects create --name <x> --region-id aws-us-east-1 --org-id <org>` then `neonctl connection-string --project-id <id> [--pooled]` piped into `.env` (never echoed) |
| Gotcha: `vercel link` | Appends `.env*` to `.gitignore`, which re-ignores `.env.example`. Delete that line after linking |
| Build prompt per project | Pattern: `~/qorescope/docs/BUILD-PROMPT.md` (copy in templates as `build prompt qorescope.md`). Fixed block (truth sources, 8-step loop, STOP/NEVER, phase gate) + one changing last line `Phases: P0–P2` |
| Doc set that worked (Turnstile + Qorescope) | CANON (all names) · SYSTEM-ARCHITECTURE (main) · BUILD-PLAN (main; lanes, clock cut lines, human tasks) · METHOD/domain spec · DATA-MODEL · API · INTEGRATIONS (signatures read from installed `.d.ts`) · THREAT-MODEL · DESIGN-SYSTEM (with a section-by-section reuse map) · TRD · PRD · WORKFLOWS · DECISIONS · OPEN-QUESTIONS · SCENARIOS · OVERVIEW (plain words) · JUDGE-QA |
| Kit APIs worth knowing (QoreChain, 2 Dec) | sdk 0.14 has `linkAuthenticatorMsgs` (agent link with possession proof in one tx), `ensurePqcRegistered`, `executeEvmMsg`; qoresign `/network` has `verifyMessageWithChain` and `verifySiwqWithChain`; rdk 0.9 `verifySettlementReceipt` must get `{client}` or it returns signature-only/false |

## K. Added 6 Dec 2026 (Bunker docs session, ETHGlobal Agentic Markets): only what's new
| Item | How / verdict |
|---|---|
| `hackathon-helper` plugin | `hackathon-prd` (PRD from the event brief) and `validate-submission` (run before submitting) |
| `native-services-js` plugin (Hedera) | Skills `x402-payments`, `hedera-consensus-service`, `hedera-token-service`: read before writing Hedera calls |
| `agent-kit-plugin` (Hedera Agent Kit v4) | `agent-kit-plugin`, `agent-kit-policy`, `agent-kit-hook`, `agent-kit-v4-migration`. Check the SDK pin first: `@x402/hedera` 2.33 pins `@hiero-ledger/sdk` 2.90.1 |
| `21st-pool` | `~/tools/21st-pool`: search is free, fetch rotates the owner's keys; never run `21st login` or `logout` |
| mermaid-cli | Works with Playwright's cached Chromium plus a puppeteer config with `--no-sandbox`. Validate every `.mmd` before committing |
| Sponsor matrix pattern | One row per sponsor requirement (G/Q/X/H), each with a proof type, plus `proofs.json` → `PROOFS.md` and a `pnpm sponsor:check --strict` gate before the video |
| Repo shape that worked | `AGENTS.md` router (≤60 lines) + `CLAUDE.md` = `@AGENTS.md`; `docs/state.json`; `docs/{architecture,product,design,build,planning,submission}`; `sponsors/<partner>/{README,INTEGRATION,FEEDBACK}.md`; `.gitattributes` with `linguist-documentation` for md/svg/docs so the language bar shows code, not HTML. Example: `~/bunker` |
| Context-kit hooks for a non-kit layout | `~/bunker/.claude/hooks`: session-start prints `state.json` + the latest dated BUILD-LOG entry; prompt log goes to a gitignored `docs/build/PROMPT-LOG.md` |
| Arkiv plugin | Installed; its Mumbai profile ended 10 Nov. Skip unless an event has an Arkiv track |

