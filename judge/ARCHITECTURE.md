# BANKER — architecture in one page

**Idea:** a live hidden-case game show where the Banker is the live market, the cases are sealed in a TEE, and a free audience predicts every move.

- **Program** (`programs/banker/src/lib.rs`, devnet `HqjmJ59gbyQr79uq2KVR5jZMYY37kd3FJzwgz2TK57EX`): Anchor 1.2.2 + ephemeral-rollups-sdk 0.20.2 + pyth-solana-receiver-sdk 2.0.0.
- **Accounts:** base `House`, `BonusVault`; TEE `Episode`, `CaseBook` (private no-member PER), `PredictionBox` (private no-member PER); base `EpisodeReceipt`.
- **Flow:** `open_episode` → delegate Episode/CaseBook/PredictionBox to TEE → `activate_episode` (HouseVault coverage) → `init_permissions` (private no-member) → `start_show` (VRF) → `make_offer` (Pyth Lazer SOL/USD + hidden book + curve) → audience `predict` (sealed) / contestant `contestant_choice` (TAKE/OPEN) or `client_tick` timeout → `finalize` (ER payout once + flip books public) → `finalize` schedules `commit_and_undelegate` + post-undelegate `record_episode` Magic Action → base tx undelegates Episode/CaseBook/PredictionBox, writes receipt source 1 + 0.05 SOL bonus. `admin_finalize_episode` (source 4) remains fallback. Emergency: `abort_show` + `admin_cancel_episode`.
- **Offer:** `value_i = min(floor(qty_lamports × price_raw / 1e11), cap_micro)`; `offer = floor(remaining_ev × factor_bps / 10000)` capped at locked liability. Factor array `[6000,7200,8200,9000,9600]` indexed by `remaining-2` → 6:9600, 5:9000, 4:8200, 3:7200, 2:6000 bps.
- **Web** (`apps/web`, Next 16.5 / React 19.3 / Instrument Serif + Instrument Sans + IBM Plex Mono): `/`, `/play`, `/episode/[id]`, `/episode/[id]/watch`, `/proofs`, `/judges`, `/rules`; APIs health/current/session/faucet/episodes/advance/choice/predict/finalize/router/payments.
- **Live stack integrations:** Ephemeral Rollup, Private ER/TEE, Ephemeral Permissions, VRF, Pricing Oracle, eSPL/test USDC, **Magic Actions** (`commit_and_undelegate` + post-undelegate receipt action), Magic Router live discovery, Payments API live balance/delegation check, plus timeout fallback + emergency recovery.
- **Privacy proof:** outsider keypair + own TEE token reads CaseBook/PredictionBox `null/null` while live; both readable after finalize; public Episode aggregate stays readable.
- **Deployment:** Vercel project `banker-web` (`apps/web`, Node 22, `rpc-websockets@9.3.0` override), secrets server-side; devnet program slot `535770992`, hash `b77cef8b782f9408…`.

Full detail: `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md`.
