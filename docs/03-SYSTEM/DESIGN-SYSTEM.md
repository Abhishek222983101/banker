---
doc: design-system
status: filled
last_updated: 2026-12-21 21:35 UTC
skills: frontend-design → charles-design-laws → build → charles-unslop → charles-ux-animation → charles-polish → impeccable detect
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# DESIGN SYSTEM — BANKER

> Read §0–§2 before touching UI. **Source of structural inspiration (owner-confirmed):** Bunker, Qorescope, innomax-fuellens — neutral light shell, hairlines, Instrument Serif + Allo + IBM Plex Mono, no purple/gradients/glows. **What changes for BANKER:** words, emerald accent, and ONE new hero/stage moment. Section map in `LANDING-SPEC.md`; screen notes in `UI-UX-BRIEF.md`; 21st/dev mapping in `COMPONENTS-21ST.md`.

## 0. Direction (fill before any UI; all six fields resolved)

| | |
|---|---|
| **Subject** | A live onchain game show: six sealed prize cases, a Banker whose offers are priced from live markets, an audience predicting every decision |
| **Audience** | A judge with 3 minutes and no wallet; a contestant on a phone; an audience member on a link; a sponsor; a verifier |
| **Primary job** | Judge: "show me the show works and prove nobody can peek." · Contestant: "let me beat the Banker." · Audience: "let me predict along for free." |
| **Shell** | Bunker/Qorescope/innomax-fuellens: neutral light `#fafafa`/`#fff`, hairlines, corner brackets, masked dotted grids, fonts Allo + Instrument Serif + IBM Plex Mono, proof chips, judge tour, halftone footer |
| **World (for the one rich moment)** | A television game-show studio after the lights come up: a deep baize-green table, warm cream cards, brass numerals, six sculpted cases with number plates, a mechanical offer board, a ticker strip, studio cue marks. Editorial restraint outside the stage; quiet daylight shell around it |
| **Character** | Composed, theatrical, exact. Prime-time quiz show, not a crypto casino. Tension comes from real state changes, not glow effects |
| **Signature moment (the ONE rich thing)** | **The live stage (`BankerStage`)**: six numbered cases on baize; opening a case slides the lid, stamps the real asset + live USD value, the Banker offer board rolls to its new number, and audience prediction chips flip from sealed to correct/wrong. "Try to peek" returns `null`. Used on `/` hero (replay/live) and `/episode/[id]` |
| **Concept line** | "Six cases. The Banker is the market." |
| **Product-specific rule (NFR-01)** | **Four kinds of number never look alike:** `Market` (live Oracle price: mono + feed tag + age), `Offer` (Banker's computed number: large Allo tabular + formula link + round), `Sealed` (hidden: no number, lock/dash + "sealed"), `Paid` (receipt/balance: mono + "paid/settled" stamp/tag with tx). A bare number without one of these labels is a bug. |

**Why emerald + baize + brass:** the game show's material world is green baize and brass; emerald `#0A5C45` is the single light-shell accent (links, primary action, live marks, one key number, focus). The dark baize stage is a **contained product moment**, not the page theme; the page stays daylight neutral so judges/cameras read it. No cream+orange default, no purple, no casino neon. `[ASSUMED Q-004: owner may choose another accent; swap two tokens.]`

## 1. Hard anti-slop rules (breaking one needs a DECISIONS entry)

Source: owner design references (`DESIGN-REFS-INDEX.md`) + Bunker §1.1 + innomax §1 + murphmaxxing 20 tricks/9 moves. Rules 1–18 are hard.

1. **No purple.** No gradients (backgrounds, text, or “light sweep” gradient), no glows, no coloured shadows, no blurred orbs, no sci-fi HUD. Depth = flat surface step + 1px hairline. Stage depth = flat baize surfaces + cream/brass hairlines; **no gradient lighting**.
2. **One neutral base + one emerald accent on <5% of the screen** outside the stage moment (primary button, focus ring, link, one live mark, key number). Inside `BankerStage`, baize/cream/brass may occupy the frame; stage is the only rich surface.
3. **No fake data.** Every displayed number is `live`, `replay`, `demo`, `stale`, or `cut` via `DataTag`. Hero stage at `/` must render a real episode/replay or a labelled `DEMO`/`EMPTY` state; no "10,000 live players", no invented testimonials, no fake count-up from zero. Bots labelled `BOT`. No fabricated stats in copy or metadata.
4. **No emoji in UI** (including case numbers/CTAs). One icon set: **lucide-react**, 18px, stroke 1.5, only where the icon explains. No icon tile on every card.
5. **No pill badge above headline, no stat banner, no fake review stars, no unsourced counts.** The `DEVNET` status is a real technical chip in the header (like Bunker's threat chip), not marketing.
6. **Copy says what it does, for whom.** Banned: seamless, unlock, supercharge, revolutionize, all-in-one, AI-powered, next-gen, "!", "trustless privacy", "provably fair" unless pointing to the actual proof. No TV-show trademarks (no "Deal or No Deal", no briefcase logo clone).
7. **Left-align.** Centre only the stage/offer board inside its frame and a deliberate receipt/result stamp. Landing hero: words left, rich stage right.
8. **One filled primary button per screen** (emerald). At most one quiet secondary (hairline). Primary 44–48px tall (48px on stage decision controls; 56px hold-to-confirm TAKE).
9. **Sentence case** everywhere. No tiny ALL-CAPS labels; exceptions: wordmark `BANKER`, `DEVNET`, `BOT`, and the receipt stamp word (single, ink/emerald).
10. **Headings weight 400–500**, hierarchy from size. Instrument Serif only normal (never italic accent word); never colour/italicise one word in the headline. Allo for UI/body/subheads; Plex Mono for data.
11. **4-pt spacing only:** 4, 8, 12, 16, 24, 32, 48, 64, 96. Landing sections `py-20 md:py-28` (~80–112px).
12. **Radius by size:** 6 tags/chips · 8–10 inputs/buttons · 10 cards · 14 stage frame/panels · 16 case cards/modal. Nested radius = outer − padding.
13. **Numbered markers only for real sequences:** case numbers 1–6 are real objects; tour stops 1–5 are real steps; no decorative 01/02/03 eyebrows elsewhere.
14. **Each card says one specific thing.** No generic "Powered by AI" style tiles. Each of the three load-bearing panels names one job and one proof link.
15. **Nothing moves on its own** except live data and the stage reveal. One easing curve `--ease: cubic-bezier(0.22,1,0.36,1)`; hover/press 120–180ms; enters 300–500ms; respect `prefers-reduced-motion`. No hover tilt, parallax, scroll-jacking, marquee on essential content, looping video, confetti, or fake count-up.
16. **One rich moment + one secondary detail:** the stage; the receipt stamp on result/proof. Everything else quiet: nav, buttons, copy, proof rows.
17. **No fake dashboard in hero.** Hero stage is the product: cases + offer + ticker + audience; if no live episode, it is a labelled replay/demo/empty state. Headline says what it is.
18. **No finance-poster clichés / AI tells:** no cream + orange, no italic serif accent in headline, no three-card generic feature grid with icon tiles, no uppercase tracked eyebrow, no floating glass panels, no dotted-line arrow "AI magic". Casino clichés (neon, gold gradients, chip splashes, crown icons, “WIN BIG”) banned.

### 1.1 Two nested rooms (visual system in one idea)

- **The studio shell (default):** daylight neutral `--bg` / `--surface`, ink text, hairlines, dot grid masked behind hero only (4% ink), corner ticks, DataTags, mono proofs. 90% of screens: landing sections, lobby, proofs, leaderboard, rules, result details.
- **The stage (the show):** a flat deep baize panel (`--stage #0B2B24`), nested `--stage-2 #10372E` surfaces, cream/brass text, hairlines `rgb(244 239 227 / .14)`, studio cue dots (tiny flat brass squares), six case cards with cream number plates (`1`–`6`), an offer board with large cream/brass numbers, ticker row. No gradients/glows: “lighting” is flat tonal steps (stage, stage-2, cream plates, brass hairlines).
- **Stage is responsive:** desktop 12-col with stage 7 cols + rail 5 cols; mobile full width, decision controls pinned in thumb zone. Stage never darkens the whole page; it sits inside a 14px frame with corner ticks like the Bunker `Frame`.

### 1.2 No fake data tags

| Tag | Meaning | Style |
|---|---|---|
| `live` | Chain/TEE/Oracle read ≤ freshness threshold; shows age (`2s ago`) | emerald dot + mono lowercase `live` + age |
| `replay` | Actual finished episode read from chain/receipt | ink/neutral outline `replay` + episode ID |
| `demo` | Clearly illustrative/test seed on devnet; never counted as real traction | grey outline `demo` |
| `stale` | Last good read older than threshold; value shown with age | amber outline `stale · 12s` |
| `cut` | Integration not shipped/cut from pilot | grey outline `cut` + reason in LIMITS |
| `BOT` | Seeded audience/contestant bot | mono chip `BOT` next to identity |
| `DEVNET` | Chain is devnet | header chip with emerald dot (or amber if degraded) |

Rules: failed fetch keeps last-good value + `stale` age, never zero; empty states say what is missing and how to make it ("No live episode yet. Open the pilot →"); `live` only when an actual subscription/poll succeeded; no number without a tag unless it is a constant (e.g., “6 cases”).

## 2. Tokens (Tailwind v4 CSS variables)

One file `apps/web/src/app/globals.css`; light only (daylight/camera-readable). Dark is limited to the stage component, not `prefers-color-scheme`.

```css
@import "tailwindcss";

:root {
  /* daylight studio shell (same structure as Bunker) */
  --bg: #fafafa;
  --surface: #ffffff;
  --surface-2: #f4f4f5;
  --ink: #09090b;
  --ink-muted: #5f6068;
  --hairline: rgb(9 9 11 / 0.07);
  --hairline-strong: rgb(9 9 11 / 0.13);

  /* emerald is the brand (candidate Q-004) */
  --signal: #0a5c45;              /* primary, links, live dot, focus, one key number */
  --signal-hover: #084a38;
  --signal-ink: #ffffff;
  --stamp: #0f5c45;               /* proof/receipt seal on light */
  --brand-soft: rgb(10 92 69 / 0.07);
  --brand-soft-strong: rgb(10 92 69 / 0.13);

  /* status (same semantics as Bunker) */
  --good: #0f7b4b;  --good-soft: rgb(15 123 75 / 0.09);
  --warn: #8a5a00;  --warn-soft: rgb(138 90 0 / 0.10);
  --risk: #c2261b;  --risk-soft: rgb(194 38 27 / 0.07);

  /* the stage (contained product world) */
  --stage: #0b2b24;
  --stage-2: #10372e;
  --stage-ink: #f4efe3;
  --stage-muted: #a8bdb4;
  --stage-hairline: rgb(244 239 227 / 0.14);
  --stage-hairline-strong: rgb(244 239 227 / 0.26);
  --brass: #d8b56a;
  --brass-strong: #e6c67e;
  --stage-risk: #ff9c8f;          /* accessible light-on-dark text/line for warnings inside stage */
  --stage-good: #8fe2b6;

  --radius: 10px;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  color-scheme: light;
}

@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-surface-2: var(--surface-2);
  --color-ink: var(--ink);
  --color-ink-muted: var(--ink-muted);
  --color-hairline: var(--hairline);
  --color-hairline-strong: var(--hairline-strong);
  --color-signal: var(--signal);
  --color-signal-hover: var(--signal-hover);
  --color-signal-ink: var(--signal-ink);
  --color-stamp: var(--stamp);
  --color-brand-soft: var(--brand-soft);
  --color-brand-soft-strong: var(--brand-soft-strong);
  --color-good: var(--good);   --color-good-soft: var(--good-soft);
  --color-warn: var(--warn);   --color-warn-soft: var(--warn-soft);
  --color-risk: var(--risk);   --color-risk-soft: var(--risk-soft);

  --color-stage: var(--stage);
  --color-stage-2: var(--stage-2);
  --color-stage-ink: var(--stage-ink);
  --color-stage-muted: var(--stage-muted);
  --color-stage-hairline: var(--stage-hairline);
  --color-stage-hairline-strong: var(--stage-hairline-strong);
  --color-brass: var(--brass);
  --color-brass-strong: var(--brass-strong);
  --color-stage-risk: var(--stage-risk);
  --color-stage-good: var(--stage-good);

  /* shadcn / 21st contract — components inherit the look */
  --color-background: var(--bg);
  --color-foreground: var(--ink);
  --color-card: var(--surface);
  --color-card-foreground: var(--ink);
  --color-popover: var(--surface);
  --color-popover-foreground: var(--ink);
  --color-primary: var(--signal);
  --color-primary-foreground: var(--signal-ink);
  --color-secondary: var(--surface-2);
  --color-secondary-foreground: var(--ink);
  --color-muted: var(--surface-2);
  --color-muted-foreground: var(--ink-muted);
  --color-accent: var(--brand-soft);
  --color-accent-foreground: var(--ink);
  --color-destructive: var(--risk);
  --color-border: var(--hairline-strong);
  --color-input: var(--hairline-strong);
  --color-ring: var(--signal);

  --font-sans: var(--font-allo), ui-sans-serif, system-ui, sans-serif;
  --font-display: var(--font-instrument-serif), ui-serif, Georgia, serif;
  --font-mono: var(--font-plex-mono), ui-monospace, "SF Mono", monospace;

  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) * 1.4);
  --radius-xl: calc(var(--radius) * 1.6);
  --breakpoint-sm: 390px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1100px;
  --breakpoint-xl: 1440px;
  --ease-out-soft: var(--ease);

  --animate-pulse-dot: pulse-dot 2s var(--ease) infinite;
  @keyframes pulse-dot { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
  --animate-fade-up: fade-up 350ms var(--ease) both;
  @keyframes fade-up { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
  --animate-stamp-in: stamp-in 240ms var(--ease) both;
  @keyframes stamp-in { from { opacity: 0; transform: scale(1.06) rotate(-2deg) } to { opacity: 1; transform: scale(1) rotate(-2deg) } }
}

@layer base {
  html { background: var(--bg); scroll-behavior: smooth; }
  body { font-family: var(--font-sans); color: var(--ink); -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
  h1, h2, h3 { text-wrap: balance; font-weight: 500; }
  p, li, dd { text-wrap: pretty; }
  :focus-visible { outline: 2px solid var(--signal); outline-offset: 2px; border-radius: 6px; }
  .stage :focus-visible { outline-color: var(--brass-strong); }
  .tabular { font-variant-numeric: tabular-nums; }
  .font-display { font-family: var(--font-display); font-weight: 400; letter-spacing: -0.012em; }
  .font-data { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
@media (prefers-contrast: more) {
  :root { --hairline: var(--hairline-strong); --brand-soft: transparent; --stage-hairline: var(--stage-hairline-strong); }
}
```

### 2.1 Contrast (checked 2026-12-21 with `21st-pool contrast`)

| Pair | Ratio | Use |
|---|---:|---|
| ink `#09090b` on white / bg `#fafafa` | 19.9 / 19.1 | primary text |
| ink-muted `#5f6068` on bg | 5.99 AA | secondary text |
| signal `#0a5c45` on white / bg | 7.99 / 7.65 AAA | links, primary button text? (white on signal = 7.99 AAA), key numbers |
| signal on brand-soft `#e8f1ed` (composited) | 6.93 AA | tinted panels/selected |
| ink on brand-soft | 17.28 AAA | tinted text |
| stage-ink `#f4efe3` on stage `#0b2b24` | 13.21 AAA | big offer, text |
| stage-muted `#a8bdb4` on stage | 7.65 AAA | secondary stage text |
| brass `#d8b56a` on stage | 7.75 AAA | offer accent, case numbers, cue marks |
| stage-ink on stage-2 `#10372e` | 11.38 AAA | case cards on surface step |
| warn `#8a5a00` on white / warn-soft | 5.93 / ≥5.1 AA | stale/warnings |
| risk `#c2261b` on white / risk-soft | 5.85 / 5.23 AA | errors, abort |
| good `#0f7b4b` on white | 5.31 AA | success/verified |

Before shipping any new pair, run `21st-pool contrast <fg> <bg>` and log the ratio; text ≥4.5:1, large ≥3:1. Inside the stage, use `--stage-risk #ff9c8f`, `--stage-good #8fe2b6` only as words+icons too, check contrast before use.

### 2.2 Token use map

| Need | Token |
|---|---|
| Shell page / cards / inset | `--bg` / `--surface` / `--surface-2` |
| Primary text / secondary | `--ink` / `--ink-muted` |
| Link, primary button, focus, live dot, one key number | `--signal` |
| Tinted highlight panel (hero status, result summary, selected) | `--brand-soft` + hairline strong |
| Receipt/proof seal | `--stamp` |
| Stage panel / stage card / stage text / muted / brass | `--stage` / `--stage-2` / `--stage-ink` / `--stage-muted` / `--brass` |
| Stage warnings/deep risk/success | `--stage-risk` / `--stage-good` with word+icon |
| Proof tags / `DataTag` | status tokens; never rely on colour alone |

## 3. Type scale

Fonts (self-host / next/font): **Instrument Serif 400 normal** (display; no italic accent), **Allo variable** (UI/body), **IBM Plex Mono 400/500** (data, hashes, prices, receipt IDs). Copy `AlloVariable.woff2` + `Allo-OFL.txt` from reference; keep fonts in `apps/web/src/app/fonts`. Latin subset, `display: swap`, preload Allo + mono 400. Never Inter/system as design font.

| Role | Family / weight | 390px | 1440px | Notes |
|---|---|---|---|---|
| Display (H1 `/` only) | Instrument Serif 400 | 40 / 42 | 76 / 78 | `.h-xl`, tracking −0.02em, max 2 lines |
| Page H1 (other routes) | Instrument Serif 400 | 32 / 36 | 48 / 52 | `.h-lg`, never italic |
| H2 section | Instrument Serif 400 | 30 / 34 | 44 / 48 | landing sections; not Allo bold |
| H3 / panel title | Allo 500 | 18 / 26 | 20 / 28 | quiet |
| Body | Allo 400 | 16 / 24 | 17 / 26 | max 68 ch |
| Lead | Allo 400 | 17 / 27 | 19 / 29 | ink-muted, max 60 ch |
| Small / meta | Allo 400 | 14 / 20 | 14 / 20 | captions 13/18 |
| Offer board number | Allo 500 tabular | 48–56 / 1.05 | 72–88 / 1.0 | **only changes roll 600ms; never count from zero** |
| Case number plate | Instrument Serif 400 | 30 / 1 | 40 / 1 | static on cream plate |
| Data / price / hash | IBM Plex Mono 400–500 | 13–14 / 20 | 14 / 20 | `.font-data`, tabular; labels adjacent |
| Receipt stamp | Instrument Serif 400 | 36–48 | 48–64 | one word `PAID`/`VOID`; rotated −2°, paper-like flat tint |

Numbers: `Intl.NumberFormat('en-US')`; USD two decimals unless sub-cent (up to 6 decimals for tiny cases); token units with thin space; test-USDC always written `test USDC` or `tUSDC` with tooltip/first-use line "devnet test USDC — no cash value"; hashes shortened middle `ENYw…4jPu` with copy + full in title/focus; no fake precision.

## 4. Layout, spacing, grid

- Container `max-w-[1200px] mx-auto px-4 md:px-6`; landing sections `py-20 md:py-28`; app pages `py-8 md:py-12` under sticky header.
- Grid: 4 cols at 390; 12 cols ≥lg (1100), gutter 16/24. Hero: 5 cols text + 7 cols stage at 1440 (stage can break slightly wider to 7.5); mobile stacked text → stage → CTA order? Keep primary CTA above fold before stage on 390: H1, lead, CTAs, then stage.
- Spacing steps only 4/8/12/16/24/32/48/64/96. Tight inside groups, wide between. Stage inner padding 16 mobile / 24 desktop; case grid gap 8–12; offer board padding 16–24.
- Max prose 68ch. Shell: sticky top bar (wordmark, 5 links, `DEVNET` chip + burner chip, primary "Play" or "Watch live"); mobile bottom sheet with same links; max 5 primary nav; footer on all pages with halftone wordmark.
- Touch: all targets ≥44×44; stage TAKE 56px high mobile (hold-to-confirm), OPEN 56px; audience predict 56px; thumb-zone decision panel on mobile.
- Safe reading order: mobile primary CTA pinned after offer/cases? In live episode, decision buttons sticky bottom with offer board visible above.

## 5. Motion (one curve `--ease`)

| What | Duration | Notes |
|---|---|---|
| Hover/press/focus | 150ms | press scale .98 on buttons; focus ring instant |
| Enter (section/card/row) | 350ms | opacity + 8px translateY, once; stagger 60ms, max 6 items |
| Drawer/sheet/dialog | 260ms | |
| Case lid reveal | 420ms | cream/baize flat lid slides up/clips; asset + USD stamp lands 180ms after; reduced motion = instant state swap |
| Offer digits roll | 600ms | only when `offer_amount` changes; render real value at rest; no count-up from 0 on mount; reduced motion instant |
| Audience chip flip | 240ms | sealed → correct/wrong; no looping shimmer |
| Countdown | 1s tick | real chain time; no pulse except under 5s a flat brass bar fill (no flashing) |
| Receipt stamp | 240ms | scale 1.06→1, rotate −2°, once; only after observed settlement |
| Live dot | 2s loop | opacity only; paused reduced motion = solid |
| Marquee stack strip | 24s linear | non-essential; pause on hover/focus; static row under reduced motion; duplicate content aria-hidden |
| Try-to-peek result | 180ms | stamp `null` / `sealed` |

**Never animates:** layout shifts, background gradients/parallax, scroll-jacking, hover tilt, confetti, looping hero video, marquee on essential content, numbers counting from zero on mount, anything >600ms except marquee. **Reduced motion:** all durations .01ms, stage reveal instant, offer swaps, ticker static, dots solid, marquee static. **Keyboard:** every stage control reachable; hold-to-confirm has keyboard alternative (hold Space/Enter with visible progress + fallback press opens confirm dialog? Spec: hold-to-confirm supports keyboard `onKeyDown` start/End cancel; `aria-describedby` explains; reduced-motion hold still requires 0.8s but no animation; fallback "Press to confirm" dialog for switch access).

## 6. Core components (names used in code)

| Component | Purpose | States | Notes |
|---|---|---|---|
| `SiteHeader` / `MobileSheet` / `SiteFooter` | Global chrome, DEVNET chip, burner chip, proof links | default; scrolled hairline; mobile sheet; offline/stale chip | Bunker shell; no role pill on landing; max 5 nav + More |
| `Frame` | Hairline panel with optional corner ticks, dotted grid, tint | default; tinted; tone good/warn/risk; loading | Radius 14; depth hairline only |
| `BankerStage` | Signature stage: cases + offer board + ticker + audience | `live`, `replay`, `demo`, `empty`, `paused`, `finalized`; loading skeleton; offline stale | **Renders real chain state only**; `replay` shows actual episode IDs + proof link; `demo` labelled; `empty` CTA |
| `CaseCard` | One case on stage: number plate, sealed/open/revealed, selected | sealed; hover/focus; selected (OPEN picker); opening; opened (asset+USD value); lucky; disabled | Cream plate number on stage; shell variant uses light surface; 21st 53648/8426 raw material only |
| `CaseGrid` | 3×2 cases, mask-aware | loading; all states; mobile 2×3 or 3×2? 3×2 on 390 with 8px gap | `remaining_mask`/`revealed_mask` from Episode; lucky pinned marker |
| `OfferBoard` | Banker's current offer, round, factor link, countdown, formula link | OfferPending (skeleton/"Banker is pricing…"); Offer (live amount); Paused; Accepted/Won; stale | One large number tagged `Offer`; shows `Offer #n · n cases left`; no invented EV per case; `DataTag live`; countdown from chain deadline |
| `BankerLine` | Banker's presence: silhouette/monogram + text line | waiting / offer / open / accepted / timeout | Editorial, no voice required; copy deterministic presets; no fake personalization; optional speech off by default |
| `TickerStrip` | Live Oracle feed row: SOL/USD etc with value, feed label, age | loading; live; stale; cut/not available | Mono data; every tick tagged; no coloured green/red for price? Use arrows/labels (no red/green only) |
| `DecisionPanel` | Contestant controls: TAKE hold / OPEN picker | offer; opening case picker; submitting; deadline closing; disabled/not contestant; terminal | One filled primary at a time; hold-to-confirm on TAKE; case picker replaces buttons; keyboard/touch ≥44px; session status label |
| `AudienceTicker` | Sealed predictions count + seat count + join link | zero; some; full; spectator | Never shows choice split before decision; bots labelled; "16 prediction seats" honest |
| `RevealOverlay` | Case open moment: asset, qty, live USD, cap | opening; revealed; reduced-motion instant; error fallback | Uses Episode `revealed_cases` only; value tagged `Offer`? It's live case value: tag `Market` + timestamp, and cap note |
| `HoldToConfirm` | Press-and-hold action button (re-tokened 21st 23527) | idle; holding; releasing/cancelled; committed; disabled | 0.8s (duration configurable), no haptics on desktop; keyboard support; label stays "Hold to take 42.10 test USDC" |
| `PredictionBar` | Audience split / pick buttons preview | sealed counts only before decision; reveal split after; full; spectator | On landing can show replay split (tagged `replay`); on live never leak counts by choice until decision |
| `PredictButtons` | Audience TAKE/OPEN | enabled; pending; sealed; locked; late race; seat full | Big 56px targets; two distinct labels + icons, not colour alone; no "bet" language ("Predict the move — free") |
| `ReceiptStamp` | Result/finality seal + receipt metadata | pending; paid; fallback; aborted/void; error | Only stamps after observed settlement; `PAID`/`VOID` + test-USDC line; 21st 52971 adapted |
| `ProofChip` / `DataTag` / `TxLink` / `Hash` | Proof and data truth labels | live/stale/replay/demo/cut; pending/confirmed/observed; broken link | Every claim opens; copy button; explorer link |
| `ProofWall` / `IntegrationTable` | `/proofs` claim registry | loading; verified; failed; pending; cut; broken link | `N verified / M total / K cut`; rows generated from proofs.json; no green without artifact |
| `Stepper` | Open show / finalize progress | upcoming; current; done; failed; retry | Real chain steps only; tx chips per step |
| `Dialog`/`Sheet`/`Toast` (Sonner) | Case picker sheet, withdraw sheet, confirm, errors | open/closed/loading/success/error | Focus trap, Esc, return focus; toast never sole error state |
| `EmptyState` / `ErrorState` / `Skeleton` | Honest empty/blocked/loading | per page | Shape-matched skeleton <100ms; error keeps input + retry + last-good age |
| `LeaderboardPodium`/`LeaderboardTable` | Season points | empty; rows; my seat; bot labels | Re-tokened 21st 13057; don't show fake rows/potted stats |
| `TicketCard`/`BurnerCard` | Audience/qualification ticket with burner address | default; torn/redeemed; faucet pending; faucet limited | Re-token 21st 44106 CSS; real address/balances; warning low-value testnet |
| `Ticket/RecapShare` | Result recap share card | ready; copied; no receipt pending | text + link, no fake user counts |

Additional state components: `TxToast`, `BurnerChip`, `NetworkBanner`, `RulesSummary`, `FormulaBox`, `FAQ`, `JudgeTour`, `StackStrip`, `FinalCta`, `Countdown` (21st 6067 rewritten/no Ark if unwanted).

## 7. Screens (visual notes; full flows in APP-FLOW)

| Route | Visual job | Hierarchy / layout | Key states |
|---|---|---|---|
| `/` Landing | 10-second understanding + one rich moment | H1/lead/CTA left; `BankerStage` right; sections per LANDING-SPEC; shell quiet | replay/live/demo/empty stage; mobile stacked with CTA before stage; reduced motion |
| `/play` Lobby | Trust + simple 3-step start | Left 7 cols: Qualify, pick 6 case backs, Open show CTA; right 5 cols sticky `BurnerCard` + rules summary + stepper; mobile single column thumb CTA | faucet loading/limited; qualified; capacity full; step failure/retry |
| `/episode/[id]` Live stage | The show | Stage panel dominates; 12-col: centre 5 offer+cases+decision; left 4 Banker line/ticker/audience; right 3 proof log + audience join; mobile: offer → cases → decision sticky | all phases; reveal overlay; paused; terminal; spectator role notice if not contestant |
| `/episode/[id]` Result | Peak-end | Left 7: receipt + payout card + full 6-case reveal; right 5: prediction score, proof links, withdraw, share | pending finalize; action vs fallback; aborted; withdraw pending/settled/error |
| `/episode/[id]/watch` Audience | Thumb play-along | Stage-lite: offer/countdown/prediction controls top; case strip; reaction bar; no take-over; mobile-first single col | no burner; seats full; sealed; resolved; late race; terminal |
| `/episode/[id]/proof` | One-episode proof | Stepper top; receipt card; privacy test panel; tx table; offer recompute; replay | verified/pending/failed/cut |
| `/proofs` | Judges' index | Summary ratio; filter by integration; table/cards per row; links; LIMITS banner | verified/failed/pending/cut; broken link amber |
| `/leaderboard` | Season points | Podium (top 3 if ≥3, else table flat—**no fake podium if fewer than 3 real/bot seats? bots allowed labelled**); my seat card; table | empty; only bots (labelled); real rows |
| `/rules` | Honest rules | Article max 68ch; formula card; fairness invariants; limits panel; no paid chance callout | static |

**Stage-specific anatomy (desktop):** stage header row: `SHOW 001 · ROUND 2` (mono, small) left; `DEVNET` chip + audience count right. Offer board top centre: label "The Banker offers" + big number + countdown + `Offer #2 · 5 cases left`. Case grid below. Bottom row: Banker line (left) + decision panel (right, within stage frame or just below? decision controls inside stage bottom for cohesion). On mobile, offer board at top inside stage, case grid 3×2, decision pill/panel sticky below stage with same cream/baize surface so thumb zone stays on-stage. Avoid two primary buttons; when Offer active only the current allowed action is filled (OPEN is quiet secondary until picker).

## 8. Accessibility

- WCAG 2.2 AA minimum; contrast table §2.1; new pairs checked with `21st-pool contrast`; stage pairs may use cream/brass.
- **Colour never alone:** sealed = lock icon + word "sealed" + no value; opened = reveal + "live value"; correct prediction = check + "correct"; wrong = x + "wrong"; TAKE/OPEN different words/icons not just colour; live dot has text "live · 2s ago"; errors icon+word.
- Focus ring: 2px solid `--signal`, 2px offset on shell; `--brass-strong` inside stage; never removed. Stage controls keyboard reachable in DOM order: case grid → offer → decision/audience; hold-to-confirm keyboard alternative.
- Targets ≥44×44 (56px for stage primary/predict). Spacing between adjacent controls ≥8px.
- Semantic HTML: header/nav/main/sections; tables `<table>` with captions; tabs `role=tablist/tab/tabpanel` keyboard; FAQ native `<details>`/accordion semantics; headings one H1 per page.
- **Live regions:** offer/phase/deadline/result state wrapped in `role="status" aria-live="polite"`; urgent timeout/paused/error `role="alert"`; avoid announcing every second/number change (announce offer changes, not countdown ticks).
- **Text equivalents:** stage has accessible summary (`aria-label` or visually hidden text): "Case 3 opened: 0.12 SOL, $23.40. Offer 2 is 31.20 test USDC with 8 seconds left."; ticker has table/list alternative; charts/prediction bars have numeric summary; receipt stamp has text status; "Try to peek" shows outcome text.
- `prefers-reduced-motion`: all stage animations instant; marquee static; number roll swap; no loss of information.
- `prefers-contrast: more`: hairlines/tints strengthen.
- Screen-reader/mobile test at 390/1440; axe 0 serious/critical via Playwright; manual keyboard run of full episode/audience flow.
- Touch/zoom: no `user-scalable=no`; text can zoom 200% without horizontal scroll except ticker/table with contained scroll.

## 9. Assets needed (build list)

| Asset | Spec | Status/Tools |
|---|---|---|
| Wordmark `BANKER` | Allo 500/Instrument Serif? Small lockup: a 3×2 case-dot mark (one brass/open) + `BANKER` wordmark; footer halftone wordmark | Build SVG/CSS in repo at P2; no trademarked images |
| Mark glyph | 24px: six squares/slots, one offset/open, brass accent in stage; emerald in shell | SVG, crisp at 24/48/180 |
| OG image / social preview | 1200×630, light shell left, stage right with H1, `DEVNET`/test-USDC line | `tools/shoot.mjs` or Playwright screenshot of `/` crop |
| Favicon/app icon | 512/192 PNG + SVG; light bg, emerald/ink mark | Generate from SVG |
| Fonts | `AlloVariable.woff2` + `Allo-OFL.txt` (copied from reference); Instrument Serif + IBM Plex Mono via next/font or local | P2 setup; check licenses |
| Empty-state mini | Honest "No live show yet" with case grid ghost + CTA (no illustration style mismatch) | CSS/SVG |
| Demo stage seed | Labelled `DEMO` case contents only if no real replay exists; otherwise actual replay data | P2; copy stage from real fixtures |
| Proof stamp | `PAID`/`VOID`/`SEALED` stamp CSS/SVG; paper-like flat tint (stage cream or shell brand-soft), no texture noise/gradients | CSS |
| Screenshots | 390/1440 for `/`, `/play`, `/episode/[id]` (live + result), `/watch`, `/proofs`, `/leaderboard`, `/rules`; store `docs/assets/shots/` | P2/P3 via `tools/shoot.mjs` |

## 10. Design process order (per phase; update its output)

1. **Before build:** read this + `LANDING-SPEC.md` + `COMPONENTS-21ST.md`; `frontend-design` skill sets direction (done here).
2. **Layout/structure:** `charles-design-laws` checklist: one job per screen, primary visible, grouping, serial position, Zeigarnik (stepper/progress), peak-end result.
3. **Build:** copy shell patterns from Bunker/CompostIQ reference only if permitted by repo license (owner repos; copy files not git links per innomax procedure); apply tokens; no stock 21st look.
4. **Audit:** `charles-unslop`; check hard rules; grep banned words (`rg -i "seamless|unlock|supercharge|revolutioni|all-in-one|ai-powered|next-gen|deal or no deal|win big"`), emoji, gradients (`bg-gradient|from-|to-|bg-linear`), purple/violet colours, glows/shadows.
5. **Motion:** `charles-ux-animation`; verify easing/durations, no auto motion, reduced motion.
6. **Polish:** `charles-polish`; check hover/press/focus, spacing, optical alignment, tabular numbers, mobile thumb zone.
7. **Detect:** `npx impeccable detect <url>` clean (or record disposition); axe 0 serious/critical; screenshots 390/1440 side by side; log deviations in `DECISIONS.md`.
8. **Never skip:** real data/tag audit, proof chips opening, incognito contrast, reduced-motion pass.

## 11. Deviations / open design questions

- Q-004 final name/wordmark and accent approval: emerald proposal `[ASSUMED]`. If owner chooses ember/other accent, update only `--signal`, `--signal-hover`, `--stamp`, `--brand-soft*`, and contrast table/README; stage baize/cream/brass remains the show world (or changes with concept).
- 21st licence lines: CLI does not show licences; check each source page before publishing; visible attribution links required when published. Log in `COMPONENTS-21ST.md` + README credits.
- Sound: optional browser-generated cue tones/speech; default OFF with clear toggle; no autoplay; captions/transcript for all Banker lines. If time is short, text-only is valid (don't ship broken audio).
- Poster/stage "lighting" is flat tonal steps; if a render/screenshot needs more theatre, add shape/scale/hairline detail—not gradients/glows.
