# Design, video and skills reference index

Every design, UI, video and skill link shared across the Kavach / AgentX / Q-Day sessions (10 Nov – 5 Dec 2026), in one place.
Paste this file, or point a new session at it, to reuse everything.

Tracking parameters (`fbclid`, `mcp_token`, `utm_*`) were removed from the links on purpose. The clean links work the same.

**Read these two files with this one** (they hold the verdicts and install commands):
- `~/Documents/templates/Claude TOOLKIT.md`: catalogue of every tool, with install commands, verdicts and caveats. Sections C, F, G, H, I and J are the design ones.
- `~/Downloads/VIDEO-PLAYBOOK.md` (copy in `~/niryatiq-video/`): the end-to-end demo-video recipe. Paste it into a session and say "make the video".
- `~/Documents/templates/qorescope-video-playbook.md`: the full Qorescope demo video case study (story, script, ElevenLabs voice, tempo, archive cold open, Remotion ShotSeq, render, QA, shipping). Start here for the next demo video.
- `~/Documents/templates/bunker-video-playbook.md`: the Bunker demo video (ETHGlobal Agentic Markets, 6 Dec 2026): own-voice walkthrough with sponsor proof cards, OBS and Whisper pipeline, form and X launch kit, every gotcha. Newest; read it with the Qorescope one.

---

## 1. Design skills (Claude Code) and where they live

### Installed and pinned (copy the folder into `.claude/skills/` of any new project)
Live copy: `~/kavach-arena/.claude/skills/`. Also bundled by the context kit: `~/Documents/templates/context-kit/new-project.sh <dir> "<Name>"`.

| Skill | Source | Use it for |
|---|---|---|
| frontend-design (Anthropic) | https://github.com/anthropics/claude-code/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md | Every new UI: set the direction (subject, world, one signature moment) |
| frontend-design (Theo's copy) | `~/Documents/theo design skiill/frontend-design-SKILL.md` | Same, the version you prefer. Used for the covers and banners |
| charles-design-laws | https://github.com/LemonFace0309/charles-skills | 20 UX laws as a review procedure |
| charles-unslop | same repo | Make AI-looking UI look designed |
| charles-ux-animation | https://github.com/LemonFace0309/charles-skills/tree/main/skills/charles-ux-animation | Motion, transitions, micro-interactions |
| charles-polish | same repo | Push a working screen from fine to great |
| impeccable | https://github.com/pbakaus/impeccable · https://impeccable.style | Critique/audit/polish commands and the `npx impeccable detect <url>` slop check |
| hallmark | https://github.com/Nutlope/hallmark | Second opinion when a page still looks generic |
| diagram-design | https://github.com/cathrynlavery/diagram-design | Architecture and flow diagrams for docs and decks |
| unslop (optional plugin) | https://github.com/heydamir/unslop | `/unslop` audit |

Non-design skills in the same folder: arch-keeper, context-interview, deep-dive, doc-sync, handoff, start-here, status. User level: `~/.claude-usage/skills/` holds `exa` and `deeper`.

### Design rule articles you shared
- 20 UI tricks to fix AI slop: https://www.murphmaxxing.com/vault/20-ui-tricks-fix-ai-slop-website (folded into the kit's DESIGN-SYSTEM.md §1 as 16 hard rules)
- "9 moves from Claude slop" (murphmaxxing): no cream plus orange, no italic-serif-word headlines, no fake dashboard in the hero, a headline that says what it does. Folded into DESIGN-SYSTEM rule 17 in `~/qorescope`
- 5 essential Claude skills: https://www.murphmaxxing.com/vault/5-essential-claude-skills (Ponytail, Condom, Matt Pocock skills, Karpathy skills, Impeccable)
- UX laws in CLAUDE.md: https://adamhayes.xyz/blog/the-ux-laws-in-my-claude-md
- landing-craft skill (Notion): https://app.notion.com/p/landing-craft-skill-40c9e40f62df81cd927fcce40f58e787 (it could not be read without a login)
- 10 free Claude skills (Notion): https://sohailsystems.notion.site/10-Free-Claude-Skills-Developers-Should-Know-a1aacd34e8b282d7a11b019a684b217a (agent-browser, ui-ux-pro-max, remotion-best-practices; nothing essential)

### Figma community skills (pages return 403 to tools, so open them in a browser)
1. Better Interface: https://www.figma.com/community/skill/61238/better-interface
2. Find Animation Opportunities: https://www.figma.com/community/skill/68151/find-animation-opportunities
3. Superfuture Design Review: https://www.figma.com/community/skill/65434/superfuture-design-review
4. Bento Board UI: https://www.figma.com/community/skill/72022/bento-board-ui
5. Accessibility Review: https://www.figma.com/community/skill/75662/accessibility-review

## 2. Design MCPs

| MCP | Link | Verdict |
|---|---|---|
| shadcn | https://ui.shadcn.com/docs/mcp | Use it. Already in the kit (`npx shadcn@latest mcp init --client claude`) |
| Figma | https://www.figma.com/mcp-catalog/ | Only when the work starts from Figma files |
| Framer | https://www.framer.com/mcp/ | Only for Framer sites |
| Mobbin | https://mobbin.com/mcp | Real app screens for inspiration; needs the paid plan |
| Blender | https://mcp-for-blender.com | 3D only |
| Higgsfield | https://mcp.higgsfield.ai/mcp | AI video and image generation (it was free for a week in Nov) |
| 21st.dev | https://21st.dev (API keys, `21st-pool`) | Paste `~/Documents/templates/21st-dev-components-PROMPT.md` into any project: free search, library, key rotation (owner's decision), integrate re-tokened |

Component libraries (shadcn, Base UI, Bklit charts, Number Flow, Motion, Sonner, cmdk, Kokonut UI…) are in TOOLKIT §F.

## 3. Visual inspiration and reference sites
- https://x.com/rareuiHQ: your friend's posts. Reference for social post design, infographics, mastheads and banners
- https://www.orbio.so/: the product your friend's work is modelled on (clean crypto product UI)
- http://scrolltide.co/: design reference
- https://affine.pro/: workspace app you asked about as a reference
- https://ethbeat.org/stages: L2BEAT-style stages and risk view (reference for Qorescope)
- ETHGlobal showcase refs (layout and pitch): Telescope https://ethglobal.com/showcase/telescope-144tq · L2Vista https://ethglobal.com/showcase/l2vista-vwcqr · Attenuate https://ethglobal.com/showcase/attenuate-n87ab · Leash https://ethglobal.com/showcase/leash-q21er · Aegis https://ethglobal.com/showcase/aegis-93ox5 · AgentKey https://ethglobal.com/showcase/agentkey-qcqpp · Kagi Wallet https://ethglobal.com/showcase/kagi-wallet-tc9fp · MCPay https://ethglobal.com/showcase/mcpay-fun-y16d3

### Your own UI to reuse (local)
- Tessera landing page (D3COY): the two-line headline pattern ("Valid token. / Wrong behaviour."). Repo https://github.com/D3C0Y-1-0/ParadigmShift_D3COY_AbhishekSantoshTiwari, local `~/d3coy`
- ETHGlobal Mumbai landing with a dark/light toggle: `~/ethglobal-mumbai` (screenshots in `design-ref/`)
- NiryatIQ app shell: `~/logithon-2026/src` (what to copy: `~/qday-intel/handoff/04-UI-TEMPLATE.md`), repo https://github.com/Abhishek222983101/niryatiq
- Design systems written for past builds: `~/kavach-arena/docs/03-SYSTEM/DESIGN-SYSTEM.md`, and the same file in `~/qorescope` and `~/turnstile`

## 4. Video, motion and launch-video references

| Ref | Link | What it is |
|---|---|---|
| Claude x Remotion guide | https://milleemd.com/guides/claude-x-remotion/ | Main method: code-driven video edited by Claude (used for every video we made) |
| Brag | https://github.com/latent-spaces/brag | Skill that turns a project into a launch video (Hyperframes) |
| Happy Zebras Director | https://happyzebras.com/director/ | Claude cuts, captions and scores one camera take |
| Reel Studio | https://getreelstudio.com | Desktop app for talking-head reels ($20/mo) |
| Launch video report | https://mint-cycle-7ec.notion.site/launchvideoreport | Analysis of startup launch videos; use it to structure the opening |
| 100 Opus motion prompts | https://app.notion.com/p/uxdesignresources/100-Opus-5-5-Motion-Prompts-406c71d2552d80b7a72dcc649d60960e | Motion-graphics prompt library |
| GitHub repos for Claude videos | https://aashishpahwa.com/bio/guides/github-repos-claude-videos | List of video repos |
| Internet archive playbook | https://novitckii.com/resources/internet-archive/ | Video editing playbook / footage sources |
| SFX: Openverse API | https://go.nicksaraev.com/ig-3-sfx-api | Free sound effects API |
| SFX: Real SFX skill | https://go.nicksaraev.com/ig-3-sfx-skills | Sound-effect skill |
| SFX: earshot | https://go.nicksaraev.com/ig-earshot | Sound effects tool |
| Motion studio doc | https://docs.google.com/document/d/1N2aEojHhhs98ZokIp56wiGyPBL0v9tG1o7LWWdqOYb8/mobilebasic | Google Doc on motion/video skills |
| Cartoon-animation video doc | https://docs.google.com/document/d/1IGTkPBX3wsbeWE9vzVUU5gmUVasMzGb8xnctv3YD-io/edit | Making videos from cartoon animation |
| Five Skills PDF | `~/Downloads/Five Skills, Five Different Worlds.pdf` | HyperFrames and other video skills |
| Skarl demo (style reference) | `~/Downloads/skarl-demo-SnapYT.App.mp4` | Music, sound design and B-roll to copy |
| Fish Audio TTS | https://api.fish.audio/v1/tts | Voice-over (voice ids and settings are in VIDEO-PLAYBOOK §4) |
| OBS video kit | `~/Documents/templates/obs-video-kit/` | Screen recording control (`obs-ctl.mjs`, PROMPT.md, grainy editing doc) |

Finished video projects to copy: `~/kavach-video/` (Kavach, 2:37), `~/niryatiq-video/` (NiryatIQ, 2:58).

## 5. Docs, planning and build-prompt references
- "Six Documents Before Vibe Coding" (PRD, TRD, app flow, UI brief, backend schema, implementation plan): https://docs.google.com/document/d/1LMxJSz4Wb5EBrVxmNchVcXYn75R0Y1FzhE1LLSU23Dg/mobilebasic
- 34 free plugins list: https://docs.google.com/document/d/1HB8SyVvZwKad-XF-X6byMGRVkU3SN4ii/mobilebasic (verdicts in TOOLKIT §I)
- Skills/toolkit doc: https://docs.google.com/document/d/1Klo56hQ0rl9vQBrQbnQgzvRbNHuCG2r2T84pv7Q3V8M/edit
- Build prompts per project: `~/Documents/templates/build prompt *.md` (best pattern: `build prompt qorescope.md`)
- System architecture prompt templates: `~/Documents/templates/system arch prompt template !!` and the `sys arch for …` files
- Context kit: `~/Documents/templates/context-kit/README.md`

## 6. Other tools you shared
- https://handy.computer/: voice dictation into the CLI
- https://github.com/h4ckf0r0day/obscura: Rust headless browser. Verdict: skip (stealth/anti-detection features)
- https://github.com/csr1010/whatsapp-ai-agent-sdk: WhatsApp agent SDK (AgentX research)

## 7. Your project links (for portfolio and reuse)
| Project | Live | Code | Video |
|---|---|---|---|
| Kavach (Q-Day, AI Agents) | https://kavach-arena.vercel.app · https://build.qorechain.io/p/kavach | https://github.com/Abhishek222983101/kavach-arena | https://youtu.be/P8EVEqjRRSk |
| Turnstile (Q-Day, Protocol Builders) | https://turnstile-seven.vercel.app | https://github.com/Abhishek222983101/turnstile | https://youtu.be/iiFPC542Xms |
| Qorescope (Q-Day, Quantum Pass) | https://qorescope.vercel.app | https://github.com/Abhishek222983101/qorescope | https://youtu.be/-1CQ2PhdwBE |
| Kavach Vault (Q-Day drill) | https://abhishek222983101.github.io/kavach-vault/ | https://github.com/Abhishek222983101/kavach-vault | https://abhishek222983101.github.io/kavach-vault/video/ |
| Kavach AgentX | https://kavach-agentx.vercel.app | https://github.com/Abhishek222983101/kavach-agentx | |
| NiryatIQ | | https://github.com/Abhishek222983101/niryatiq | `~/Downloads/NiryatIQ_Pitch_Video.mp4` |
| Agentic Data Exchange (ETHGlobal Mumbai) | | https://github.com/Abhishek222983101/agentic-data-exchange | |
| Bridgify | | https://github.com/Abhishek222983101/bridgify-dev | |

Hackathon pages: Q-Day https://build.qorechain.io · AgentX https://hack4hack.com/hackathons/agentx-hackathon-2026-hooc · QoreChain on X https://x.com/QoreChain
