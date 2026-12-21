---
doc: prototype-ui-map
status: planned
last_updated: 2026-12-20
---
# FuelLens prototype UI: the Bunker shell, one new hero
**Sources, all the owner's own repos (never clone, copy files):** `~/quasar-compostiq/apps/web` (already a Bunker port: tokens, role cookie, DataTag, header/footer, tour, passport, verify, proofs, status, simulator ticks) and `~/bunker/apps/web` (the original; reference screenshots in `~/quasar-compostiq/docs/03-SYSTEM/ref-bunker/`). Landing structure is the same one used by Bunker, CompostIQ and the LogiTHON app. **Rule:** keep the structure, rhythm, components and motion; replace every word, number, icon and route; change the **hero** and the accent colour. Compare side by side at 1440 and 390 before calling a page done.

## 1. What we keep, what changes
| Element | Source file (CompostIQ) | Keep | Change |
|---|---|---|---|
| Fonts: Instrument Serif, Allo, IBM Plex Mono | `app/layout.tsx`, `app/fonts/` | ✅ | |
| Neutral base, hairlines, corner brackets, dotted grids | `globals.css`, `components/landing/Frame.tsx`, `components/ui/*` | ✅ | |
| Kit: `PageHeader, Section, Panel, Stat, ProofChip, DataTag, Hash, CopyButton, CodeBlock, Tabs, EmptyState, ErrorState, Skeleton` | `components/kit/index.tsx` | ✅ | `DataTag` kinds → live, lab, estimate, confirmed, sim, replay, demo |
| Header, footer, halftone wordmark, role pill | `components/site/*` | structure | `UnitChip` → `LotChip`; wordmark "fuellens" |
| Judge tour + page guide | `components/guide/*` | ✅ | 8 stops (§4) |
| Pipeline hero | `components/landing/PipelineHero.tsx` | **replaced** | **Lens hero** (§5.1) |
| StoryPanel (tabs + replay) | `components/landing/StoryPanel.tsx` | engine | our 4 steps |
| Passport view + verify | `components/passport/PassportView.tsx`, `app/(site)/verify` | ✅ | ash-paper label, event types |
| Proof wall, status page, docs shell | `app/(site)/proofs`, `status`, `docs` | ✅ | our rows |
| Role cookie + `requireRole` | `lib/server/auth.ts`, `guard.ts` | ✅ | roles: operator, manager, procurement, auditor, admin |
**Drop from CompostIQ:** compost phases, correction loop, drill, market/orders, fleet map of societies, Hindi/Marathi ops page (P2 later).

## 2. Tokens (re-token, don't restyle)
| Token | CompostIQ | FuelLens |
|---|---|---|
| `--brand` / `--signal` | `#C2410C` ember | **`#B45309`** husk amber (hover `#92400E`) |
| `--stamp` | `#7C2D12` | `#78350F` |
| `--estimate` | `#3F5A86` | same |
| new `--confirmed` | — | `#0F766E` teal |
| `--sim` | `#71717A` | same |
| `--kraft` | `#EFE6D6` | → `--ash` `#ECE7DF` |
| phase colours | compost phases | none; lot stages use ink/slate/teal |
Contrast table in `DESIGN-SYSTEM.md §2`. Everything else (radius 10, easing, keyframes, focus ring) unchanged.

## 3. Global chrome
- **Header nav:** Live · How it works ▾ (Station, Fusion, Passport) · Lots · Boiler · Advisor · Proofs · More ▾ (Business, CCTS pack, Supplier, Try a photo, Model, Roadmap, Status, Docs)
- **Header chip** (replaces `UnitChip`): `● BOILER-1 · O₂ 6.8 % · Simulated` from the stream; shows "Rig" when the emulator is live, amber when stale.
- **Primary CTA:** "Start the judge tour →" · **Role pill:** app pages only.
- **Footer columns:** Product (Live, Lots, Boiler, Advisor) · Prove it (Proofs, Verify a passport, Model, Status, Roadmap) · Build (Station and wiring, Fusion, API, Repo) · Event (Thermax Innomax 2.0 · theme 5 · team · college). Bottom line: "Prototype for Thermax Innomax 2.0. Simulated and demo data are labelled." Halftone wordmark `fuellens`.

## 4. Judge tour (8 stops, ~3 minutes)
1. **Live** `/live`: a lot on the belt, the boiler reacting
2. **Lot** `/lot/LOT-DEMO-0042`: early, late, fused; the camera correction
3. **Boiler** `/boiler`: drag moisture, watch efficiency, slag risk and ₹ move
4. **Advisor** `/advisor`: advice with reason; shield refuses an unsafe one
5. **Passport** `/passport/LOT-DEMO-0042`: verify; then tamper
6. **Supplier** `/supplier/SUP-03`: evidence for a dispute
7. **Business** `/business`: ROI calculator and pricing hypotheses
8. **Proofs** `/proofs`: every claim opens something real

## 5. Pages

### 5.1 `/` landing (Bunker section order, new hero)
| # | Bunker/CompostIQ section | FuelLens section | Content |
|---|---|---|---|
| 1 | PipelineHero | **Lens hero** | H1 (`.h-xl`): "Know the fuel before it burns." Lead: "FuelLens estimates the moisture and energy of biomass fuel from a camera on the feed belt, confirms it from the boiler's own response, and gives every lot a passport anyone can verify." CTAs: **Start the judge tour** · Try a photo. Visual: photo of fuel on a tray; a **circular lens (21st 52878 re-tokened)** follows the pointer; inside the lens the model output is drawn: `rice husk 81 %`, `moisture 31 % [27–36] Estimate`, `9.0 MJ/kg [8.1–9.8]`; outside, the photo is plain. Three keyboard spots; reduced-motion shows the same three readings as a list. Caption chip: `Demo` "Model output on a demo image" |
| 2 | UsedMarquee | same | PyTorch · ONNX Runtime · MobileNetV2 · Kalman filter · conformal prediction (MAPIE) · SHA-256 hash chain · HMAC-SHA256 · Next.js · Neon Postgres · ESP32 · Raspberry Pi · IS 17655 / ISO 18134 · BEE heat-loss method · Phyllis2 · WoodChip-MC · OPC-UA |
| 3 | LandingHero + StoryPanel | same | H2 "Look. Listen. Fuse. Prove." Fact row (4 cols, `DataTag`): **Looks** "31 % [27–36], read 12 s ago" · **Listens** "boiler confirms about 21 min after loading" · **Fuses** "interval 9 pts → 5 pts once the boiler confirms" · **Proves** "N passports, every one verifies in your browser". StoryPanel steps §5.3 |
| 4 | "Built on three sponsors" | **"Three load-bearing walls."** (Feature Tab Switcher 27081) | **The Station** ("Where the fuel is": gate rows ok / ok / refused blurred frame) · **The Fusion** ("What it means": interval band collapsing, camera correction −2.1 pts) · **The Passport** ("Why anyone should believe it": three events chaining). CTA each: "See how the station works" etc. |
| 5 | JudgePath | "Eight stops, one lot." | §4 stops as cards; "About three minutes. Every step opens a real page." |
| 6 | WhyNow | "**Half of India's steam burns biomass. Nobody can see the fuel.**" | Two quote cards, **verbatim at build time**: (a) CSE co-firing report: the line stating there is no established mechanism or testing facility to verify composition of biomass supplied; (b) BEE Detailed Procedure: the clause on taking "as fired basis" samples from an auto-sampler at solid-fuel feeding points. Under: "The rules ask for traceable fuel data. The belt has none. FuelLens gives each lot a record." |
| 7 | OneRule | "**Measure. Don't claim.**" | 3 columns: **1 · the station** ✓ weighs every tray ✓ signs every reading ✓ refuses blurred or empty frames → **centre "the passport"** ■ every event chained ■ estimates are ranges ■ simulated data marked → **3 · the human** ✓ takes oven samples ✓ accepts or rejects advice ✗ cannot edit history. Chips: Tamper demo · Abstain demo · Honesty test |
| 8 | ForAgents | "**Plug your boiler in.**" | Tabs: `curl` signed ingest · `OPC-UA` read-only subscription snippet · `CSV import`. Steps: 1 Map signals · 2 Run in shadow mode · 3 Every lot gets a passport. Note: "Read-only toward the plant. EDGE Live adapter: mock" |
| 9 | FAQ | "Straight answers." | Is fuel-from-flame new? (no; ours is the fusion) · Why not an NIR analyser? · How do you know the boiler label is right? · Camera accuracy on husk? (not proven; here is the plan) · What is simulated? · What does CCTS need? · Is this safe? (advisory only) · What is built vs future? (→ `/roadmap`) |
| 10 | FinalCta | "**What is on your belt?**" | "Drop a photo or open a passport." Input `LOT-DEMO-0042` + "Open the passport". Chips: `LOT-DEMO-0042` · `LOT-SIM-0107 (simulated)` · `a tampered lot`; button "Try a photo" → `/try` |
| 11 | Footer | §3 | |

### 5.2 `/live` Fuel Radar (from `/live`)
Header: "Live · rig + 3 simulated stations". H1 "A lot on the belt, and the boiler's answer." Lead: "The slate line is what the camera thinks. The teal line is the boiler's confirmation. They meet in the middle." Buttons: Open the lot · Open the boiler.
- **Stat strip (4, number ticker 21515 + sparkline 35038):** lots today · median interval width (pts) · abstain rate · open advisories.
- **Left panel:** camera frame with segmentation overlay, comparison slider (31523) overlay ↔ raw; gate chips (sharp, lit, occupied, clean).
- **Centre:** `ConfirmTimeline` mini (estimate band collapsing on confirmation).
- **Right:** boiler gauges (O₂, steam, furnace T) with `Simulated`/`Rig` tag.
- **Live stream (Data Stream 18429 re-tokened):** signed readings, each row `station → value, hash, seq, tag`.
- **Table (Spark Table 44279 / Records 23604):** last 12 lots: code, supplier, type, moisture ± interval, stage, sparkline, tag.

### 5.3 StoryPanel steps (landing + `/how`)
1 **Look**: tray → "the station" (gate, weight) → estimate card with interval. 2 **Listen**: boiler lines → "the response model" → late estimate at t₀+τ. 3 **Fuse**: two bands → one narrower band; camera correction −2.1 pts. 4 **Prove**: lot tag QR → phone → seal "chain intact · 11 events".

### 5.4 `/lot/[code]` (from `/b/[code]`)
H1 "Lot LOT-DEMO-0042: what is in it, and how sure we are." Lead "One lot, three views: the camera, the boiler, and both together."
- **View switch (Segmented Tabs 26923 rebuilt):** Vision · Boiler · Fused.
- **ConfirmTimeline (main, 8 cols):** early band (slate dashed) at t₀; boiler-only band (ink) at t₀+τ; fused band (teal solid); oven sample marker (lab chip) if present; camera-correction notches. Text summary + data table toggle.
- **Estimate card (rail):** `IntervalGauge` (50438), energy per kg, type probabilities, "Estimate" tag, model version, "Needs oven sample" when abstaining.
- **Evidence:** image strip with bounding-box citations (15585 reduced), gate results, weights.
- **Advice (Notification Stack 48094):** cards with reason and accept/reject (role-gated).
- **Stage rail + oven form (manager/operator):** Received → Estimated → Fed → Confirmed → Closed; "Log oven sample" form (mass wet, mass dry, oven °C, hours).
- **Passport link + event list (Audit Log 25163).**

### 5.5 `/boiler` what-if (new, uses the TS fuel model)
H1 "What does this moisture do to the boiler?" Lead "Drag the slider. Numbers come from the same heat-loss method the BEE audits use."
- **Range slider (49945):** moisture 10–50 %; fuel selector (rice-husk-like, wood-chip-like, pellets).
- **Outputs:** LHV as received, efficiency, steam per kg fuel, slag risk (prior), ₹/hour at user price; side-by-side against the 20 % reference.
- **Sankey (29403 rewritten):** fuel energy → steam, dry flue gas, moisture loss, hydrogen loss, radiation, unburnt.
- **Trainer mode (theme 7):** "Wet lot arrives: what would you do?" with scoring against the advisor.
- Tag `Model` + link to `ml/reference` table; parity test status chip.

### 5.6 `/advisor` (new; ex ceremony stepper layout)
H1 "Advice, with its reasons. Never an order." Lead "FuelLens suggests; the plant decides; a safety shield sits outside every model."
- **Panels:** current advice stack · shield status (limits, last refusal) · shadow-mode results (would-have-saved with interval, SIMULATED) · blend advisor (two lots → mix ratio).
- **Shield demo:** button "Ask for an unsafe setpoint" → refused with the rule that blocked it.
- Run-check style steps (48093/49008 reuse) for shield checks.

### 5.7 `/supplier/[id]` and `/ccts`
- `/supplier/SUP-03`: calendar heat-map (49751) of delivered moisture; claims vs measured; lots in dispute; **penalty calculator** (clause typed by the user); download evidence (CSV/PDF). Tag `Demo`.
- `/ccts`: period picker; fuel streams table (lot mass, NCV estimate ± interval or lab override, carbon prior, biogenic vs fossil split, TSR); donut (49263); "Evidence, not certification"; formulas visible; sampling-plan reference; download.

### 5.8 `/passport/[code]` + `/verify` (from CompostIQ `/p` and Bunker `/verify`)
Ash-paper label with lot code, fingerprint line (estimate bands over time), supplier, weights, event stages, oven result, head hash, QR (35184). **Verify:** events tick down, seal stamps; tampered lot shows the broken event and no seal. Vertical stepper (29815) lists the verify checks. `/verify`: paste code or JSON; note "same check in a terminal: `node tools/verify.mjs <code>`".

### 5.9 `/try` (new)
Drop a photo (Upload Queue 47826) → quality gate result → type and moisture ± interval, gauge, saliency overlay, "Estimate" tag, model version; runs in the browser (ONNX Runtime Web) with no upload; honest caption on training data and the cross-source gap.

### 5.10 `/business` (new; the business slide made visible)
Sections: value stack with worked numbers (BUSINESS §2) · **ROI calculator (27098 rewritten)** inputs TPH, utilisation, fuel price, moisture variance, claimed saving 0.5–3% → outputs ₹/yr, payback vs station price; **pricing tiers (28887)** all tagged `Hypothesis`; **competitor table (26827)** from BUSINESS §5 with our losses stated; GTM path; discovery plan status (interviews done/planned).

### 5.11 `/proofs`, `/roadmap`, `/model`, `/how/*`, `/status`, `/docs`
- `/proofs` (from `/proofs`, 1:1): H1 "Every claim opens something real." Big ratio "N / M claims with a proof that opens"; rows H1–H7, safety, honesty, passport, business; status Proven · In evaluation · Future.
- `/roadmap`: Built / Simulated / Rig / Future columns (milestone timeline 29502), each linking to VISION.
- `/model`: model cards, ablation table, parity plot (47455), forest plot (51551), calibration heat-map (49218), coverage ring (43625), live vs precomputed disclosure, `ml/report.md` link and commit hash.
- `/how/station`, `/how/fusion`, `/how/passport`: dark flow diagram (animated beam 34961), "see it live" panels, criteria checklist chips.
- `/status`: stations, services (Neon, ingest, simulator tick age), tag legend.

## 6. Port procedure (P0)
1. Copy from `~/quasar-compostiq/apps/web/src`: `app/{layout.tsx,globals.css,fonts,not-found.tsx,error.tsx}`, `app/(site)/layout.tsx`, `components/{ui,kit,site,landing,guide,passport}`, `lib/{ui,utils.ts,session.ts}`, `lib/server/{auth,crypto,db,guard,ingest,chain-db,ratelimit}.ts`, `app/api/{device,auth}`; copy `packages/engine` pieces `chain.ts`, canonicalisation and tests; copy `tools/{provision-unit,sign-sample,tamper,shoot}.mjs`. **Copy files; do not add a git link.**
2. Delete compost-only code (phases, correction loop, drill, market, society map). Fix imports until `pnpm build` passes with placeholder copy.
3. Apply §2 tokens; rename components; keep `DataTag`.
4. Replace all copy with §5; grep `rg -i "compost|bin|society|spray|stir|thermophilic|ember"` must return nothing in `src/`.
5. Screenshot `/`, `/live`, `/lot/...` next to the CompostIQ/Bunker reference shots at 1440 and 390.
Licence: both repos are the owner's (MIT); fonts SIL OFL; 21st components per COMPONENTS-21ST (attribution block in README).
