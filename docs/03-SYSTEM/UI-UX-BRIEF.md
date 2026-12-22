---
doc: ui-ux-brief
status: filled
last_updated: 2026-12-21 21:42 UTC
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# UI/UX BRIEF — BANKER

> **Six Documents #4.** The one-page brief; full tokens/motion/components are in `DESIGN-SYSTEM.md`, section map in `LANDING-SPEC.md`, screen flows in `APP-FLOW.md`, 21st plan in `COMPONENTS-21ST.md`.

## Audience and tone

- **Primary:** a hackathon judge with 3 minutes and no wallet; a contestant on a phone; an audience member on an invite link; a sponsor/operator; a verifier.
- **Tone (three adjectives):** **composed, theatrical, exact.** A daylight editorial studio shell; a quiet, material game-show stage inside it. Prime-time quiz show, never a crypto casino.
- **One-line design idea:** *the studio around the stage* — neutral Bunker-family shell for reading/proving; deep baize/cream/brass for the one show moment.
- **Signature moment:** `BankerStage` — six sculpted cases; open one → lid slides, asset + live USD stamp lands, the Banker offer rolls to its new number, audience prediction chips flip. Try-to-peek returns null. Only one rich moment; everything else quiet.
- **Product-specific rule:** four kinds of numbers never look alike: **Market** (live feed + age), **Offer** (large tabular + formula), **Sealed** (no number, lock + word), **Paid** (receipt/balance + stamp + tx).

## Reference products (borrow / avoid)

| Reference | Borrow | Avoid |
|---|---|---|
| **Bunker** (`~/bunker/docs/03-design/DESIGN-SYSTEM.md`, `~/bunker/apps/web`) | Neutral `#fafafa`/white shell, hairlines, corner ticks/brackets, masked dot grid behind hero only, fonts Instrument Serif + Allo + IBM Plex Mono, `DataTag`/`ProofChip`/`Frame`/halftone footer, judge tour, section rhythm, one strong live data moment, accessibility discipline, no gradients/glows | Blue brand, threat gauge/economy map, crypto HUD/hexagon visuals, heavy cryptography jargon, every page dense with dashboards |
| **Qorescope** (`~/qorescope/docs/03-SYSTEM/DESIGN-SYSTEM.md`, landing components) | Landing section map/structure, editorial headline, evidence rows, "verify" stamp moment, proof-first tone, source links | Fleet dashboard/rosette chart density, dark-theme default, regulatory/rollup vocabulary |
| **innomax-fuellens** (`~/innomax-fuellens/docs/03-SYSTEM/DESIGN-SYSTEM.md`, `PROTOTYPE-UI-MAP.md`) | Newest proof of Bunker shell reuse; hero-specific one rich moment; story panel + judge stop list; 21st components re-tokened into shell; amber/slate/teal data semantics | Lens-on-photo interaction, industrial/fuel vocabulary, simulated vs lab tags (replace with Market/Offer/Sealed/Paid/replay/demo) |
| **A TV game-show set** (generic cultural reference; no trademarks/logos) | Six numbered cases, a host table, a mechanical offer board, cue lights, audience show | Any "Deal or No Deal" branding/imagery/briefcase clone; neon casino floor; gold gradients; confetti; flashing lights |
| **Crypto consumer apps** (generic) | Fast, friendly no-wallet onboarding; clear balance/receipt | Wallet-extension-first flows, degen slang, price-green/red-only meaning, wallet modal before value |

**Explicitly reject:** purple gradients, glassmorphism, glow cards, 3D blob renders, bento grid of twelve features, fake dashboard hero, fake social proof/counts, emoji icons, stock shadcn look, Inter default, cream+orange, uppercase tracked eyebrow labels, three identical feature cards with icon tiles, “WIN BIG” casino voice.

## Color palette (tokens in DESIGN-SYSTEM §2)

| Role | Hex / value | Notes |
|---|---|---|
| Page / card / inset | `#FAFAFA` / `#FFFFFF` / `#F4F4F5` | neutral daylight shell |
| Text / secondary | `#09090B` / `#5F6068` | 19.9:1 / 5.99:1 on bg |
| Hairlines | ink 7% / 13% | depth via hairline + surface step only |
| Brand emerald | `#0A5C45` (hover `#084A38`, ink white) | links, primary fill, focus, live dot, one key number; <5% screen |
| Tint | `rgb(10 92 69 / .07)` (`#E8F1ED` composite) | selected/result panels; signal on tint 6.93:1 |
| Stamp | `#0F5C45` | proof/receipt seal on shell |
| Good / warn / risk | `#0F7B4B` / `#8A5A00` / `#C2261B` | status with word/icon; soft tints |
| Stage baize | `#0B2B24`, surface step `#10372E` | only inside `BankerStage`/live stage frame |
| Stage ink / muted / brass | `#F4EFE3` / `#A8BDB4` / `#D8B56A` | 13.21 / 7.65 / 7.75 on stage |
| Stage risk/good | `#FF9C8F` / `#8FE2B6` | check before use; always word+icon |

Accent cover: emerald + tint should cover <5% of light-shell screen outside stage. Stage panel is the one dark area and is capped to its frame.

## Typography

- **Display / section titles:** Instrument Serif 400 normal (never italic accent; never colour one word). H1 `/` 40/42 → 76/78; other page H1 32/36 → 48/52; section H2 30/34 → 44/48.
- **UI/body:** Allo variable 400 (titles 500), 16/24 → 17/26; lead 17/27 → 19/29; small 14/20; caption 13/18; max 68ch prose.
- **Data:** IBM Plex Mono 400/500 tabular for offers? *Offer number uses Allo 500 tabular* 48–56 → 72–88; prices/feeds/hashes/receipt IDs/case meta use Plex Mono 13–14/20.
- **Case numbers:** Instrument Serif 400 on cream plates inside stage (static, 30→40px).
- Sentence case; headings from size, not weight; no all-caps micro labels (exceptions: wordmark, DEVNET, BOT, receipt stamp).

## Components (full table DESIGN-SYSTEM §6)

**Shell:** SiteHeader/MobileSheet/SiteFooter, Frame, DataTag, ProofChip, Stepper, Toast, Dialog/Sheet, Empty/Error/Skeleton, BurnerCard/TicketCard, Countdown.
**Show:** `BankerStage` (signature), `CaseGrid`, `CaseCard`, `OfferBoard`, `BankerLine`, `TickerStrip`, `DecisionPanel` + `HoldToConfirm`, `RevealOverlay`, `AudienceTicker`, `PredictButtons`/`PredictionBar`, `ReceiptStamp`, `ProofDrawer`, `TxToast`.
**Proof/result:** ReceiptStamp, ProofWall/IntegrationTable, OfferRecompute, PrivacyTest, ResultRecap/CaseRevealGrid, PayoutCard, WithdrawPanel, LeaderboardPodium/Table, RecapShare.
**Rules:** FormulaBox, LimitsPanel, FAQ, JudgeTour, StackStrip, FinalCta.

Every interactive element has hover / active / focus-visible / disabled / loading / error / success states; disabled controls carry helper text; errors keep user input and offer retry; no spinners >400ms without text/label; no dead buttons.

## Layout rules

- 390px baseline and 1440px desktop. Container 1200px, `px-4 md:px-6`; 4 cols mobile / 12 cols ≥1100; gutter 16/24.
- Spacing 4/8/12/16/24/32/48/64/96; landing sections 80–112px vertical; app pages 32–48 under sticky header.
- Landing: hero words left (5 cols), stage right (7 cols); sections follow `LANDING-SPEC.md` order. CTA visible before stage on mobile.
- Live stage: desktop left rail 4 (Banker line/ticker/audience/proof log) + centre 5 (offer/cases/reveal) + right 3 (decision/join/proof details); mobile offer board → cases → sticky decision panel thumb zone.
- Radius 6/10/14/16; max 5 nav + More; footer halftone wordmark; proof row at bottom of pages (≤3 strong links).
- Use real data modules only; skeletons shape-matched under 100ms; live polling 1–2s paused when hidden; SWR/server fallback.

## Screen notes (full specs APP-FLOW + LANDING-SPEC)

| Screen | Hierarchy | Primary action | Signature / moment |
|---|---|---|---|
| `/` landing | H1 "Six cases. The Banker is the market." → lead → CTAs → stage → stack strip → episode story → load-bearing tabs → judge tour → why now → Banker's rule → sponsors/builders → FAQ → final CTA | **Play a case** → `/play`; secondary Watch live/Proof | `BankerStage` replay/live; Try-to-peek null |
| `/play` lobby | Qualify → pick lucky case → open show; burner/rules rail | **Open the show** (only when ready) | Six case backs; stepper with tx chips |
| `/episode/[id]` live | Offer board + cases + decision dominate; audience count, ticker, Banker line secondary | TAKE (hold) or OPEN → pick | Case open reveal + offer roll + audience chips flip |
| `/episode/[id]` result | Payout + receipt + full 6-case reveal + prediction score + proof links | **Play again** / **Verify proof**; withdraw secondary | Receipt stamp after observed settlement |
| `/episode/[id]/watch` | Prediction TAKE/OPEN thumb controls + offer/countdown; case strip | Predict TAKE/OPEN (free) | Sealed → flip correct/wrong |
| `/proofs` | Summary ratio → integration rows → LIMITS | Open artifact | "Every claim opens something real." |
| `/leaderboard` | My points card + podium/table | Open next episode | Real rows; bots labelled |
| `/rules` | Rules article + formula + fairness + limits | Play | Formula box |

## Accessibility

- WCAG 2.2 AA; text contrast ≥4.5:1, large ≥3:1; check every new token pair with `21st-pool contrast`; no meaning by colour alone (word + icon + shape).
- Visible focus ring 2px `--signal` / brass on stage; keyboard reaches all controls; TAKE hold-to-confirm keyboard alternative + screen-reader instruction; dialog focus trap/Esc/return focus.
- Targets ≥44×44 (56px stage decisions/predictions); primary CTA visible above fold at 390; zoom 200% no horizontal page scroll (tables/ticker contained scroll).
- Live regions: offer/phase/result `role=status aria-live=polite`; timeout/paused/error `role=alert`; don't announce every countdown tick. Stage accessible text summary; ticker table alternative; receipt/stamp text.
- `prefers-reduced-motion`: instant reveal/roll/static marquee/solid dots; stage remains fully understandable. `prefers-contrast:more` strengthens hairlines/tints.
- No emoji, no flashing/pulsing beyond live dot opacity; no autoplay sound; optional audio toggle off by default with captions if ever enabled.
- Verify: axe 0 serious/critical, Playwright screenshot 390/1440, keyboard-only run of contestant + audience, incognito no-wallet test.

## Interaction states (default / edge)

- **Buttons:** primary emerald fill white text; hover `--signal-hover`; active scale .98; focus ring; loading label stays + small spinner; disabled helper text; never two filled primaries.
- **Stage:** `live` vs `replay` vs `demo` vs `empty` vs `paused` vs `finalized`; skeleton for each; stale last-good + age; offline strip. Reveal only after on-chain open; offer only from chain; no simulated count-up.
- **Errors:** plain reason + what to do + retry; keep state; if tx submitted show sig + explorer; if uncertain show "checking" not failure/success. Timeout race refreshes phase with explanation: "The contestant decided first."
- **Audience:** no burner/permission → spectator fallback with honest line; seats full → spectator + reactions if available; faucet limited → reset time/Phantom path.
- **Withdraw:** pending/queued/settled/error; ER balance stays visible; success only after base balance observed.
- **Try to peek:** only in live episode; result null -> stamp; if TEE unavailable, say "could not test now" (no green).

## Assets needed

Wordmark + six-slot mark SVG, favicon/app icons/OG image (1200×630), fonts (Allo woff2+OFL, Instrument Serif, IBM Plex Mono), copy bank (headline, Banker lines, FAQ, rules, labels), demo stage data fixtures (clearly `DEMO` until replay exists), receipt stamp SVG/CSS, screenshots 390/1440 for every route, README banner/GIF (optional P3, Bunker visual spec pattern), LIMITS/attribution block. Full list in DESIGN-SYSTEM §9.

## Design gates

| Gate | Pass condition |
|---|---|
| Direction freeze | This brief + DESIGN-SYSTEM §0 signed off in DECISIONS (Q-004 name/accent may remain open but no build without token set) |
| Shell parity | `/` and app pages use tokens/fonts; no stock 21st styling; no purple/gradient/glow; axe/contrast clean |
| Signature moment | Stage looks like a show at 390/1440; reveal/offer/audience chips work with real data; reduced-motion path; screenshot reviewed |
| Proof polish | Every ProofChip opens; demo/replay tags honest; `impeccable detect` clean; README/landing copy has no banned words |
