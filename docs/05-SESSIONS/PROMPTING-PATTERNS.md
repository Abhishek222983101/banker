---
doc: prompting-patterns
status: filled
last_updated: 2026-12-21 21:14 UTC
confidence: medium (observed in this project's prompts; assumptions labelled)
---

# Prompting patterns

> How the owner thinks/asks/decides in this project; describe behaviour, no psychoanalysis. Source: this session's user messages + workspace/research instructions. `[OBSERVED]` conversation/doc artifacts; `[ASSUMED]` inference; `[UNKNOWN]` not observed.

## 1. How they ask for things
- **Typical prompt:** long, context-rich, bulleted briefs with links, constraints, local paths, screenshot references, and explicit deliverables (e.g., "need a really high-quality, showy, novel, product-grade idea... integrate all MagicBlock stack", "create full product-grade docs, 21st plan, phase-by-phase build plan, diagrams, setup context, copy Claude toolkit into templates, mirror all Claude skills/workflows into OpenCode").
- **Context style:** jumps to a demanding outcome but supplies substantial raw material (Google Docs, Notion, local repos, templates, 21st keys) and expects the agent to read it rather than guess.
- **Outcome vs implementation:** outcome-first with hard constraints (deadline, devnet, design shell, no slop, no keys leaked) and leaves implementation choices to agent when they are reversible; asks for honest assessment ("assess whether BANKER is genuinely better than competitors").
- **Examples:** `[OBSERVED]` "Use all supplied links/docs/screenshots, `/home/arch-nitro/Documents/templates/`, and `/exa`; avoid hallucination by documenting sources/conflicts." · "All MagicBlock stack pieces coherently; beat partner/pre-existing/repeat-winner competition." · "Find 'og Claude toolkit' and paste/setup guide into template sections; install/mirror Claude skills+workflows into OpenCode."

## 2. Recurring phrases and what they mean
| Phrase | Likely meaning | What to ask next |
|---|---|---|
| "high quality, showy, novel, product-grade" | Not a generic CRUD demo; wants a memorable product with real use case and visual signature | Which judge criterion/moment must land? |
| "integrate all MagicBlock stack" | Every primitive should have a genuine job/proof, not badges | Which are non-negotiable vs cut-if-behind? (Q-006) |
| "avoid hallucination / document sources/conflicts" | Source-linked truth labels; cite raw evidence; live-facts can beat stale docs | "Which source wins if docs disagree?" |
| "product-grade docs / phase-by-phase / subphases / acceptance gates" | Six-documents + detailed implementation plan and cut lines before code | Owner decisions needed at each gate? |
| "Bunker/Qorescope/innomax-fuellens" | Reuse neutral light shell, hairlines, fonts, Bunker landing structure + one new hero; no purple/gradients/glows/slop | Final name/accent Q-004 |
| "21st.dev toolkit/API keys correctly" | Read `21st-dev-components-PROMPT.md`, search free, wishlist, fetch with key rotation, log ids/authors/licences, never print/commit keys | None; agent handles key rotation |
| "mirror skills/workflows into OpenCode" | Copy real skills/commands into `~/.config/opencode/`; no missing skills | Which plugin hooks/agents if any? |

## 3. What they care about most
- **Ambition/showiness/product quality:** `[OBSERVED]` repeated emphasis; wants a winning, memorable format, not a weekend toy.
- **All-primitive coherence / sponsor fit:** `[OBSERVED]` wants every MagicBlock surface load-bearing, real use case, beat partners/pre-existing winners.
- **Truth and proof:** `[OBSERVED]` sources/conflicts, no hallucination, proof/explorer/limits; check-docs and research rigor.
- **Speed to deadline:** `[OBSERVED]` hard deadline, target early submit, phase gates/cut order; wants docs now so build is unblocked.
- **Visual craft:** `[OBSERVED]` specific design refs, 21st components, no AI slop.
- **Control of risky actions:** `[OBSERVED]` no secrets in logs/docs, no app code before concept confirmation; `[ASSUMED]` wants a clear go/no-go recommendation, not endless questions.

## 4. What they tend to ignore / delegate
- `[OBSERVED]` Delegates detailed technical design/tooling choices to agent, expecting best-practice defaults and documented assumptions.
- `[OBSERVED]` May not pre-answer setup prerequisites (repo, X, Telegram, deploy wallet, hosting login) until prompted; must be surfaced as time-critical Q-002/Q-003.
- `[ASSUMED]` Risk management: asks for honest verdict; accepts cut lines/pivot rule rather than fake completeness.
- `[ASSUMED]` Edge cases/security: expects agent to push (threat model, no fake privacy, rate limits, fallback paths) even if not mentioned each time.

## 5. Decision style
- **Fast/decisive once options laid out:** `[OBSERVED]` sharp scope/constraints; `[ASSUMED]` prefers a recommendation plus options, decides in chat.
- **Evidence-driven:** `[OBSERVED]` asks for a stress-test/verdict vs competitors and source/conflict documentation; `[ASSUMED]` responds to concrete counts/signatures/screenshots more than hype.
- **Reversals:** `[OBSERVED]` changed direction from generic "5 obvious ideas" to higher-ambition concept search and required all-primitives + product grade; `[ASSUMED]` willing to pivot if evidence says BANKER fails hard gates.
- **Saying no / changing:** not observed directly on this project (`[UNKNOWN]`).

## 6. Technical vocabulary
| Word they use | What they seem to mean | Correct term | Notes |
|---|---|---|---|
| "PER" / "TEE" | MagicBlock private ER with Intel TDX permissions | Private Ephemeral Rollup / Ephemeral Permission | Not ZK; operator trust |
| "all MagicBlock primitives" | ER, PER, VRF, Pricing Oracle, eSPL, Payments API, Session Keys, Hydra, Magic Actions, Ephemeral Accounts, Magic Router (+ optional SOAR) | same | Must have named job + proof or labelled cut |
| "product-grade docs" | Six documents + architecture/diagrams + acceptance gates + cut order + setup | same | Google Doc "Six Documents Before Vibe Coding" |
| "21st plan" | Shortlist/search/fetch/adapt re-token plan + attributions | same | Keys never printed; quota 2/key/day |
| "Bunker shell" | Neutral light shell/type/hairlines structure, not its blue/threat content | Bunker-family shell | See DESIGN-SYSTEM/known refs |
| "Claude toolkit" | og `Claude TOOLKIT.md` + context-kit/design skills refs | same | Copied to templates/raw/toolkit |

## 7. What they call things
| Their word | Product term | Where |
|---|---|---|
| "show", "game show" | BANKER live onchain game show | PRD/landing |
| "cases", "Banker", "audience" | CaseBook, Banker offer formula/line, AudienceRoom/PredictionBox | DATA-MODEL/PRD |
| "the proof" / "proof page" | `/proofs` + `proofs.json`/tx evidence | BUILD-PLAN/PROOF |
| "stack" | MagicBlock primitives map | SYSTEM-ARCHITECTURE |
| "Q-001" | owner concept confirmation | OPEN-QUESTIONS |

## 8. How to communicate
- **Best format:** concise status + link/path to real artifact + one clear recommendation/next decision; short bullets/checklists; screenshots/rendered diagrams for visual claims.
- **Overwhelms:** walls of unverified detail; asking many questions without a recommendation; unsourced claims; key values anywhere.
- **Reassures:** real evidence (signature, test, screenshot, exact file), honest limit/cut, tight timebox with pivot rule, no secret leakage.
- **Hard messages:** lead with the evidence + verdict + options + cost/time; e.g., "hard gate X failed twice; contract says pivot to Rip & Own or cut Y; recommend pivot now to protect deadline."

## 9. Recurring requests
| Request | How often | What they want | Current answer |
|---|---|---|---|
| Beat field / be remembered | Repeated | Novel, showy product + all stack | BANKER verdict; stress-test docs |
| Docs before code | Repeated | Complete self-sufficient context | Docs set done; Q-001 pending |
| Use supplied refs/sources | Repeated | No invention; cite conflicts | Research bundle + truth labels |
| Use 21st properly | Repeated | Search/fetch/adapt/log within keys | 14/14 fetched; 5 adapt/2 spare/7 rejected logged |
| Mirror Claude skills/toolkit | Once this round | OpenCode mirror + templates copy | 114 skills + 3 commands; toolkit copied |

## 10. Reversals/contradictions
| Date | First ask | Later ask | What probably changed | Handling |
|---|---|---|---|---|
| 2026-12-21 | Initial shortlist Rip & Own / Bank Run | "really high-quality, showy, novel, product-grade ... beat partner/pre-existing" | Ambition bar raised | Round 2 12-concept search → BANKER primary; Rip & Own fallback |
| 2026-12-21 | BANKER dark baize/warm black stage in research 13 | Owner UI refs: neutral light shell, Bunker structure, Instrument Serif/Allo, no purple/gradients/glows | Design direction clarified | DESIGN-SYSTEM: light shell + contained baize stage, one rich moment |
| 2026-12-21 | Docs empty placeholders, awaiting idea | Request full docs/21st/diagrams/setup/mirror before build | Wanted context ready before code | Docs complete; architecture refinements D-011 marked `[ASSUMED]` pending Q-001 |

## 11. What they are trying to prove (assumed)
- To judges: a fresh, ambitious, complete product that beats established/partner builds on craft and proof.
- To MagicBlock: their whole stack can run a flagship consumer format, not just a toy integration.
- To themselves/portfolio: repeatable process/context kit that turns a hard idea into product-grade docs/build fast.
- `[ASSUMED]`; no direct statement of internal motivation.

## 12. Advice for next person
1. Do not start with 20 questions: give the Q-001 recommendation + missing owner inputs (Q-002/003/004) in one short decision block; default reversible choices and list them as `[ASSUMED]`.
2. Treat "all primitives" as a scope risk: run P0 hard gates early, cut honestly and label; never fake privacy/proof to satisfy ambition.
3. Keep every status claim tied to an artifact/path; docs are only complete when sketches are labelled proposed.
4. Respect design rules strictly: no purple/gradients/glows/emoji/fake data; the stage is the only rich moment; refs are Bunker/Qorescope/innomax.
5. Protect deadline: target 08:00–08:30 UTC submit, buffer 1.5h; owner setup latency is the biggest non-technical risk.

## Change log
| Date | Change | Source |
|---|---|---|
| 2026-12-21 | Filled v1 from this project's brief and artifacts | Conversation + workspace docs |
