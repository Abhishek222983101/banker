---
doc: threat-model
status: filled
last_updated: 2026-12-21 22:20 UTC
truth: design-stage threat model; no security audit performed; every mitigation is a P0/P1/P3 test obligation
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# THREAT MODEL — BANKER

> Systems security, game fairness, funds, privacy and honest-proof model. Pair with `DATA-MODEL.md` (invariants), `SYSTEM-ARCHITECTURE.md` (authority), `PRD.md` (rules), and `LIMITS.md` (public statement). **No audit has been run.** A mitigation listed here is a requirement/test, not a claim that it is already verified. Devnet only; test USDC has no cash value.

## 0. Assets and what must not break

| Asset | Why it matters | Primary safety property |
|---|---|---|
| Hidden case contents & audience predictions | The show is meaningless if contestant/host/audience can peek or copy | Confidential until program reveal/flip; no client read even with TEE auth |
| Sponsor vault / locked liability | Sponsor must not be overpaid, drained, or have locked funds moved by admin | Only exact payout once, ≤ cap; solvency enforced on ER |
| Episode outcome integrity | Fairness of show and trust | One deal, one decision per round, no reroll/override; offer deterministic |
| Base receipt/bonus | Public proof + reward | Idempotent, authenticated, observable; no fake green |
| User/session/burner keys | Funds/seat identity | Never leak to server/logs; limited scope; testnet only |
| Audience room / host service | Availability | No single backend dependency; permissionless recovery |
| Reputation / legal | Hackathon eligibility and user trust | Honest limits, no gambling/IP misrepresentation |

**Adversaries:** contestant, host/operator, audience member, fresh outsider RPC user, malicious client, sponsor/admin insider (curious), faucet/server attacker, bot/spammer, front-runner, compromised dependency, opportunistic judge (peek attempt), post-hackathon mainnet user (out of scope). TEE operator is a trusted-but-honest-curious party for privacy; failure/inavailability handled separately.

## 1. Trust boundaries (explicit)

| Boundary | Trusted for | Not trusted for | Residual risk |
|---|---|---|---|
| **TEE (PER / Intel TDX operator MagicBlock)** | Executing program state confidentially, returning null to unauthorized clients, attestation | Code correctness, attestation workload allowlist/MRTD verification beyond tooling, availability | **Operator can observe execution.** Not ZK. State privacy is TEE-enforced; document in LIMITS; no "trustless privacy" claim. |
| **Anchor program** | All invariants, payouts, permissions, VRF/Oracle/Hydra/action auth | External program liveness | Bugs are fatal; fuzz + tests + independent verification; no audit time |
| **Delegation program / validator** | Correct delegation, commit/undelegation, routing | TEE confidentiality? (TEE separate) | Validator bug/outage can pause show; permissionless abort, devnet only |
| **Pyth Lazer ER feeds** | Price truth within freshness | Feed outage/manipulation | Pin feed key/owner, exponent from canonical list (not account), freshness, sanity bounds, fail closed; data-source trust remains |
| **MagicBlock VRF** | Fair randomness + scoped callback identity | Request delivery latency | Timeout/abort; no reroll after callback; scoped callback plus nonce |
| **House/sponsor key (server-side)** | Opening funded episodes with fixed catalog, not reading/altering live outcomes | Operator may be curious/malicious or key stolen | Program constraints block read/alter/pay-out claims; key is still a central availability/policy risk; devnet only; rotate/redeploy if leaked |
| **Vercel/server** | Hosting UI, faucet, setup orchestration | Outcomes, hidden data | Server can't read TEE hidden accounts; if compromised, can open episodes/spend free faucet/House SOL within caps; rate limits fallback |
| **Wallet/browser** | User signature, key storage | Other users; network attacker | Burner in localStorage is low-value testnet; no real funds; XSS/CSP mitigated; session scoped |
| **Oracle/VRF/Hydra/Action external programs** | Verify auth/macros as documented | Our assumptions | Re-verify deployed versions and exact SDK behavior in P0; stale docs exist (PER ID, etc.) |

## 2. Threat register

Each row: **ID · threat · vector → impact · mitigation (requirement) · test/proof · residual**.

### 2.1 Secrecy / privacy

| ID | Threat / vector → impact | Mitigation (`[REQ]`) | Test / proof (`[PROOF]`) | Residual |
|---|---|---|---|---|
| TH-01 | Contestant/host/audience reads `CaseBook` or `PredictionBox` before reveal → game broken; anyone takes jackpot | No-member PER (`is_private:true, members:[]`) for both; only program CPI reads hidden; no private data in public Episode/events/logs; permission flip to public only at terminal before commit; never commit private plaintext before flip | Outsider test with fresh key + own TEE auth token: read null/denied; host/contestant same; program instruction still reads; flip proof; privacy row on `/proofs` | TEE operator can read; PER implementation bug; devnet TEE trust |
| TH-02 | Hidden mapping leaks through `Offer` EV or events → audience/host infer contents over rounds | Offer reveals only aggregate `remaining_ev`, factor and round (by design); per-case values only after open; no per-case fields/events; case catalog is public set (not mapping) documented | Inspect Episode/events; probability/inference review; rules explain what is learnable (aggregate EV is public) | Aggregate EV gives partial inference (inherent to live market offer; acceptable/documented) |
| TH-03 | TEE auth token stolen/replayed → read/write as another user | Tokens per key, short-lived; kept in memory/session; no logs/URLs; TLS; privileged actions require signatures onchain, token is transport auth only; don't put token in env/share links | Token handling review; logs grep; cross-key read tests | Browser/XSS risk; no real funds |
| TH-04 | Sponsor/operator/API/DB leaks case values | Server never reads CaseBook; no DB mirror; base catalog args public only; no hidden state in logs/analytics; server read models public only | Code review; network/API response audit; no private fields in `/api/episodes` | Operator who wrote the catalog knows the set, not mapping; TEE operator |
| TH-05 | Predictions visible in tx choice args/events/logs before decision | Choice in instruction data is visible on chain? **Mini-solver:** instruction data/transaction to TEE is visible to RPC/TEE operator, not to public Solana L1; events omit choice; tx signer visible; raw TEE tx not indexed on base; choice stored only in private account; do not mirror tx args to public indexer/logs; API/public UI exposes count only | E2E verify no choice in base logs/explorer/events; client/network logging review; audience UI never receives split before decision | TEE RPC operator sees instruction args during execution (same trust as TH-01 operator); audience choice isn't public on L1 |
| TH-06 | Prediction correctness code + `seat_owners` lets others infer choices early | Only resolved round results copied after decision; future rounds remain 0; `seat_owners` public from prediction start (participation visible, not choice); raw PredictionBox public only at finalize | Program tests per-round copy; UI doesn't expose future; privacy review | Participation public (accepted/documented); resolved rounds reveal who was correct by definition |
| TH-07 | Front-running/local mempool leaks audience prediction | TEE tx not on public mempool; don't submit predictions to public base; browser talks TLS to TEE RPC; avoid public logs containing choice | Routing review; E2E no base tx for predict; network test | TEE operator/RPC trust; client device compromise |
| TH-08 | Host/admin can flip permissions/read/alter cases | Only program PDA signs permission updates inside program; no admin ix for permissions; no `contents` update after `dealt`; House key can only open new episodes/abort pre-start/fund; program checks no pending live episode; timelocks not needed but explicit authority doc | Account/instruction matrix tests (host attempts revert); nonce/mapping immutability tests; authority audit | Program upgrade authority (TH-28); code bug |

### 2.2 Randomness / game integrity

| ID | Threat → impact | Mitigation | Proof | Residual |
|---|---|---|---|---|
| TH-09 | Host/contestant chooses or rerolls deal | Scoped VRF request only in `Sealed/Dealing`; one pending nonce; callback only matching nonce/phase; `start_show` signer contestant/session; callback rejects replay/wrong/duplicate; callback does not fail for valid request (state fixed); no player-chosen full seed | VRF request/callback sigs; nonce fuzz/negative tests; reroll-after-callback revert; digest replay | VRF oracle liveness; randomness quality is MagicBlock's |
| TH-10 | VRF callback never lands → show stuck/prize locked | Pending timeout; permissionless `abort_show` after grace → release liability/commit; `abort_refund` receipt; UI countdown/void | Timeout test with VRF suppressed; abort/refund E2E; no stale active episode | Grace period UX; TEE outage could delay abort |
| TH-11 | Callback spoof via deprecated global identity or unchecked fields | `#[vrf_callback]` scoped macro; no `vrf_program_identity` field; callback args include nonce; program checks expected VRF program/identity via macro; queue allowlisted; `PROGRAM_IDENTITY` const; SDK 0.18.2+ | Build + devnet spoof test (wrong signer/callback fails); SDK version check | Framework bug |
| TH-12 | Contestant/host manipulates Oracle or uses wrong feed | Pin feed account key + owner `PriCems…`; canonical exponent list (SOL/USD -8; NOT account exponent); `PriceUpdateV2::try_deserialize_unchecked`; feed_id check; posted_slot>0; positive/sane min/max; freshness publish_time vs Clock; `conf` ignored (always 0); fail closed → Paused/abort; no user-supplied prices | Negative tests: stale/wrong owner/zero/posted_slot=0/negative/out-of-bounds/wrong feed; offer recompute from captured inputs | Oracle data source compromise; multi-asset feed IDs need P0 pinning |
| TH-13 | Banker offer overpays / drains sponsor / leaks or is trivially exploitable | Case caps; offer ≤ remaining EV curve; vault solvency check at activate/finalize; House liability locked; factor curve simulated 10k; no admin override; checked u128/u64; shown USD/cap; single payout | Offer math Rust/TS/Python parity vectors; conservation/liability fuzz 10k; over-cap negative test; simulation report | Curve might still be suboptimal; tune before freeze; cap honesty |
| TH-14 | Game is unfair/boring (always take/open) | Simulation across strategies; factor curve; live prices; caps; user testing; publish acceptance rate? Not fake data; tune constants before deploying; document policy | `offer_sim.py` 10k outcomes; strategy win-rate table; update Q-005 | Subjective fun cannot be fully proven in 13h |
| TH-15 | Hidden contents change after deal | CaseBook `dealt` flag; no ix mutates contents after; catalog only in `open_episode`; admin cannot call update; program check; tests | Immutability test; authority matrix; proof digests | Program upgrade (TH-28) |
| TH-16 | Wrong case opened / lucky opened / double open / round skipping | Masks checks; openable = remaining & !lucky; one decision/phase; lucky protected; round index from offer_count; legal phase guards; tests | Property/fuzz tests + negative UI/API cases | Implementation bug |
| TH-17 | Audience duplicates predictions or predicts after decision | One seat per pubkey in `seat_owners`; one choice per round; deadline + Phase Offer; program checks; seat cap 16; late race reverts | Duplicate/late/seat-full tests; E2E late race | Seat cap limits participation (labelled); bots/alt wallets possible (no money at stake, points only) |
| TH-18 | Prediction outcome mis-scored / points inflated | Program computes codes from stored choice + contestant decision; copies after decision; one code per seat/round; leaderboard derived from public records; no server points | Unit tests for all choice/decision combos; leaderboard recompute test; bots labelled | Sybil points farming (free league; post-MVP anti-sybil) |

### 2.3 Funds / authority

| ID | Threat → impact | Mitigation | Proof | Residual |
|---|---|---|---|---|
| TH-19 | Sponsor or HouseVault drained / liability overspent | HouseVault authority = House PDA; only program CPIs; locked_liability; activate/finalize balance checks; per-episode cap; exact payout once; reserve; admin cannot withdraw locked; solvency math checked | Conservation fuzz 10k; over-withdraw/over-pay negative tests; E2E balances; independent verifier | Token/eSPL program bug; sponsor underfunding causes pre-show failure (fail closed, no fake) |
| TH-20 | Double payout / double bonus / replay finalize or settle | `payout_paid` set only on successful token transfer; terminal phase; finalize idempotency guard; `EpisodeReceipt` one PDA; `bonus_paid` flag; `settle_receipt` checks committed paid flag; action/fallback both check; tests call each twice | Double finalize/settle/action tests; conservation to last unit | Transaction retry races handled by onchain flags; TEE reorg unlikely devnet |
| TH-21 | Magic Action spoof / direct call / unauthorized escrow | `#[action]` handler checks injected escrow signer pinned to `ephemeral_balance_pda_from_payer(escrow_auth, 255)`, escrow_auth bound to program PDA; **source_program check alone is not auth**; verify committed Finalized + digest + paid; negative tests direct wallet call | Build + devnet negative test (wallet direct call fails); action sig; escrow auth audit | Macro injection/version bug; action handler account-order mistake |
| TH-22 | Magic Action stripped/fails → no receipt/bonus | Accept non-atomicity honestly; observe commit landing separately; permissionless `settle_receipt` after committed Finalized; Receipt source=fallback label; idempotent bonus | Fault injection test (simulate action missing) + fallback E2E; proof distinguishes; never claim action ran if not observed | Fallback requires a live client; proof page shows pending state honestly |
| TH-23 | Hydra tick spoofed/early or crank abused | Only scheduled handler verifies `require_hydra_crank(instructions_sysvar, expected_crank, position)`; no crank PDA in scheduled accounts; `client_tick` requires deadline_ts+jitter; default open only; no privileged outcome; crank expiry/cancel | Early tick negative test; Hydra trigger evidence; fallback tick race tests; `require_hydra_crank` audit | Hydra liveness/latency; client tick can race benignly (idempotent guard) |
| TH-24 | Session key scope abuse (withdraw/admin/wrong program/expired) | SessionTokenV2 only for whitelisted contestant/audience actions; validate authority, target program, expiry, revocation; withdrawals/admin wallet-only; SPL not session-aware → no session for token transfer; negative tests | Wrong-program/authority/expired/revoked tests; audit of `session_auth_or` guards; wallet-only admin tests | Hot session key if browser compromised; limited to choices/predicts (no funds) |
| TH-25 | Faucet drained / server key abused | Server-only key, tiny float, per-wallet+IP+day and global budget, rate-limit KV; never client; cap per drip; no arbitrary amounts; rotate on leak; testnet only | Rate-limit tests; log response audit (no key); env grep; key rotation runbook | Spend cap is devnet SOL/test USDC; Sybil wallets can consume budget; fallback Phantom/admin top-up |
| TH-26 | Withdraw stuck/paid twice | `withdraw` kept separate from outcome payout; Payments API pending/queued/settled observed; fallback eSPL/base ATA; no “settled” until base balance observed; retry safe; user can withdraw later | Withdraw E2E (pending→settled) or honest cut; balance before/after; proof | Hosted Payments API outage; eSPL fallback complexity; no real value |
| TH-27 | Ephemeral AudienceRoom spam/rent loss/base leakage | ER-only macro; aggregate counters, no free text; u32 caps; no durable results; room created/closed by program; sponsor refund; base account absence test; no personal data | Create/react/close/refund sigs; base account lookup absence; spam cap test | Bot inflation of reactions (cosmetic; labelled/honest counts) |

### 2.4 Availability / operations / proof honesty

| ID | Threat → impact | Mitigation | Proof | Residual |
|---|---|---|---|---|
| TH-28 | Program upgrade/admin key compromise changes outcomes | Document upgrade authority + program address + deploy hash; only owner holds key file `.keys/`/env; no upgrade after proofs without new proof + changelog; no admin ability to alter live rules (config only new episodes); rotate if leaked; ideally freeze upgrade authority after submission if technically safe (record tradeoff) | Program ID/hash in README/proofs; deploy script/key custody review; `canon` audit; judge can check program data hash | Upgrade authority remains a trust vector; devnet pilot; mainnet needs multisig/timelock/audit |
| TH-29 | RPC/TEE outage or stale cache stalls show / shows wrong | All recovery permissionless; `client_tick`; `settle_receipt`; cached reads include age/stale; show pauses on Oracle/Oracle/TEE issues; no fake live; UI last-good + retry | Fault injection tests (kill API, stale oracle, no Hydra, no action); live E2E rerun | TEE/RPC availability is external single point; show can pause/abort, not continue incorrectly |
| TH-30 | Router wrong endpoint / validator mismatch | All episode accounts same validator; `getDelegationStatus`/router FQDN for reads; TEE direct auth endpoint; verify all delegated in P0; no mixed-validator writable tx | Router discovery evidence; delegation status checks; tx failures caught | Router API gaps/staleness; documented |
| TH-31 | Proof claims overstated / dead links / fake demo data presented as live | `proofs.json` generated from real artifacts; `/proofs` status green only after checks; demo/replay/bot labels; `LIMITS.md`; `tools/check-docs`; no manual green; incognito link check at P4 | Proof audit before submit; all links open; tests for label rendering; screenshot audit | Human editing mistake; someone could hand-edit proofs.json (audit git diff) |
| TH-32 | XSS / malicious 21st/third-party code / dependency supply chain | Read 21st code as untrusted; no remote scripts; CSP; pin deps; no secrets in client; sanitize any markdown? avoid rendering remote HTML; lockfile; review hooks/plugins; no paid APIs in loop | `pnpm audit` (best effort), env grep, bundle secret scan, CSP headers, code review of adapted components | npm supply chain; no time for deep audit |
| TH-33 | Phishing/impersonation/IP/trademark/gambling complaint | Original name/branding (BANKER working name; no TV marks), no paid entry, free qualification, sponsored test prizes, no cash value, devnet disclaimer, no "win real money", contact/owner handles, terms/limits on `/rules`; no claim of endorsement by MagicBlock/TV show | Copy audit grep banned terms; rules/LIMITS/README; eligibility/legal labels | Name may collide with existing brands; owner must clear Q-004; real-value future needs legal review |
| TH-34 | PII / privacy leak in logs/KV/analytics | No accounts/email; wallet pubkeys only; salted IP hash in KV TTL 24h; no raw IP in app logs; no third-party analytics; no session replay; CSP; Vercel access logs limited retention; burn key client-only | Log/config review; network requests audit; KV schema check; env grep | Vercel/infra logs still record IP per policy; document; devnet |
| TH-35 | Cross-episode stale/duplicate state | `episode_id` monotonic; House single active; all accounts keyed by episode ID; receipt one per ID; client reads episode by id; no undisclosed reuse of secret/nonce; tests open episode 2 after finalize | Sequential-episode E2E; stale client race test (late tx on old episode rejected) | Devnet TEE state propagation bugs; test in P1/P3 |
| TH-36 | Legal/regulatory: game of chance with prizes | Free entry, sponsor-funded prizes, skill qualification, devnet test USDC/no cash value, no purchase, no house edge, age/geo not applicable testnet; honest framing; legal review before real-money | `/rules`, LIMITS, README, site copy; owner signoff (Q-001/Q-006) | Legal status of paid-chance variants not covered; not legal advice |

## 3. Priority tests (P0 spike must include hard gates; P3 must evidence)

| Area | Required negative/positive tests |
|---|---|
| PER | outsider/host/contestant read null before flip; program read works; public after flip; no private commit before flip; wrong permission signer fails |
| VRF | request→callback happy; wrong nonce, duplicate, wrong phase, replay rejected; timeout abort/refund |
| Oracle | healthy offer recompute; stale/wrong key/owner/zero/negative/out-of-bounds/wrong exponent fail closed; pause/abort |
| Offer/solvency | Rust/TS/Python mirror vectors; 10k fuzz: masks, caps, offer ≤ EV & vault, conservation to last unit, no underflow; over-cap revert |
| Authority | contestant only for TAKE/OPEN; audience only own seat once; session wrong authority/program/expired/revoked; privileged wallet-only; admin cannot read/alter/change offer; House key cannot call `record_episode` directly |
| Action | escrow auth negative (direct wallet call fails); commit landing without action → fallback receipt/bonus once; action+fallback idempotency; source label honest |
| Hydra | scheduled tick verifies `require_hydra_crank`; early tick reverts; client_tick after deadline+jitter; crank missing → fallback; timing measured |
| Ephemeral | create/react/close/refund; base account absent; rent accounted |
| Faucet/server | caps, rate limits, no key leak in bundle/logs/responses, cluster guard devnet |
| UI/proof | fake-label negative test (no green without artifact), all proof links open, incognito no-wallet E2E, axe/contrast/reduced-motion |

## 4. Pre-submission security checklist (P4; must be true)

- [ ] Program ID, upgrade authority, ProgramData hash, deploy slot and seed/vault addresses recorded in `CANON.md`/README/proofs.
- [ ] P0 spike results + P3 E2E rerun from clean state; all hard-gate tests logged.
- [ ] PER outsider proof + TEE trust assumption stated in `LIMITS.md`; no "trustless privacy".
- [ ] Oracle identities/exponents/freshness/sanity pinned; stale test shown.
- [ ] VRF scoped callbacks, nonce correlation/timeout shown; Hydra auth/fallback shown.
- [ ] Action escrow-auth negative test shown; fallback receipt/bonus idempotency shown; commit≠action stated.
- [ ] Offer math/simulation/conservation fuzz results recorded; curve/caps in README/rules match deployed config.
- [ ] Secrets scan: `rg` for key paths/env names not values, check built client bundles for `HOUSE`/`FAUCET`/`KEYPAIR` strings, `.gitignore` covers `.env*`/`.keys/`; env example only names; no keys in logs/docs/screenshots.
- [ ] Faucet caps tested; server cluster guard `devnet` refuses other.
- [ ] Dependency/21st code review done; licences checked before publish; CSP headers set; no remote scripts/analytics.
- [ ] Proofs generated; every green row opens; dead/cut/pending labelled; `LIMITS.md` matches reality.
- [ ] Copy audit: no gambling claims, no TV trademark, no fake data/stats/testimonials, bots labelled, test-USDC/no-cash-value disclaimer visible.
- [ ] Known issues documented; if any critical test fails, cut feature honestly or fix before submit; never hide.

**Unresolved risks accepted for devnet pilot:** TEE operator can read during execution; no ZK; devnet only; single active episode; 16 prediction seats; server operator key/faucet centralization; no formal audit; third-party RPC/TEE liveness; Pyth feed data trust. All go in `LIMITS.md`.
