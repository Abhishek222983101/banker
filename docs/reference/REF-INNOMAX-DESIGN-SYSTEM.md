---
doc: design-system
status: filled
last_updated: 2026-12-20
---
# FuelLens design system
Skills in order: `frontend-design` (direction) → `charles-design-laws` (structure) → build → `charles-unslop` (audit) → `charles-ux-animation` (motion) → `charles-polish` → `npx impeccable detect <url>` clean → screenshot (`node tools/shoot.mjs`). Shell: the **Bunker UI** (same landing structure as Bunker, CompostIQ and LogiTHON); only the words, one accent colour and the **hero** change. Page mapping: `PROTOTYPE/PROTOTYPE-UI-MAP.md`. Component plan: `COMPONENTS-21ST.md`.

## 0. Direction
| | |
|---|---|
| Subject | Knowing what fuel is on the belt before it burns, confirming it from the flame, and keeping proof |
| Audience | An operator on a tablet in a hot, dusty boiler house; an energy manager at a desk; a purchase head in a dispute; a verifier; a judge with 3 minutes |
| Primary job | Operator: "is this lot wet and what do I do?" · Manager: "what is it costing and is it working?" · Procurement: "can I prove it?" · Judge: "show me it works and tell me what is real" |
| Shell | Bunker (neutral light base, Instrument Serif headlines, Allo body, IBM Plex Mono data, corner-bracket frames, dotted grids, proof chips, judge tour) |
| World (for the one rich moment) | A husk-and-straw palette: kraft/ash paper, steel gauge, a magnifier. Fuel photographed on a matte tray under a lens |
| Character | Calm, exact, industrial. Restraint everywhere; warmth from one amber accent |
| Signature moment 1 | **The Lens (hero).** A circular lens follows the pointer across a real photograph of fuel; inside it, the model's output is drawn: type, moisture with an interval bar, energy per kg. Outside the lens the photo is plain. Caption: "Model output on a demo image" with a `Demo` tag |
| Signature moment 2 | **The Passport seal.** Verify walks the chain, events tick down the margin, an ink seal stamps; a tampered chain breaks visibly at the bad event (reused from CompostIQ/Bunker `stamp-in`) |
| Concept line | "Know the fuel before it burns." |
| **Product-specific rule** | **Four kinds of number must never look alike:** `lab` (solid ink, "Lab" chip), `estimate` (slate, dashed, "Estimate" tag, always a range), `boiler-confirmed` (teal solid, "Boiler-confirmed" tag), `simulated` (grey "Simulated" chip). A bare single number for an estimate is a bug (NFR-01) |

## 1. Anti-slop rules (hard; breaking one needs a DECISIONS entry)
1. No purple-by-default, no gradients (backgrounds or text), no glows or coloured shadows, no blobs/orbs.
2. One neutral background; one accent on < 5% of the screen (primary button, focus, one key number).
3. Depth = a surface one step lighter + hairline border at 6–10% opacity.
4. No emoji in UI; one line-icon set (lucide), one size, one stroke.
5. No pill badge above the headline, no stat banner, no unsourced counts, ratings or logos.
6. Copy says what it does, for whom. Banned: seamless, unlock, supercharge, revolutionize, all-in-one, AI-powered, "!".
7. Left-align; don't centre everything. A product visual on the right or in the hero.
8. One filled primary button per screen, ≤ 1 quiet secondary; 44–48 px tall.
9. Sentence case; no tiny ALL-CAPS labels.
10. Headline weight 400–500, hierarchy from size; don't accent one word.
11. 4-pt spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96; sections 80–128 px apart.
12. Radius by size: 4–6 tags · 8–10 buttons/inputs · 12–16 cards; nested = outer − padding.
13. Numbered markers only for real sequences; every number sits next to what it measures, with a source or tag.
14. No icon tile on every card.
15. Nothing moves on its own; one easing `cubic-bezier(0.22, 1, 0.36, 1)`; 120–180 ms hover/press; 300–500 ms enter; respect reduced motion.
16. Richness in one or two product moments only; nav, buttons, text stay quiet.
17. (murphmaxxing "9 moves from Claude slop") No cream + orange pairing as a default, no italic-serif accent word in the headline, **no fake dashboard in the hero** (our hero shows a real photo and labels it Demo), the headline says what the product does.
18. **No fake data without a tag.** Seeded or simulated content always shows `Demo` or `Simulated`.

## 2. Tokens (CSS variables in `app/globals.css`, mapped into Tailwind v4 `@theme`)
Contrast measured with `21st-pool contrast` on 20 Dec 2026.
| Token | Value | Use | Contrast |
|---|---|---|---|
| `--bg` | `#FAFAFA` | page | ink on bg 19.06:1 |
| `--surface` / `--surface-2` | `#FFFFFF` / `#F4F4F5` | cards / insets | |
| `--ink` / `--ink-muted` | `#09090B` / `#5F6068` | text, measured lines | muted on bg 5.99:1 |
| `--hairline` / `--hairline-strong` | ink 7% / 13% | borders, frames | |
| `--brand` = `--signal` | **`#B45309`** husk amber (hover `#92400E`, soft 6%) | primary button, focus ring, the one key number | white on brand 5.02:1; hover 7.09:1 |
| `--stamp` | `#78350F` | passport seal ink | on ash paper 7.37:1 |
| `--estimate` | `#3F5A86` slate | estimates: dashed lines + "Estimate" tag | white on slate 6.96:1 |
| `--confirmed` | `#0F766E` teal | boiler-confirmed values | white on teal 5.47:1 |
| `--good` / `--warn` / `--risk` | `#0F7B4B` / `#8A6A00` / `#C2261B` | pass · caution · fault | 5.31 / 5.07 / 5.85 :1 |
| `--sim` | `#71717A` | "Simulated", "Replay", "Demo" chips | on bg 4.63:1 |
| `--ash` | `#ECE7DF` | passport label background only | ink on ash 16.16:1 |
Why not the CompostIQ ember: FuelLens needs its own identity inside the same shell; husk amber reads "dry fuel" and stays distinct from the slate/teal data colours. Swapping back to Bunker blue or ember means changing two tokens.

## 3. Type
Instrument Serif 400 for display (`.h-xl`, `.h-lg`, page H1, tracking −0.015 to −0.02 em) · Allo (variable) for UI/body, 16 px (17 at md), line 1.6 · IBM Plex Mono, tabular, for codes, hashes, readings, kg, MJ/kg, %. Indian number format `Intl.NumberFormat('en-IN')`; units always shown; hashes shortened `a3f9…7c21` with copy.

## 4. Layout, space, motion
Max width 1200 px, 12 columns; Lot page: timeline spans 8 columns, side rail (estimate card, advice) 4. Mobile: one column, primary action pinned to the thumb zone. Radius scale from Bunker (10 px base). Motion set from Bunker (`fade-up`, `reveal`, `stamp-in`, `dg-fill`, wires). The **Lens** follows the pointer with a 120 ms lag, snaps to a keyboard-reachable set of three spots (so it works without a mouse), and is disabled under reduced motion (a fixed lens with all three readings listed). Live numbers roll for 200 ms (tabular, no bounce).

## 5. Screens
| Route | Who | One purpose | Primary action |
|---|---|---|---|
| `/` | everyone | understand FuelLens in 10 seconds, then pick a path | "Start the judge tour" |
| `/live` | operator, manager | see the lot on the belt now and the boiler's reaction | open the lot |
| `/lot/[code]` | all | one lot: early vs late vs fused, advice, passport link | stage action when allowed |
| `/boiler` | manager, judge | what does this moisture do to efficiency, slag and ₹ | drag the slider |
| `/advisor` | manager | see advice and shadow-mode results | accept/reject |
| `/supplier/[id]` | procurement | evidence for disputes | download evidence |
| `/ccts` | sustainability | generate the evidence pack | download pack |
| `/passport/[code]`, `/verify` | anyone with the QR | can I trust this record? | Verify |
| `/try` | judge | drop a photo, see type and moisture ± interval | upload |
| `/business` | judge, buyer | value, price hypotheses, competitors | change inputs |
| `/proofs`, `/roadmap`, `/model`, `/how/*`, `/status` | judge | every claim opens something real; what is built vs simulated vs future | open row |

## 6. Components (names used in code)
| Component | Notes |
|---|---|
| `FuelLens` (hero) | the Lens reveal over a photo; readings drawn from a fixed demo inference result |
| `IntervalGauge` | big number + interval bar; estimate style by default |
| `ConfirmTimeline` | early dashed slate → confirmation teal at t₀+τ → collapsed band; markers for oven samples |
| `DataTag` | live / lab / estimate / confirmed / sim / replay / demo |
| `LotCard`, `LotStageRail` | lot summary; stages Received → Estimated → Fed → Confirmed → Closed |
| `AdviceStack` | advisory cards with reason, interval, model version, accept/reject |
| `SankeyEnergy` | fuel → steam, flue gas, moisture loss, hydrogen loss, radiation, unburnt |
| `ParityPlot`, `ForestPlot`, `CoverageCurve` | evaluation figures with text summaries |
| `SupplierCalendar` | calendar heat-map of delivered moisture |
| `Passport` + `ChainVerify` + `Seal` | signature moment 2 (ash-paper label) |
| `RoiCalculator`, `PricingTiers`, `CompareTable` | business page; every figure tagged hypothesis |
| `TourBar`, `PageGuide` | judge tour from Bunker |

## 7. Accessibility
WCAG 2.2 AA. Targets ≥ 44 px (48 on the operator view). Every chart has a text summary and a data-table toggle. Colour is never the only signal (estimate = dashed + tag; confirmed = tick + word). Visible focus ring (`--signal`, 2 px). Reduced-motion path for the Lens and verify sequence. Language switch EN / हिंदी / मराठी on the operator view (P2).
