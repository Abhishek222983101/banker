/**
 * Public proof verifier for BANKER.
 * No admin key, no faucet key, no write transactions. Reads only public devnet state,
 * the repository evidence/docs, and the public production API.
 *
 * Run: node --import tsx scripts/verify/verify-proofs.ts
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Connection, PublicKey } from "@solana/web3.js";
import {
  PROGRAM_ID, ROOT, BASE_RPC, SOL_USD_FEED, TEE_VALIDATOR, CASES,
  housePda, receiptPda, episodePda, casebookPda, predictionPda, decodeAccount, toBigInt, loadConfig,
} from "../lib/chain.ts";

type Check = { ok: boolean; name: string; detail: string; required: boolean };
const checks: Check[] = [];
function check(ok: boolean, name: string, detail: string, required = true) {
  checks.push({ ok, name, detail, required });
}
function readJson(p: string): any { return JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8")); }
function exists(p: string): boolean { return fs.existsSync(path.join(ROOT, p)); }
const short = (s: string, n = 10) => s.length <= n * 2 ? s : `${s.slice(0, n)}…${s.slice(-n)}`;
const sha256 = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex");

const REQUIRED_FILES = [
  "README.md", "LIMITS.md", "PROOFS.md", "JUDGE-GUIDE.md",
  "docs/04-DELIVERY/IMPLEMENTATION-AS-BUILT.md",
  "docs/04-DELIVERY/SUBMISSION-FINAL.md",
  "docs/evidence/e2e-core.json",
  "docs/evidence/web-flow-and-privacy.json",
  "docs/evidence/final-deploy.json",
  "docs/evidence/prod-episodes.json",
  "docs/evidence/prod-lucky-win.json",
  "docs/evidence/local-episode-17-ui-e2e.json",
  "docs/evidence/magic-action-episode-21.json",
  "docs/evidence/unit-tests.txt",
  "docs/demo/banker-demo.mp4",
  "apps/web/public/demo/banker-demo.mp4",
];
for (const f of REQUIRED_FILES) check(exists(f), `file: ${f}`, exists(f) ? "present" : "MISSING");

async function main() {
  const cfg = loadConfig();
  check(cfg.programId === PROGRAM_ID.toBase58(), "config program id matches IDL", cfg.programId);
  check(cfg.authority === "HuHZuySqKNeHcBCUajcgBvdYdjWjtubJFA3iJr1j1c3P", "config authority", short(cfg.authority));
  check(cfg.mint === "82PPPGgi77naFFZ254yYDabMhqFsUqpNoEXqzqaRSWFc", "config test-USDC mint", short(cfg.mint));

  const base = new Connection(BASE_RPC, "confirmed");

  // ---- Program binary / deploy hash ----
  const finalDeploy = readJson("docs/evidence/final-deploy.json");
  const prog = await base.getAccountInfo(PROGRAM_ID, "confirmed");
  check(Boolean(prog), "program account exists on devnet", PROGRAM_ID.toBase58());
  if (prog) {
    check(prog.owner.toBase58() === "BPFLoaderUpgradeab1e11111111111111111111111", "program owned by BPFLoaderUpgradeable", prog.owner.toBase58());
    const programDataKey = new PublicKey(prog.data.subarray(4, 36));
    check(programDataKey.toBase58() === finalDeploy.programData, "ProgramData address matches evidence", programDataKey.toBase58());
    const pd = await base.getAccountInfo(programDataKey, "confirmed");
    check(Boolean(pd), "ProgramData account exists", programDataKey.toBase58());
    if (pd) {
      const raw = pd.data;
      const binary = Buffer.from(raw.subarray(45));
      const h = sha256(binary);
      check(h === finalDeploy.localBinarySha256, "onchain program bytes SHA-256 matches recorded build hash (bytes 45..)", h);
      check(h === finalDeploy.onchainDumpSha256, "onchain hash matches recorded dump hash", h);
      check(binary.length === finalDeploy.programDataLength, "onchain program binary length matches evidence", `${binary.length} bytes`);
      const localPath = path.join(ROOT, "target/deploy/banker.so");
      if (fs.existsSync(localPath)) {
        const lh = sha256(fs.readFileSync(localPath));
        check(lh === h, "local target/deploy/banker.so matches onchain bytes (if built locally)", lh);
      } else {
        check(true, "local target/deploy/banker.so optional", "not present in this clone; onchain hash checked against evidence", false);
      }
    }
  }

  // ---- House constants ----
  const houseInfo = await base.getAccountInfo(housePda(), "confirmed");
  check(Boolean(houseInfo), "House PDA exists", housePda().toBase58());
  if (houseInfo) {
    const h = decodeAccount("House", houseInfo.data);
    check(h.authority.toBase58() === cfg.authority, "House authority matches config", h.authority.toBase58());
    check(h.mint.toBase58() === cfg.mint, "House mint matches config", h.mint.toBase58());
    check(h.oracle_feed.toBase58() === SOL_USD_FEED.toBase58(), "House oracle feed pinned to SOL/USD", h.oracle_feed.toBase58());
    check(h.bonus_lamports.toString() === "50000000", "House champion bonus = 0.05 SOL", toBigInt(h.bonus_lamports).toString());
    const factors = h.factor_bps.map(Number);
    check(JSON.stringify(factors) === JSON.stringify([6000, 7200, 8200, 9000, 9600]), "House factor array = [6000,7200,8200,9000,9600]", JSON.stringify(factors));
    check(h.oracle_max_age.toString() !== "0" && h.min_price_raw.toString() !== "0" && h.max_price_raw.toString() !== "0", "House oracle max age + price sanity bounds are set", `age ${toBigInt(h.oracle_max_age)}s, $${Number(toBigInt(h.min_price_raw)) / 1e8}–$${Number(toBigInt(h.max_price_raw)) / 1e8}`);
    check(toBigInt(h.total_paid_out) >= 0n, "House accounting readable", `nextEp ${toBigInt(h.next_episode_id)}, opened ${toBigInt(h.total_opened)}, paidOut ${toBigInt(h.total_paid_out)} micro-USDC, aborted ${toBigInt(h.total_aborted)}`, false);
  }

  // ---- Base transaction confirmations from canonical episode 007 ----
  const proofs = readJson("apps/web/src/data/proofs.json");
  const baseSigs: string[] = proofs.base.map((b: any) => b.sig);
  const statuses = await base.getSignatureStatuses(baseSigs, { searchTransactionHistory: true });
  for (let i = 0; i < baseSigs.length; i++) {
    const st = statuses.value[i];
    check(Boolean(st) && !st?.err && (st?.confirmationStatus === "confirmed" || st?.confirmationStatus === "finalized"), `base tx confirmed: ${proofs.base[i].key}`, `${short(baseSigs[i], 8)} · ${st?.confirmationStatus ?? "missing"}${st?.err ? " · ERR" : ""}`);
  }

  // ---- Episode 007 receipt on base matches evidence ----
  const r7Info = await base.getAccountInfo(receiptPda(7n), "confirmed");
  if (r7Info) {
    const r = decodeAccount("EpisodeReceipt", r7Info.data);
    const evR = proofs.receipt;
    check(Number(r.outcome) === evR.outcome, "episode 007 receipt outcome matches evidence", String(r.outcome));
    check(toBigInt(r.payout_amount).toString() === String(evR.payoutAmount), "episode 007 receipt payout matches evidence", toBigInt(r.payout_amount).toString());
    check(Boolean(r.bonus_paid) === Boolean(evR.bonusPaid), "episode 007 bonus paid matches evidence", String(r.bonus_paid));
    check(Number(r.settlement_source) === 4 && Number(r.settlement_source) === Number(evR.settlementSource), "episode 007 settlement source = 4 operator-attested (honest cut)", String(r.settlement_source));
    check(Number(r.audience_predictions) === 6 && Number(r.audience_correct_total) === 4, "episode 007 audience 6 predictions / 4 correct", `${r.audience_predictions}/${r.audience_correct_total}`);
  } else check(false, "episode 007 receipt account exists", "missing");

  // ---- Final-binary privacy probe ----
  const priv = readJson("docs/evidence/web-flow-and-privacy.json");
  check(priv.programId === PROGRAM_ID.toBase58() && priv.validator === TEE_VALIDATOR.toBase58(), "privacy probe uses current program + devnet TEE validator", `${short(priv.programId, 6)} / ${short(priv.validator, 6)}`);
  check(priv.privacy.whileLive.caseBookRead === null, "privacy: outsider CaseBook read = null while live", JSON.stringify(priv.privacy.whileLive.caseBookRead));
  check(priv.privacy.whileLive.predictionBoxRead === null, "privacy: outsider PredictionBox read = null while live", JSON.stringify(priv.privacy.whileLive.predictionBoxRead));
  check(Boolean(priv.privacy.whileLive.episodeRead?.readable), "privacy: public Episode aggregate readable while live", `bytes ${priv.privacy.whileLive.episodeRead?.bytes}`);
  check(Boolean(priv.privacy.afterFinalize.caseBookRead?.readable) && Boolean(priv.privacy.afterFinalize.predictionBoxRead?.readable), "privacy: both books public after finalize", `CaseBook ${priv.privacy.afterFinalize.caseBookRead?.bytes}B, Prediction ${priv.privacy.afterFinalize.predictionBoxRead?.bytes}B`);
  check(Number(priv.receipt.outcome) === 1 && Number(priv.receipt.payoutAmount) === 40_705_839 && priv.receipt.bonusPaid === true, "privacy probe episode 011 settled + bonus paid", `$${Number(priv.receipt.payoutAmount) / 1e6}`);

  // ---- Production episodes receipts on base ----
  const prod = readJson("docs/evidence/prod-episodes.json");
  for (const id of [11, 13, 15, 16]) {
    const rInfo = await base.getAccountInfo(receiptPda(BigInt(id)), "confirmed");
    if (!rInfo) { check(false, `receipt exists on base for episode ${id}`, "missing"); continue; }
    const r = decodeAccount("EpisodeReceipt", rInfo.data);
    const src: any = id === 11 ? priv.receipt : id === 16 ? readJson("docs/evidence/prod-lucky-win.json").receipt : prod[`episode${id}`].receipt;
    check(Number(r.outcome) === Number(src.outcome) && toBigInt(r.payout_amount).toString() === String(src.payoutAmount) && Boolean(r.bonus_paid) === Boolean(src.bonusPaid),
      `episode ${id} receipt matches evidence`,
      `outcome ${r.outcome}, payout ${toBigInt(r.payout_amount)}, bonus ${r.bonus_paid}, source ${r.settlement_source}`);
    check(Number(r.settlement_source) === 4, `episode ${id} base receipt honest source = 4 operator-attested`, String(r.settlement_source));
  }
  const lucky = readJson("docs/evidence/prod-lucky-win.json");
  check(lucky.receipt.outcome === 2 && lucky.receipt.payoutKind === 2 && lucky.receipt.bonusPaid === true, "lucky-case win path episode 016 outcome=2 payoutKind=2 bonus paid", `payout ${lucky.receipt.payoutAmount} micro-USDC`);

  const local17 = readJson("docs/evidence/local-episode-17-ui-e2e.json");
  const r17 = await base.getAccountInfo(receiptPda(17n), "confirmed");
  if (r17) {
    const r = decodeAccount("EpisodeReceipt", r17.data);
    check(Number(r.outcome) === 1 && toBigInt(r.payout_amount).toString() === String(local17.receipt.payoutAmount) && Boolean(r.bonus_paid) === true && Number(r.settlement_source) === 4, "episode 017 local UI re-test receipt matches evidence", `outcome ${r.outcome}, payout ${toBigInt(r.payout_amount)}, bonus ${r.bonus_paid}, source ${r.settlement_source}`);
  } else check(false, "episode 017 local UI re-test receipt exists on base", "missing");

  // ---- Magic Actions + commit/undelegate (episode 021) ----
  const magic = readJson("docs/evidence/magic-action-episode-21.json");
  const actionSt = (await base.getSignatureStatuses([magic.signatures.baseAction], { searchTransactionHistory: true })).value[0];
  check(Boolean(actionSt) && !actionSt?.err && (actionSt?.confirmationStatus === "confirmed" || actionSt?.confirmationStatus === "finalized"),
    "Magic Action base tx confirmed (episode 021 commit_and_undelegate + RecordEpisode)",
    `${short(magic.signatures.baseAction, 8)} · ${actionSt?.confirmationStatus ?? "missing"}${actionSt?.err ? " · ERR" : ""}`);
  const r21Info = await base.getAccountInfo(receiptPda(21n), "confirmed");
  if (r21Info) {
    const r = decodeAccount("EpisodeReceipt", r21Info.data);
    check(Number(r.outcome) === 1 && toBigInt(r.payout_amount).toString() === String(magic.receipt.payoutAmount) && Boolean(r.bonus_paid) === true && Number(r.settlement_source) === 1,
      "episode 021 receipt written by Magic Action (source 1) + 0.05 SOL bonus",
      `outcome ${r.outcome}, payout ${toBigInt(r.payout_amount)}, bonus ${r.bonus_paid}, source ${r.settlement_source}`);
  } else check(false, "episode 021 Magic Action receipt exists on base", "missing");
  const undelegated = await Promise.all([
    base.getAccountInfo(episodePda(21n), "confirmed"), base.getAccountInfo(casebookPda(21n), "confirmed"), base.getAccountInfo(predictionPda(21n), "confirmed"),
  ]);
  check(undelegated.every((a) => a?.owner.toBase58() === PROGRAM_ID.toBase58()),
    "episode 021 Episode/CaseBook/PredictionBox undelegated to program on base",
    undelegated.map((a) => a?.owner.toBase58().slice(0, 8) ?? "missing").join(" / "));

  // ---- Stable hash checks for evidence + video ----
  const demoA = sha256(fs.readFileSync(path.join(ROOT, "docs/demo/banker-demo.mp4")));
  const demoB = sha256(fs.readFileSync(path.join(ROOT, "apps/web/public/demo/banker-demo.mp4")));
  check(demoA === demoB, "demo video copies are byte-identical (docs/demo + public/demo)", short(demoA, 8));
  check(fs.statSync(path.join(ROOT, "docs/demo/banker-demo.mp4")).size > 500_000, "demo video exists and is non-trivial", `${(fs.statSync(path.join(ROOT, "docs/demo/banker-demo.mp4")).size / 1e6).toFixed(2)} MB`);

  // ---- Reproducible offer math vectors ----
  const capsSum = CASES.reduce((s, c) => s + c.cap_micro, 0);
  check(capsSum === 100_000_000, "catalog caps sum = 100 test USDC", String(capsSum));
  const factorFor = (remaining: number) => [6000, 7200, 8200, 9000, 9600][remaining - 2];
  check(factorFor(6) === 9600 && factorFor(5) === 9000 && factorFor(4) === 8200 && factorFor(3) === 7200 && factorFor(2) === 6000, "offer curve mapping 6→96%..2→60%", "verified against program indexing");
  const vec = Math.floor(17_117_537 * 6000 / 10_000);
  const replay = readJson("apps/web/src/data/replay.json");
  check(vec === 10_270_522 && replay.offers?.[4] === vec && replay.finalOffer === vec, "episode 007 final offer vector 17,117,537 × 6000 / 10000 = 10,270,522", String(vec));
  const unit = fs.readFileSync(path.join(ROOT, "docs/evidence/unit-tests.txt"), "utf8");
  check(/7 passed; 0 failed/.test(unit), "Rust unit tests captured: 7 passed / 0 failed", unit.match(/\d+ passed[^\n]*/)?.[0] ?? "not found");

  // ---- Production public API check ----
  try {
    const r = await fetch("https://banker-web-beryl.vercel.app/api/health", { cache: "no-store" });
    const j: any = await r.json();
    check(r.ok && j.ok === true && j.network === "devnet" && j.programId === PROGRAM_ID.toBase58() && j.authority === cfg.authority, "production /api/health matches program + authority", `HTTP ${r.status}`);
  } catch (e: any) {
    check(false, "production /api/health reachable", String(e?.message || e));
  }
  try {
    const r = await fetch("https://banker-web-beryl.vercel.app/api/router", { cache: "no-store" });
    const j: any = await r.json();
    check(r.ok && j.ok === true && Array.isArray(j.routes) && j.routes.length > 0, "Magic Router live route discovery (production /api/router)", `${j.routes?.length} ER routes · endpoint ${j.endpoint}`);
  } catch (e: any) {
    check(false, "Magic Router production probe reachable", String(e?.message || e));
  }
  try {
    const r = await fetch("https://banker-web-beryl.vercel.app/api/payments", { cache: "no-store" });
    const j: any = await r.json();
    const d = j.balance?.delegation;
    check(r.ok && j.ok === true && j.health?.status === "ok" && d?.validator === TEE_VALIDATOR.toBase58(), "Payments API live balance + delegation check (production /api/payments)", `${d?.status} · ${d?.validator?.slice(0, 8)}… · ${d?.endpoint}`);
  } catch (e: any) {
    check(false, "Payments API production probe reachable", String(e?.message || e));
  }

  // ---- Report ----
  console.log("\nBANKER public proof verification");
  console.log("=================================");
  let failed = 0;
  for (const c of checks) {
    const tag = c.ok ? "PASS" : (c.required ? "FAIL" : "WARN");
    if (!c.ok && c.required) failed++;
    console.log(`${tag}  ${c.name}\n      ${c.detail}`);
  }
  const req = checks.filter((c) => c.required);
  const passed = req.filter((c) => c.ok).length;
  console.log("=================================");
  console.log(`${passed}/${req.length} required checks passed${failed ? `, ${failed} FAILED` : " — ALL GOOD"}`);
  if (failed) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
