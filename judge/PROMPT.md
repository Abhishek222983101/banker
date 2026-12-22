# BANKER — reviewer prompt (folder version)

Copy the full skeptical reviewer prompt from **[JUDGE-PROMPT.md](../JUDGE-PROMPT.md)**. It asks an AI/human reviewer to verify the program hash, base transactions, receipts, privacy probe, offer formula, live API integrations, production pages and demo film, then report VERIFIED / FAILED / SKIPPED with exact evidence.

Short version:

```text
You are a skeptical hackathon judge evaluating BANKER (https://banker-web-beryl.vercel.app, repo https://github.com/Abhishek222983101/banker). Do not trust screenshots or marketing copy. Never use keys or send transactions. From the repo run `node --import tsx scripts/verify/verify-proofs.ts` and `cd programs/banker && cargo test`; inspect the onchain program hash, base tx/receipts, privacy JSON, live `/api/router` and `/api/payments`, `/judges`, `/proofs`, `/rules` and the demo film. Report each criterion as VERIFIED / FAILED / SKIPPED with evidence; list any contradiction; state remaining owner-only steps.
```
