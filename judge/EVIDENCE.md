# BANKER — evidence index

All paths are relative to the repo root. Live human-readable version: https://banker-web-beryl.vercel.app/proofs

| Claim | Evidence file | Re-check |
|---|---|---|
| Program deployed, hash matches build | `docs/evidence/final-deploy.json` | `node --import tsx scripts/verify/verify-proofs.ts` |
| Canonical episode 007 full show (7 base txs + 16 ER sigs) | `docs/evidence/e2e-core.json`, `apps/web/src/data/proofs.json` | verifier + [Explorer receipt tx](https://explorer.solana.com/tx/2ngkGXKzHZHPrPJCzqwrH8H6MarwXa4EJyDjRKqmo64THjF8Cjv1dNiKhuaA74WqyACafzvzQX739rsyFddrLoXz?cluster=devnet) |
| Outsider privacy probe on final binary (ep 011) | `docs/evidence/web-flow-and-privacy.json` | verifier + `/proofs#privacy` |
| Production Vercel runs 013/015/016 + base sigs | `docs/evidence/prod-episodes.json` | verifier + `/episode/15`, `/episode/16` |
| Lucky-case win path (prod ep 016) | `docs/evidence/prod-lucky-win.json` | verifier + `/episode/16` |
| Local UI E2E after judge/footer update (ep 017) | `docs/evidence/local-episode-17-ui-e2e.json` | verifier |
| Local UI E2E live capture after hero/story/font upgrade (ep 018) | `docs/evidence/local-episode-18-ui-e2e.json` | live-stage screenshots in `video/public/shots/` |
| Magic Actions + commit_and_undelegate run (ep 021): base action tx `B6K1ngJy…`, receipt source 1, 3 undelegations | `docs/evidence/magic-action-episode-21.json` | verifier + [Explorer action tx](https://explorer.solana.com/tx/B6K1ngJywry2BVxRBLx7osFy2ywxAYMsoXDeR6qeKKDFi68DW39NSmbh4Zy1hUihQucpp29fdvfJYherArnMohu?cluster=devnet) |
| Production Vercel Magic Action repeat (ep 022): base action tx `5mMnrr48…`, receipt source 1, 3 undelegations, 2.839s finalize | `docs/evidence/prod-episode-22-magic-action.json` | [Explorer action tx](https://explorer.solana.com/tx/5mMnrr48Q8R3SVmbSCFtvCE34V2N7m2oLZzN7DHfcLyJ3jmAUjrqkG8EBe57GZJMWtP3EAFXrL6F37yKcjyYfoHL?cluster=devnet) |
| Rust unit tests 7/7 | `docs/evidence/unit-tests.txt` | `cd programs/banker && cargo test --color never` |
| Demo film (98s, voiced, captioned, scored) | `docs/demo/banker-demo.mp4`, `apps/web/public/demo/banker-demo.mp4` | `/demo/banker-demo.mp4`; video source `video/` |
| Live Magic Router + Payments API calls | `/api/router`, `/api/payments` | `curl https://banker-web-beryl.vercel.app/api/router`; `/api/payments` |
| As-built architecture + deviations | `docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md` | read |

Full step-by-step reproducibility: `PROOFS.md` and `JUDGE-GUIDE.md`.
