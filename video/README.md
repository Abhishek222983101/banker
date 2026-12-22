# BANKER — demo film (97.9s, voiced, captioned, scored)

**Final film:** `../docs/demo/banker-demo.mp4` · served at `https://banker-web-beryl.vercel.app/demo/banker-demo.mp4`  
**Format:** 1920×1080, 30fps, H.264/AAC, loudness-normalized −14 LUFS / −1 dBTP, burned captions.  
**Narration:** neural TTS, one continuous take per scene, natural pace; no awkward empty pauses.  
**Audio:** original synthesized score + sound effects, ducked under voice.  
**Visuals:** real production screenshots + motion typography in the BANKER design system (Instrument Serif / Instrument Sans / IBM Plex Mono; baize, cream, brass, emerald). No hand-wavy fake dashboards, no secret keys, no unnecessary zooms.

## Storyboard / edit decision list

| Time | Scene | Narration (voiceover) | On-screen visuals |
|---:|---|---|---|
| 0:00–0:15 | **A · The problem** | "Every onchain game still asks you to trust the house. A hidden backend picks the prize, a host types the offer, and the result lives in someone's database." / "BANKER removes the house — and turns every rule into a game show." | Three red-accent problem cards land in sync with the narration; hard cut to a full baize title card: **BANKER** in huge serif + "Six cases. The Banker is the market." + on-air chip |
| 0:15–0:24 | **B · The deal** | "Six prize cases are shuffled by MagicBlock VRF and sealed inside a private TEE. Not even we can read them." | Browser frame of the live landing stage; callouts: VRF deal nonce 1, no-member PER sealed |
| 0:24–0:31 | **B · The Banker** | "Then the Banker arrives. And the Banker is not a person with a gut feeling. The Banker is the live market." | Full baize card: line reveals, right panel shows offer `$28.72` test USDC, Pyth Lazer SOL/USD feed, curve 96%→60%, EV $31.91, "No host override" |
| 0:31–0:42 | **C · Privacy** | "Inside MagicBlock's private ephemeral rollup, the case book and every audience prediction are protected by no-member permissions. A fresh outsider reads null." | Private ER card with CaseBook + PredictionBox, terminal strip `CaseBook null · PredictionBox null`; then "after finalize: both readable" chip |
| 0:42–0:51 | **C · Pricing** | "A pinned Pyth Lazer SOL/USD feed prices the hidden cases. A public formula turns that into the offer. No producer can type it." | Formula board with value_i, remaining_ev, offer, factor curve, feed chips; live Oracle chip |
| 0:51–1:00 | **C · Decide** | "Hold to take the offer, or open a sealed case and force a reprice. The audience locks a free TAKE or OPEN prediction before every move." | Real contestant stage (round 2 offer `$34.81`) + overlapping phone frame with live audience view; callouts HOLD TO TAKE · OPEN → REPRICE |
| 1:00–1:11 | **D · Settle** | "When the deal closes, test USDC pays once on the rollup. Every case flips public, and a Magic Action writes the base receipt plus the champion bonus." | Real settled result page with PAID stamp animating in; chips eSPL · Magic Action source 1 · 0.05 SOL bonus · all 6 public |
| 1:11–1:24 | **D · Proof** | "Magic Actions settle the receipt. Magic Router finds the rollup routes. Payments API confirms the vault. One verifier re-checks the hash, receipts, privacy probe and every test — no admin key required." | Two live cards (Magic Router 3 ER routes; Payments API HouseVault delegated / TEE validator / health ok) + dark `74 / 74 CHECKS PASSED` verifier bar + evidence chips (Magic Action ep 021) |
| 1:24–1:31 | **E · Close** | "Six cases. The Banker is the market. BANKER — live on devnet." | Baize end card: BANKER, tagline, URL, PROOFS / JUDGES / DEMO / DEVNET PILOT, test-value line |
| 1:31–1:37 | **Hold** | (music resolves) | End card holds for readability |

## Script

The exact voiceover lines with captions are in [`script.json`](script.json) (`A1..E1`). Word timestamps from the TTS are used to time on-screen callouts and SFX.

## Rebuild from source (requires own TTS key at `~/.config/bankervideo/cartesia.key`; never commit keys)

```bash
cd video
pnpm install
python3 tools/voice.py          # generates public/vo/scene_*.wav + word timestamps
python3 tools/timeline.py       # cuts takes, tightens silences, writes src/timeline.json + vo.wav
python3 tools/music.py          # synthesizes public/music/bed.wav
node tools/render.mjs           # renders /tmp/bk-render/raw.mp4
bash tools/finish.sh /tmp/bk-render/raw.mp4   # −14 LUFS / faststart → out/banker-demo.mp4
cp out/banker-demo.mp4 ../docs/demo/banker-demo.mp4
cp out/banker-demo.mp4 ../apps/web/public/demo/banker-demo.mp4
```

QA gate from `finish.sh`: duration `97.9s`, loudness `I: -14.0 LUFS`, `LRA 5.6`, peak `-0.8 dBFS`, 0 black frames, 0 silences >0.6s.
