---
doc: submission-kit
status: filled
last_updated: 2026-12-21 21:20 UTC
pending: none for build — owner final submit/login only
---

> **FINAL NOTE (2026-12-22):** This file is the pre-build submission-plan kit. The copy-paste fields, actual URLs, final description, categories, team placeholders and checklist for submission are in **[SUBMISSION-FINAL.md](SUBMISSION-FINAL.md)**. The live product is `https://banker-web-beryl.vercel.app`; repo `https://github.com/Abhishek222983101/banker`; demo `docs/demo/banker-demo.mp4`. The earlier copy drafts below mention Magic Actions/Hydra/Session/Payments/Router/Ephemeral Accounts — those were **cut** (see root `LIMITS.md`); use SUBMISSION-FINAL.md, not those claims.



# SUBMISSION KIT — BANKER

> Everything needed to submit and pitch once the product is real. **Do not invent** URLs, addresses, team handles, stats, signatures, or testimonials; fill at P4 from actual deployed artifacts. Hard deadline **2026-12-22 10:00 UTC**; target submit **08:00–08:30 UTC**. Event details: `docs/01-BUSINESS/DEEP-CONTEXT.md`, research `01-EVENT.md`, `07-BUILD-PLAN-AND-SUBMISSION.md`.

## 1. Submission fields (Build portal event id 18, stage blitz)

| Field | Value to paste at P4 | Source/check |
|---|---|---|
| Event | Solana Blitz v11 — Play the Market (Entertainment Finance), MagicBlock | Luma/Build event 18 |
| Project name | `BANKER` (final Q-004; alternatives CASE NINE / THE OFFER / BANKER'S CALL / OPEN CASE) | Q-004 |
| Description (short) | See §2 short description | ≤ portal limit; verify at submit |
| Website | final Vercel/live URL | opens incognito at 390/1440; final production deploy |
| GitHub repo | public repo URL (read access, README complete) | opens incognito/logged-out; no secrets |
| Pitch/demo URL | 60–90s video URL (YouTube unlisted/public or direct MP4) + optional deck | plays incognito; captions; no secrets on screen |
| Explorer integration proof | Program ID link + key tx signature(s) / `/proofs` URL | Solana Explorer devnet links; program is an on-chain address not ordinary transfer |
| On-chain addresses (optional) | Program ID `[fill]`; any real relayer/fee vault `[fill only if real]`; app wallet / House PDA / BonusVault / test-USDC mint `[fill and label]` | From `CANON.md`; never fake |
| Categories (up to 3) | **Games**, **Consumer / DeFi/Payments** (whichever available in form), **Privacy** | Check exact portal labels; no more than 3; no partner tracks (none) |
| Team | owner name/handles + Telegram handles + optional teammate | Q-002/Q-004; no invented members |
| X handle | owner/project handle | Q-002 |
| Additional info | See §2 long additional-info block; include devnet/no-paid-chance/TEE trust/cuts/provenance | Must match LIMITS |
| Login | build portal wallet + Telegram logged in ahead of time | Tested in P0, not at 08:20 UTC |

**Submission steps:** (1) P4.2 fill form draft before video? Use video placeholder? No — wait for video URL but can prefill all fields. (2) P4.1 upload video, get URL, verify. (3) P4.2 paste all, screenshot form for review. (4) P4.3 submit; capture confirmation screenshot + URL/text; (5) verify live site/video/repo in incognito; (6) update `CURRENT-STATE`/`HANDOFF`/`CHANGELOG`. If portal fails, capture error, retry, notify owner; hard deadline 10:00 UTC backup.

## 2. Copy drafts

### 2.1 One-liner / short description
> **BANKER is a live onchain game show: six prize cases sealed inside a MagicBlock TEE, a Banker whose offers are priced from live Oracle markets, a contestant choosing TAKE or OPEN, and an audience predicting every move for free from their phones.** Built on devnet with ER, PER, VRF, Pricing Oracle, eSPL, Session Keys, Hydra, Magic Actions, Ephemeral Accounts, Payments API and Router. Free entry; sponsor-funded test-USDC prizes have no cash value.

**Tagline (≤100 char):** Six cases. The Banker is the market. Nobody can peek.

**One-line "X for Y":** "Deal-or-No-Deal-style hidden-case game show for real onchain prizes — sealed in a TEE, priced by live markets, played by the audience."

*(Avoid TV trademarks in public copy; use generic "hidden-case game show".)*

### 2.2 Additional info block (paste; update cuts/values at P4)
```
BANKER — Solana Blitz v11 (Play the Market)
Live: <URL> | Code: <repo> | Video: <URL> | Proofs: <URL/proofs>
Program (devnet): <PROGRAM_ID>
Try in 60s: no wallet extension; burner + faucet; bots fill seats; audience link at /episode/<id>/watch.

What it is: a live game show where six prize cases are sealed in MagicBlock Private ER (no-member PER accounts), VRF assigns the case mapping, the Banker's offer is a deterministic formula over hidden case values read from live Pyth Lazer Oracle feeds on the ER, contestant moves use ER + SessionTokenV2, deadlines use Hydra with a permissionless fallback, a win pays test USDC once on the ER, finalize flips cases/predictions public and commits with a Magic Action that writes the base receipt and devnet SOL bonus (permissionless fallback if stripped). Audience predictions are sealed before each decision; AudienceRoom reactions use Ephemeral Accounts.

Honesty/limits: Devnet only. Test USDC and devnet SOL have no cash value. Free entry, sponsor-funded prizes, no paid chance. PER is Intel TDX TEE privacy, not ZK; the TEE operator can observe execution. Cuts/unverified items are listed on /LIMITS. All claims on /proofs open a tx, test, or script; see <PROOFS_URL>.
```
Fill all `<...>`; no unverified numbers. If a primitive is cut, remove from "What it is" and mention in limits list (e.g., "Payments API gasless path cut; faucet/eSPL used").

### 2.3 README first screen (repo root; judge reads this first)
```markdown
# BANKER
### Six cases. The Banker is the market.

Live: **<URL>** · Demo video: **<URL>** · Proofs: **<URL/proofs>** · Program (devnet): `<PROGRAM_ID>` · Repo: `<URL>`

BANKER is a live onchain game show: six prize cases are sealed inside a MagicBlock TEE (PER), a Banker's offer is computed from live Oracle prices, and the audience predicts every decision for free. Contestant picks a lucky case, takes offers or opens cases; a win pays devnet test USDC once on the ER and writes a base receipt + SOL bonus.

**Try it in 60 seconds (no wallet extension):** open <URL/play> → burner + faucet auto-create → pick a case → open the show. Or join as audience at <URL/episode/current/watch>.

<picture/screenshot or GIF: live stage>

## What runs in one episode
| Primitive | Job in BANKER | Proof |
|---|---|---|
| Ephemeral Rollup | live show state, offers, reveals, predictions | [/proofs#er](...) |
| Private ER + PER | CaseBook + PredictionBox private no-member; public flip at finalize | [/proofs#per](...) |
| VRF | assigns six case contents fairly | [/proofs#vrf](...) |
| Pricing Oracle | live USD values → deterministic Banker offer | [/proofs#oracle](...) |
| eSPL / test USDC | sponsor vault + payout once | [/proofs#espl](...) |
| Payments API | gasless deposit/withdraw (or CUT, see LIMITS) | [/proofs#payments](...) |
| Session Keys | popup-free decisions/predictions (SessionTokenV2) | [/proofs#session](...) |
| Hydra | one-shot offer deadline clock + client fallback | [/proofs#hydra](...) |
| Magic Actions | post-commit base receipt + SOL bonus + fallback | [/proofs#magic-action](...) |
| Ephemeral Accounts | ER-only audience reactions room | [/proofs#ephemeral](...) |
| Magic Router | delegation discovery / routing | [/proofs#router](...) |

**Rules:** ... link `/rules`; formula; caps; free entry; test value; TEE trust statement.
**Build/test:** `pnpm install` · `pnpm dev` · `pnpm typecheck` · `pnpm test` · `pnpm e2e` · `pnpm proofs:sync` (commands must match real scripts at P4; don't ship unverified commands).
**Limits:** [LIMITS.md](...)
**UI credits & licences:** see docs/... and 21st source links (check before publish).
```
Replace placeholders with real artifacts; no dead links; include screenshots (`docs/assets/shots/`) and `/proofs` links.

### 2.4 Pitches by judge criterion

| Criterion | 30-second answer |
|---|---|
| **Creativity** | A broadcast game-show format absent from the sampled V11 field: hidden cases + live-market Banker + audience play-along, not another price-direction/pack-rip duel. |
| **Technical depth** | Every MagicBlock product has a load-bearing job in one 2–3 minute episode, with negative tests, outsider privacy proof, conservation, and independent verification. |
| **Showcase** | One live stage: sealed cases, TEE privacy proof, Oracle-priced offer that moves with the market, instant ER moves, audience predictions flipping, eSPL payout, base receipt. |
| **Product/use case** | A repeatable live show network: sponsors fund branded cases, income from sponsorship/clips, free audience league, weekly episodes; not a one-off demo. |
| **Actually works** | Fresh incognito no-wallet episode, bots labelled, abort/refund/timeouts, fallbacks, every claim opens a tx/test/script. |

## 3. Demo video script (60–90s; record at P4.1 from real app)

| Time | Visual | Audio / captions |
|---:|---|---|
| 0–8s | Black/baize stage; title `BANKER`; H1 line "Six cases. The Banker is the market." | "Six cases. One Banker. Nobody can see inside — not even the host." |
| 8–25s | `/play` burner already funded (cut loading); pick case 3; open show; VRF "Dealt"; click `Try to peek` → null; show proof chip. | "No wallet extension. One free seat. VRF deals the cases; the TEE seals them. Try to peek: nothing." |
| 25–65s | `/episode/[id]` live: ticker moves, offer board rolls; audience phone locks TAKE/OPEN prediction (split-screen or quick cut); contestant opens case → real reveal + asset value; offer changes; audience chips flip; contestant TAKES (or opens to last case); test-USDC payout appears. | "The Banker is the market: its offer comes from live Oracle prices on the ER. The audience predicts every move — sealed until the decision. Open a case. The offer moves. Take it — or outlast the last case. Paid once, instantly." |
| 65–80s | `/proofs` and explorer: program ID, ER tx, VRF callback, PER flip, eSPL payout, Magic Action/fallback receipt + SOL bonus; withdraw. | "Every step is a transaction: VRF, Oracle, PER flip, payout, receipt. If the Magic Action is stripped, a permissionless base fallback finishes the receipt. Everything opens on the proof page." |
| 80–90s | End card: wordmark, URL, repo, `/proofs`, "Devnet pilot · free entry · sponsor-funded test-USDC prizes · no cash value". | "BANKER. Built on MagicBlock. Play the pilot — or try to peek." |

**Recording rules:** record a real run (not a fake slideshow); cut only dead waiting with direct cuts/time-compression cards (no unresolved "TODO" labels); do not fake a live dot; bots labelled; no private keys/env on screen; check recordings don't show terminal secrets; no copyrighted/trademarked music; captions burned-in or SRT; ≤2 min upload. File name `banker-demo.mp4`; 1920×1080 or 1280×720, H.264/AAC, 30fps; loudness normal; final check plays muted (captions carry story). Optional B-roll of phone audience view; keep story coherent. Backup: record raw browser capture first, edit with ffmpeg/Remotion/OBS (owner video playbooks in `Documents/templates/`).

## 4. Pitch narrative (if asked / in README)

- **Problem:** A hidden-case game show needs a producer who hides contents and a Banker who prices them; onchain there is no trusted backstage, and a normal backend breaks the point of onchain prizes. Live audiences also need cheap instant private-in-the-moment moves, and newcomers need zero-SOL onboarding.
- **Solution:** BANKER: TEE-sealed cases/predictions, VRF deal, live Oracle-priced deterministic Banker, ER real-time loop with sessions, Hydra clock, eSPL payout, base Magic Action receipt/bonus, ephemeral audience room, gasless USDC path, Router.
- **Why now:** all MagicBlock ERs run validator 2.x with the full product suite; tokenized assets and live market data make "the Banker is the market" literal; MagicBlock's Entertainment Finance thesis needs a flagship consumer format.
- **Business:** sponsor-funded branded episodes/cases, season audience league, clips distribution, creator-hosted shows later; free entry, no house edge, no paid chance; devnet pilot now; real-value future needs legal review.
- **Competition:** sampled V11 has saturated price-direction/pack/draft/hidden-hand mechanics; no game-show format found. Strong rivals are complete smaller games (Bagdraft, Exit Liquidity, WickWar, Lemon Lot). We win on format clarity/showmanship/all-primitive coherence if execution holds.
- **Risks & mitigations:** time/scope → P0 gate + cut order; TEE trust → stated; offer curve → simulation/caps; actions stripped → fallback; Hydra missing → client tick; no-wallet → burner+faucet (and gasless if eligible).
- **Next 30 days post-hackathon:** sponsor pilot episodes, real testnet/mainnet legal review, multi-asset catalog/NFT prizes, scale audience seats, creator-hosted show engine, season leaderboard/SOAR, metrics (returning predictors, completion rate, sponsor renewals). Label these as future road-map, not built.

## 5. Proof & claims checklist (must be true at submit)

- [ ] Live URL opens in incognito desktop + mobile, production deploy current, no auth/cookie wall.
- [ ] No-wallet flow works from fresh incognito at `/play` and `/watch` (or honest read-only fallback if faucet unavailable; core judge path still playable via funded demo episode/replay).
- [ ] Demo video plays incognito; shows real flow; captions; <90–120s; no keys/secrets; claims match limits.
- [ ] Public repo opens logged out; README first screen has live URL, video, program ID, proof link; commands work from clean clone (or note prerequisites).
- [ ] Program ID on Solana Explorer devnet is an on-chain program, not an ordinary transfer; program hash/deploy slot recorded.
- [ ] `/proofs` summary shows `N verified / M total / K cut`; every verified row opens real artifact; no dead links; fake/demo content labelled.
- [ ] `LIMITS.md` lists devnet, test value, TEE trust, single active episode, seat cap, any cuts (Payments/Hydra/Action/Session/Ephemeral etc.) and known issues; README/submission info match.
- [ ] Offer formula/curve/caps on `/rules` match deployed `ShowConfig`; payout/solvency/conservation verified in fresh E2E; privacy outsider test verified.
- [ ] Categories ≤3 selected; team/Telegram/X handles real; login works; confirmation saved.
- [ ] Attribution/21st source links in README; licences checked for used components; no AI attribution trailer/credit unless owner requires (owner rule: no AI attribution in UI/README credits).
- [ ] No secrets in repo/git history/client bundle/screenshots/video/logs; `.env.example` names only; deployed env server-side only.
- [ ] Final `CURRENT-STATE` truthful: what's real vs simulated/cut/unverified.

## 6. Final deadline runbook (08:00–08:30 UTC target; hard 10:00 UTC)

| Time (UTC) | Do | Owner |
|---|---|---|
| 07:00–07:15 | P3 freeze; final proof-sync, link check, build green; state updated | Agent |
| 07:15–07:50 | Record/cut video; upload; verify incognito | Agent/owner voice |
| 07:50–08:05 | Fill Build form draft (all fields), README final, check live prod deploy | Agent/owner |
| 08:05–08:15 | Submit; capture confirmation screenshot + text | Owner/agent |
| 08:15–08:30 | Incognito verify live/video/repo/proof; post confirmation to owner; final docs | Agent |
| 08:30–10:00 | Buffer: only fix broken links/live site/login if needed; no new features | Agent/owner |

If behind: submit what is real by 08:30–09:00; never fake proof; never miss 10:00. If Build portal unreachable, screenshot error/timestamp, retry, contact support/owner.

## 7. Post-submission handoff

- Freeze code except critical live fixes; log each in `CHANGELOG`/`CURRENT-STATE`; keep production deploy stable for judging.
- Update `06-HANDOFF/HANDOFF.md` with URLs, program ID, repo, proof, limits, known issues, Q-answers, next steps.
- Archive demo video file + submission confirmation screenshot in `docs/evidence/` (no secrets).
- If selected/asked: pitch from §4, lead with live proof + 90s video + strongest number measured honestly (e.g., fresh E2E passed, latency/VRF timings).
