---
doc: scenarios
status: filled
last_updated: 2026-12-21 21:10 UTC
pending: none — as-built 2026-12-22 (see IMPLEMENTATION-AS-BUILT.md, LIMITS.md, PROOFS.md)
---

> **AS-BUILT NOTE (2026-12-22):** This document was written before the build. What actually shipped, exact constants, deployment notes and honest cuts are in [IMPLEMENTATION-AS-BUILT.md](../../docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md), [LIMITS.md](../../LIMITS.md) and [PROOFS.md](../../PROOFS.md). Where this spec differs from the shipped code, those files win.


# SCENARIOS

No app code yet; scenario tests planned below map PRD ACs → onchain effect → evidence. Update statuses as P0/P1/P3 gates run; never mark done from mock only.

| ID | Scenario | Actor / input | On-chain effect | Proof / test (planned) | Status |
|---|---|---|---|---|---|
| SC-01 | Open clean episode from burner: qualify, pick lucky case, create/delegate/activate/seal | operator API + sponsor/contestant | House active/liability locked; Episode/CaseBook/PredictionBox created; delegated to TEE; private no-member perms; VRF pending | open/activate/init-permission sigs + router status + outsider null | TODO (P0/P1) |
| SC-02 | VRF deal assigns six cases once | contestant start_show + VRF callback | nonce resolved; CaseBook mapped; phase OfferPending; digest stored | request+callback sigs; wrong/duplicate nonce revert; assignment recompute | TODO (P0/P1) |
| SC-03 | Oracle-priced first offer + Hydra clock | client/any make_offer/arm_clock; Oracle feeds healthy | offer=floor(EV×curve), deadline/crank stored; phase Offer | offer sig + recompute; Hydra crank/trigger proof; timing | TODO (P0/P1) |
| SC-04 | Core ER loop: open case → reveal → next offer; budget/contracts | contestant session; open 1+ cases | mask clears; reveal public; next offer recalculated; prediction round codes copied | ER tx sigs; invalid/lucky/double open reverts; latency measured | TODO (P1/P2) |
| SC-05 | TAKE → terminal → finalize | contestant TAKE (hold-to-confirm) | Accepted, payout=offer; finalize pays once; flip public; House release; commit+action; receipt+bonus | full E2E sigs; token deltas; receipt digest; conservation | TODO (P0/P1) |
| SC-06 | Open to last case → lucky wins | contestant opens at 2 remaining | WonLastCase, payout=capped lucky value; finalize/settle | E2E variant sigs; payout ≤ cap; conservation | TODO (P1) |
| SC-07 | Audience predict sealed → after-decision flip | 3 bot seats + human seat; predict TAKE/OPEN before decision | PredictionBox private choices; public count; resolved codes copied only after decision | prediction E2E; outsider/host/contestant read null; duplicate/late revert; no choice in logs | TODO (P0/P1/P2) |
| SC-08 | Privacy outsider test with fresh key + own TEE token | outsider vs live episode | read null/denied while live; public after finalize | privacy test output + flip sig + `/proofs#privacy` | TODO (P0/P3) |
| SC-09 | Timeout auto-open (Hydra / client tick) | no decision; Hydra Trigger or any client after deadline+jitter | auto-opens lowest openable; advances; early/unauthed tick reverts | tick sigs + timing; early-tick negative test | TODO (P1) |
| SC-10 | VRF never lands / Oracle stale → abort/refund | no callback / bad feed → abort_show after grace | phase Aborted; House release; perms public; commit; abort_refund receipt no payout/bonus | negative tests + abort E2E; sequential next episode opens | TODO (P1) |
| SC-11 | Magic Action stripped → fallback receipt/bonus | commit lands without action | settle_receipt writes Receipt + SOL bonus once; no double release/pay | fault injection + fallback sig; action idempotency; direct call rejected | TODO (P0/P1/P3) |
| SC-12 | Wrong signer / wrong session / unauthorized action/tick | attacker | all rejected; no state change | Rust/devnet negative tests list on `/proofs` | TODO (P1/P3) |
| SC-13 | Pricing feeds invalid/forged | attacker/outage | make_offer fails closed; Paused; abort path; no stale-price offer | stale/wrong owner/key/exponent/posted_slot/price tests | TODO (P0/P1) |
| SC-14 | Withdraw test USDC ER→base | contestant after win | Payments API pending/queued/settled to base ATA (or labelled faucet/eSPL fallback) | tx sig + base balance delta; honest pending/cut label | TODO (P1/P3) |
| SC-15 | No-wallet UI full episode at 390/1440 incognito | fresh judge + bots | same as SC-01..06 via browser no extension | Playwright incognito E2E + screenshots + video | TODO (P2/P3/P4) |

## Scenario gate rules
- Each scenario records: date/UTC, program ID, episode ID, signatures/links, pass/fail, observed vs expected, limitation. Save in `docs/evidence/` + `proofs.json`.
- A cut/unsupported primitive scenario stays labelled `CUT` in LIMITS and `/proofs`; do not delete the row.
- Run a fresh end-to-end rerun at P3.3 and record final evidence.
