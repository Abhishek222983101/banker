---
doc: landing-spec
status: filled
last_updated: 2026-12-21 21:52 UTC
structure: Bunker/Qorescope/innomax-fuellens section order; new hero/stage + BANKER copy
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# LANDING SPEC — BANKER `/`

> **Bunker-family landing shell, one new hero.** Keep Bunker's rhythm (quiet shell, evidence/proof rhythm, judge path, FAQ, final CTA, halftone footer); replace every word/number/icon; change the **hero + accent + one stage moment**. Read `DESIGN-SYSTEM.md` §0–§5 first. Copy below is a draft; at build verify every live number/link and remove anything not true. No unbanned hype words; no fake stats/testimonials/logos.

## 0. Page job and success

- **Job:** in 10 seconds, a judge or viewer understands the format, sees the signature show moment, and has one obvious next action (play a case or join audience).
- **Primary CTA:** **Play a case** → `/play` (emerald, one filled button on page).
- **Secondary CTA:** **Watch live** → current live `/episode/[id]/watch` if a live episode exists; otherwise **See the proof** → `/proofs`. Hairline.
- **Header CTA:** quiet hairline `Play` (not filled, so hero keeps the one primary) or hide on scroll until hero out; mobile bottom sheet has same links; max 5 nav.
- **Proof row at bottom (strongest 3):** `/proofs` (all claims), episode receipt/explorer, GitHub repo. Every link must open in incognito.
- **No-wallet:** nothing on `/` requires connection; faucet only on `/play`/`/watch`.
- **Truth:** hero stage shows actual replay/live data if any episode exists; otherwise explicitly `DEMO` preview with caption "Illustrative stage — no episode recorded yet. Play the first pilot." Never a fake `live` dot/count.

## 1. Global chrome (`SiteHeader`, `MobileSheet`, `SiteFooter`)

- **Sticky header** (hairline appears on scroll): wordmark `BANKER` with six-slot mark left; links `The show` (`/#show`), `How it works` (`/#how`), `Proofs` (`/proofs`), `Leaderboard` (`/leaderboard` P1; hide link if cut), `Rules` (`/rules`); overflow `More` (GitHub, LIMITS, Docs) at desktop; right `DEVNET` chip (emerald dot; honest status from `/api/health`, amber if degraded) + `BurnerChip` only on app pages (not landing). Mobile: sheet with same links; `DEVNET` stays in bar.
- **Footer** (all pages): halftone wordmark `BANKER`; columns:
  - **Show:** Play a case (`/play`), Join audience (`/watch` → live episode or `/play#audience`), Leaderboard (`/leaderboard`), Rules (`/rules`).
  - **Prove it:** Proofs (`/proofs`), Latest receipt (`/episode/current/proof`), Limits (`/LIMITS`), GitHub repo.
  - **Build:** How it works (`/#how`), The Banker's rule (`/#rule`), Architecture (`/docs` or repo docs link), MagicBlock stack (repo `INTEGRATIONS.md`).
  - **Event:** Solana Blitz v11 · Play the Market · MagicBlock · team handles (Q-004).
  - Bottom line: "Devnet pilot. Test USDC has no cash value. Free entry; prizes are sponsored. No paid chance. Not affiliated with any TV format." + "UI shell adapted from the owner's Bunker/Qorescope prototypes; 21st.dev components re-tokened — credits in README." (if published must link back).

## 2. Section map (Bunker order → BANKER)

| # | Bunker section | BANKER section | Primary job |
|---:|---|---|---|
| 1 | PipelineHero | **Stage hero** (new signature) | Understand + see show moment |
| 2 | UsedMarquee | **Stack strip** | Name the load-bearing MagicBlock pieces |
| 3 | LandingHero + StoryPanel | **The show, in four beats** | Explain deal → price → decide → settle |
| 4 | Sponsor/Feature tabs | **Three load-bearing jobs** (tabs) | Show sealed / priced / settled each with proof link |
| 5 | JudgePath | **The 90-second tour** | Give the judge a path |
| 6 | WhyNow | **Why a game show, why now** | Necessity of privacy/speed/settlement |
| 7 | OneRule | **The Banker's rule** | Fairness formula in one screen |
| 8 | ForAgents/Developers | **For sponsors and builders** | Product loop + build proof |
| 9 | FAQ | **Straight answers** | Objections answered honestly |
| 10 | FinalCta | **Take a seat. Or try to peek.** | Convert |
| 11 | Footer | **Footer** | Navigate/prove/disclaimer |

---

## 3. Section specs

### 3.1 Hero — "Six cases. The Banker is the market."

**Layout 1440:** 12 cols, container 1200. Left 5 cols: H1 (`.h-xl`, Instrument Serif 400, 76/78, max 2–3 lines), lead (Allo 17–19, ink-muted, max 58ch), CTAs row, trust line (mono small: `DEVNET · free entry · sponsored test-USDC prizes`). Right 7 cols: `Frame` containing `BankerStage`. Masked dot grid (4% ink) behind hero only; corner ticks on frame. Primary CTA filled emerald, secondary hairline. No pill badge above H1. No fake count under CTAs.

**Layout 390:** single column: H1 (40/42) → lead → CTAs (primary full-width 48px? or inline; primary ≥44px) → trust line (`DEVNET` etc.) → stage (full width, 360–420px tall). No horizontal scroll. Stage offer number 48–52px, cases 3×2 grid each ~100px, countdown visible; reduced-motion static state identical info.

**Copy draft:**
- H1: **Six cases. The Banker is the market.**
- Lead: "A live onchain game show. The prize cases are sealed inside a MagicBlock TEE, the Banker's offer is priced from live Oracle markets, and the audience predicts every move from their phones."
- Primary: **Play a case** → `/play`. Secondary: dynamic **Watch live** if live episode, else **See the proof** → `/proofs`.
- Trust line: `DEVNET PILOT · free entry · sponsor-funded test-USDC prizes · no cash value`
- Optional tiny "How it works ↓" text link under CTAs? Keep quiet; skip if clutter.
- OG metadata title: "BANKER — the Banker is the market"; description same lead; image: 1200×630 shell+stage.

**Hero stage component (`BankerStage`, signature moment):**
- Outer `Frame` 14px radius, surface `--stage` deep baize (`#0B2B24`), border `--stage-hairline`; header row inside: left mono `SHOW 003 · ROUND 2 · 5 CASES LEFT` (or `DEMO PREVIEW · NO EPISODE YET`); right chip `REPLAY`/`LIVE`/`DEMO` + episode link.
- **Offer board** top centre/left: small label "The Banker offers" (Allo 14 `--stage-muted`); large tabular number (Allo 500 72–84) in `--stage-ink`, `test USDC` small brass unit; under it: `Offer #2 · Round 2 of 5` + formula link `How is this priced? → /#rule`; right: `Countdown` circle/bar? Use flat brass bar + mono `00:12` (no red flashing); `live` tag if real; on replay show `replay` tag and `Offer made at <time>` with tx link.
- **Ticker strip** (under offer): `SOL/USD $… ↑ 0.4% · 2s ago` · `BTC/USD $…` · `ETH/USD $…` (only fields configured/active; if multi-asset cut, show SOL/USD only + label "single feed pilot"). Use Plex Mono 13, values/age; arrows + signed change, not colour-only. Live/replay/demo tag on strip source.
- **Case grid:** 3×2 numbered cream cards (`#F4EFE3` plates; brass hairline; ink numbers in Instrument Serif; label `CASE 1` mono tiny on baize below/above; sealed: number plate + small lock glyph line + "Sealed"; selected: brass outline + tick; opened: value stamp overlay `0.12 SOL · $23.40 live` with asset label; lucky case: brass corner mark + "Your case" chip; disabled/lucky explaining). In replay, one case open (e.g., case 4 revealed) with actual data/proof; in live, reflects Episode masks; in demo labelled values; empty: all sealed with ghost CTA.
- **Stage footer:** left `BankerLine`: small monogram/silhouette (abstract flat mark—not a trademarked figure) + deterministic line: "I price what you cannot see. Five cases left." / "The market moved. So did my offer." / "Take it, or open another." (copy presets; no fake voice). Right: audience mini strip: `Audience · 12 seats · 8 sealed predictions` + tiny prediction split bar only in **replay/finalized**; live before decision shows count only (`8 sealed`), no split. Link "Join the audience →" if live; replay link "Open episode → `/episode/[id]`".
- **Interactive moment (signature):**
  - Hover/focus a sealed case: brass hairline lifts (no shake/glow); click in replay/demo: case lid slides (flat cream cover moves), reveal stamp lands (asset/qty/USD value), offer board rolls to next number after 300ms stagger, audience chips flip for that round, Banker line updates. Keyboard: arrow keys/Tab move cases; Enter/Space opens; reduced motion = immediate final state.
  - `Try to peek` secondary outline button near stage header: if live episode, performs real outsider read (fresh/no-member) on TEE and shows stamp `null` / `read denied` with timestamp + proof link; if replay/demo, opens a small `PeekTest` panel showing the recorded privacy test evidence from `/proofs#privacy` (not a fake null animation) and link. If unavailable, says "Privacy test unavailable right now" (no green stamp).
  - For live episode: stage auto-updates from chain (offer, countdown, cases, audience count) and CTA becomes "Open the live show" in stage header; do not put a second filled emerald button inside stage (use brass/outline cream control).
- **States:** `live`, `replay`, `demo`, `empty`, `paused` (offer board "Market feed paused — waiting for fresh price"), `offline` (stale tag + last-good age). Skeleton: shape-matched blocks for offer/cases/ticker; show no animation before data. Every number tagged Market/Offer/Sealed/Paid; no count-up.
- **Acceptance:** at 390/1440 the stage looks like a show and holds H1 + primary above fold at 1440; clicking a case in replay/demo reveals with honest tag; keyboard + reduced-motion pass; no gradients/glows; contrast checked.

**Hero data sources:** `/api/episodes?status=live` → summary; `/api/episodes?status=recent` → latest finalized for replay; public chain reads/cached. No live → `demo` fixture from `data/hero-demo.ts` (labelled) or `empty` if demo disabled. `Try to peek` → real proof/endpoint when live; `replays` use evidence link.

### 3.2 Stack strip — "Built on the whole MagicBlock stack. One episode."

- Bunker `UsedMarquee`: full-width band bordered top/bottom hairline, Allo/Plex mono names at ink-muted, 32–40px tall; slow marquee (24s, pause hover/focus, static wrap/reduced motion) or static multi-row at mobile.
- Items: `Ephemeral Rollup` · `Private ER (TEE)` · `Ephemeral Permissions` · `VRF` · `Pricing Oracle` · `eSPL` · `Payments API` · `Session Keys` · `Hydra` · `Magic Actions` · `Ephemeral Accounts` · `Magic Router` (add `SOAR` only if built; remove any cut item at proof time? If cut, keep only actual shipped items here? Better: landing strip names only items shipped or explicitly marked `planned`; at P3 trim to built ones, and link `/proofs` for cut labels. Plan: show built stack only; keep a muted `+ cut/planned` not in marquee.)
- Small left label above or in first gap: "Load-bearing pieces, not badge integrations." → links `/proofs`.
- No partner logos (no fake endorsements; MagicBlock is the platform, mention in text/footer not as a customer logo).

### 3.3 The show, in four beats — "The deal. The price. The decision. The proof."

- Bunker `LandingHero + StoryPanel`: left 6 cols sticky heading + copy; right 6 cols interactive 4-step story panel with small stage diagrams/tabs (click or arrow keys). Each step has: number (real sequence 1–4), title, 2-sentence copy, small visual (CSS/illustration inside a `Frame`), proof chip. Auto-advance? No auto-advance (respect rule 15); user picks step.
- Heading: **"One episode. Nothing backstage decides the outcome."**
- Lead: "Four things happen in every show, and each one is a transaction you can check."
- Steps:
  1. **The deal** — "Six prize cases are filled from the sponsor's catalog. MagicBlock VRF shuffles which case holds which prize, so nobody chooses the jackpot's case. The mapping is written into a private case book." Proof link: `/proofs#vrf`.
  2. **The Banker's price** — "The Banker reads the hidden book inside the TEE and prices the remaining cases from live Oracle feeds. The offer is a deterministic curve over that value, capped by the sponsor vault — not a producer's gut." Proof `/proofs#oracle`.
  3. **The decision** — "You choose TAKE or open one more case. The audience locks free TAKE/OPEN predictions before you decide; their choices stay sealed until you move. The clock is a Hydra crank with a permissionless fallback." Proof `/proofs#per` / `#hydra`.
  4. **The proof** — "Accept an offer or outlast the last case and test USDC pays once on the ER. Finalize reveals every case, publishes the receipt, and a base action pays the devnet SOL champion bonus." Proof `/proofs#espl` / `#magic-action`.
- Visuals: 4 small flat diagrams — VRF arrows into six case backs; offer board with formula; two-person predict/contestant lock; receipt stamp. No fake data; label any illustrative values `DEMO`.
- 390: tabs/steps stack vertically (no horizontal carousel); each visual full width.

### 3.4 Three load-bearing jobs — tabs

- Bunker feature tabs style: left tab list (3) + right preview panel; mobile stacked accordion/tabs with large tap targets. **Not a bento grid of 6.** Tabs have icon + word only where the icon clarifies.
- Heading: **"Three jobs only MagicBlock can do together."** Lead: "Privacy, live markets and instant settlement in one loop. If a piece breaks, the show breaks."
- Tabs:
  1. **Sealed** — "The cases and the audience's picks are hidden from clients, not just from the public. No-member PER accounts are unreadable to the host, the contestant and the audience while the show is live. The flip to public is part of finalize." Mini vis: two private cards with lock + outsider read stamped `null`; proof chips `/proofs#per`, Try to peek.
  2. **Priced** — "The Banker's offer is computed inside the TEE from the hidden cases plus live Pyth Lazer feeds. Prices are pinned, freshness-checked and capped; stale feeds pause the show instead of settling a bad number. The offer moves when the market moves." Mini vis: ticker + offer number + formula line; proof `/proofs#oracle`, `/rules#formula`.
  3. **Settled** — "Sponsor test USDC sits in a program-controlled vault with locked liability. A win pays once on the ER, then the terminal commit publishes all cases with a base receipt and the devnet SOL bonus. If the action is stripped, a permissionless base fallback finishes the receipt." Mini vis: token flow HouseVault → contestant + receipt stamp; proof `/proofs#espl`, `/proofs#magic-action`.
- Each tab has link "See it live / proof".

### 3.5 The 90-second tour — judge path

- Bunker `JudgePath`: 5 cards in a row at desktop (or 2+3 grid? Bunker uses 4 columns; 5 works as 5-col? use 3+2 or horizontal numbered rail; mobile vertical). Each card: number, title, one sentence, link. Hairline frames, no icons tiles. Heading **"Five stops. About ninety seconds. No wallet needed."**
- Stops:
  1. **See the stage** — "Watch the case open, the offer roll and the audience flip." → `/episode/current` or replay; fallback `/play`.
  2. **Try to peek** — "Read the private case book as an outsider. It returns null." → live peek or `/proofs#privacy`.
  3. **Join the audience** — "Predict the next move for free and see your seat flip." → `/episode/[id]/watch` (live) or demo replay / audience preview.
  4. **Open a case** — "Start a no-wallet pilot episode and make the call." → `/play`.
  5. **Check the receipt** — "Every primitive opens a tx, test or signed evidence row." → `/proofs`.
- A note under: "If nothing is live, the stage plays the last episode and every proof still opens." (Only if true at build; if no episode yet, hide tour stop links that don't work or mark "pilot opens at demo"; never dead-link.)
- At P4, update stop 1 link to the live current episode or recorded replay; verify each link.

### 3.6 Why a game show, why now

- Bunker `WhyNow` adapted: 2–3 column evidence/thesis layout; left heading + lead, right 3 evidence cards each with source served hard line. No invented market-size stat. Sources checked at build; link to `/proofs#stack` for tech facts.
- Heading: **"A hidden-case show was impossible onchain until now."**
- Lead: "TV hides the cases with a producer. Onchain, that producer is a TEE; the Banker's gut becomes live market data; the prize settles in test USDC on Solana."
- Columns/cards:
  1. **Sealed became possible.** "MagicBlock's Private ER runs program state inside a TEE with per-account permissions. Unauthorized readers get nothing; the program still computes the offer." Source: live TEE probe + privacy test → `/proofs#per`.
  2. **Instant became free.** "Every public MagicBlock ER now runs validator 2.x. Live moves happen in the rollup at ~10ms slots and zero ER fees; deposits/withdrawals still reconcile on base." Source: 21 Dec 2026 live probe + tx latency evidence → `/proofs#er`. (Do not claim exact 10ms p50 unless measured; “~10ms slots” is protocol description; measured latency in proof.)
  3. **A fair Banker became verifiable.** "VRF shuffles the cases; pinned Oracle feeds price the offer; eSPL pays once; a base action writes the receipt and bonus. None of it needs a backstage producer." Source: `/proofs`.
- Optional source footnote: "MagicBlock's own strategy calls this Entertainment Finance: keep the thrill, change the asset, create value instead of draining it." with cite if URL verified; otherwise omit quote and keep architecture proof focus.

### 3.7 One rule — "The Banker's rule"

- Bunker `OneRule` layout: centered/side heading + formula card at center; 3 columns around. This is the one place a centered panel is allowed (the rule card), still left-align body inside columns.
- Heading: **"No one backstage can open the case."**
- Center formula card (Frame, tinted `brand-soft`):
  - Label "The Banker's offer"
  - Mono/formula lines:
    `value_i = min(qty_i × live Oracle price_i, cap_i)`
    `remaining_ev = Σ value_i over unopened cases`
    `offer = floor(remaining_ev × factor_bps[n] / 10,000)`
  - Under: "n = unopened cases. The deployed curve opens at 96% of remaining value with six cases left and tightens to 60% in the two-case endgame. Every constant is public and versioned." (Updated to actual deployed config on 2026-12-22.)
  - Proof chips: `Read the full formula` → `/rules#formula`; `Why it can't overpay` → `/proofs#solvency`.
- 3 columns:
  - **The contestant lays the table** — choose your lucky case, take the offer or open another case. You never see the hidden mapping. "Timeouts open the lowest case so the show cannot be held hostage."
  - **The program seals and prices** — VRF deals once; case book and predictions live in no-member PER accounts; Oracle fail-closed validation; offer capped by the sponsor vault; liability locked per episode.
  - **The Banker only talks** — deterministic lines and numbers. No admin can edit the offer, change the mapping after the deal, or read the cases. "The Banker is the market, not a host."
- Chips/actions: Try to peek (real proof), Read rules, Solvency proof.

### 3.8 For sponsors and builders (tabs or two-column)

- Heading: **"A show format, not a weekend demo."** Lead: "Sponsor-funded prize cases, a free audience league and clips that travel — built on an engine that runs every MagicBlock piece in one episode."
- **For sponsors** (tab/card):
  - "Fund a branded case set. Lock a known maximum liability. Get a live show your audience can play along with, produced by real onchain moments rather than a mock."
  - 3 bullet rows (plain, no icons tile): Branded episode/case label • Liability capped and accounted per episode • Clips, audience predictions and receipt proof.
  - CTA: "Talk to the team" → mailto/contact (only if owner supplies; otherwise link to submission/repo / "Sponsor kit in README").
- **For builders / judges** (tab/card):
  - "One repo. Every primitive has a job and a proof row." List four links: Architecture (`docs/03-SYSTEM/SYSTEM-ARCHITECTURE.md` on GitHub), Proofs (`/proofs`), Rules (`/rules`), Repo (GitHub).
  - Small code block only if commands exist/tested at build (e.g., nothing fake): show `pnpm dev` / `pnpm test` from README once true; do not ship unverified snippets.
  - Note "Devnet pilot. No paid entry. Test USDC has no cash value." honest.
- Mobile: stacked tabs/accordions; not a wall.

### 3.9 FAQ — "Straight answers."

- Bunker `FAQ` accordion (native details/a11y), 6 items, left-aligned; link to `/rules` and `LIMITS.md` for deeper.
- Items:
  1. **Is this gambling?** "No. Entry is free; contestants qualify by a short skill question; prizes are sponsor-funded; every amount is devnet test USDC with no cash value. There is no paid chance and no house edge."
  2. **Can the host or a producer see the cases?** "No client can read the private case book or audience predictions while the show is live — host, contestant and audience get null/denied. The program reads them inside a MagicBlock TEE. That trusts the TEE operator, which we state plainly in LIMITS; it is not ZK privacy."
  3. **Where does the Banker's offer come from?** "A deterministic program formula over the capped live USD value of the unopened cases from pinned Oracle feeds, times a public curve. No admin can edit the offer or the case mapping after the deal. The full formula is on the rules page."
  4. **What happens if I disconnect or the VRF is slow?** "If you miss the decision deadline, a Hydra crank — or any browser after a short jitter — auto-opens your lowest openable case. If the VRF callback times out or the market feed stays invalid, the show aborts and releases the liability; no one paid to enter."
  5. **Is the money real?** "No. It is devnet test USDC and a devnet SOL champion bonus with no cash value. We show the tx proof anyway; on mainnet this would need legal review and real custody."
  6. **What is actually built?** "The live proof page lists each integration as verified, pending or cut with a tx/test link. No row turns green without an artifact; see LIMITS for what was cut."
- Each answer links `Rules`/`Proofs`/`Limits` where relevant.

### 3.10 Final CTA — "Take a seat. Or try to peek."

- Bunker `FinalCta`: quiet tinted frame or hairlines, H2 serif, lead line, one filled primary + quiet secondary; no input needed.
- Heading: **"Six cases are waiting. Nobody can peek."**
- Lead: "Play the pilot on devnet with no wallet extension. Or open the proof and see how the Banker works."
- Primary: **Play a case** → `/play` (or **Watch live** if live? Keep primary "Play a case" consistent; secondary shows live link if exists).
- Secondary: **See the proof** → `/proofs`.
- Fine print row: `Free entry · sponsor-funded test-USDC prizes · no cash value · devnet only`.

### 3.11 Footer

As §1; halftone wordmark bottom; optional divider with moving tick only if reduced-motion safe (non-essential). Footer includes `MagicBlock` platform mention and links; no fake partner logos.

## 4. Responsive & motion checklist

- **390:** H1/lead/CTAs before stage; stage height auto (not clipped); cases 3×2 readable, tap targets ≥44; ticker horizontal scroll within stage (snap not required); marquee static/wrap; tabs become vertical list/accordion; judge tour vertical; FAQ native; footer columns stack.
- **1440:** 1200px container, hero 5/7 split, sections alternate left/right sparingly but keep Bunker rhythm; max 3 lift-on-scroll reveals; no parallax.
- **Motion:** hero stage replay interactivity; section enters 350ms once; no looping motion except live dot/marquee (pausable); reduced motion cuts all; keyboard focus order panel by panel.
- **Data:** every number tagged; demo/replay/live states explicit; no unsourced claim; all proof chips open; no dead links for cut features (label `cut`).
- **Accessibility:** axe 0 serious/critical; contrast checked; heading order H1 once; each section labeled; stage has text summary; skip link; keyboard case open/replay; live regions only where live.

## 5. Landing copy bank (final polish later)

Headline variants to test (do not ship multiple at once): A) "Six cases. The Banker is the market." (preferred) B) "Deal with the market. Nobody can peek." C) "The game show where the cases are sealed onchain." Use A; avoid TV trademarks.

Banker lines (deterministic presets; used in stage/result; no LLM):
- Deal: "Six cases. I already know what you don't."
- Offer 1: "The market has an opinion. Here is mine."
- After open: "That one's gone. I'll reprice what's left."
- Late: "You can keep opening. I'll keep counting."
- TAKE: "A deal is a deal. The rest becomes public."
- Last case: "One case left. The market gets the last word."
- Timeout: "Silence is a choice. I'll open one for you."
- Abort/Oracle: "No fresh price, no offer. I don't guess."

## 6. Acceptance gate for `/`

- [ ] Hero copy/stage matches `DESIGN-SYSTEM` direction; not a fake dashboard; one filled primary.
- [ ] Signature moment works in replay (real episode) or labelled DEMO/EMPTY; Try to peek opens real evidence; reduced motion works.
- [ ] Stack strip only names shipped integrations at P3; cut items labelled in proofs/limits, not hero.
- [ ] Four-beat story, three tabs, judge tour, why-now, rule, sponsors/builders, FAQ, final CTA present in order; no banned copy.
- [ ] Every CTA/link opens real route (no placeholder `#`, no dead episode ID) at P4; incognito checked.
- [ ] Screenshots 390/1440; axe clean; contrast checked; no gradients/purple/glows/emoji; no fake stats/testimonials.
- [ ] Lighthouse LCP ≤2.5s target on desktop/fast mobile; fonts loaded with swap; images optimized/OG generated.
