import { ComputeBudgetProgram, PublicKey } from "@solana/web3.js";
import {
  u64,
  EPHEMERAL_VAULT_ID, MAGIC_PROGRAM_ID, PERMISSION_PROGRAM_ID, loadAdmin, makeConnections, erConnection, housePda,
  episodePda, casebookPda, predictionPda, receiptPda, permissionPda, buildInstruction, sendEr, sendTx, decodeAccount,
  toBigInt, sleep,
} from "../lib/chain.ts";

const id = BigInt(process.argv[2] ?? "1");
const admin = loadAdmin();
const { base } = makeConnections();
const er = await erConnection(admin.publicKey, admin);
const house = housePda(), ep = episodePda(id), cb = casebookPda(id), pb = predictionPda(id), rc = receiptPda(id);
const get = async (c: any, n: string, k: PublicKey) => { const ai = await c.getAccountInfo(k, "confirmed"); return ai ? decodeAccount(n, ai.data) : null; };
console.log("before phase", (await get(er, "Episode", ep))?.phase);
const sig = await sendEr(er, [
  ComputeBudgetProgram.setComputeUnitLimit({ units: 600_000 }),
  buildInstruction("abort_show", {
    payer: admin.publicKey, episode: ep, case_book: cb, prediction_box: pb,
    case_permission: permissionPda(cb), pred_permission: permissionPda(pb),
    ephemeral_vault: EPHEMERAL_VAULT_ID, permission_program: PERMISSION_PROGRAM_ID,
  }, { reason: 5 }),
], admin, "abort-show");
console.log("abort sig", sig);
let ph = 0;
for (let i = 0; i < 40; i++) { await sleep(500); try { ph = (await get(er, "Episode", ep))?.phase; } catch {} if (ph === 9) break; }
console.log("phase after", ph);
if (ph !== 9) throw new Error("episode not aborted on ER");
const sig2 = await sendTx(base, [buildInstruction("abort_refund", { payer: admin.publicKey, receipt: rc, house, episode: ep }, { episode_id: u64(id), reason: 5 })], [admin], "abort-refund");
console.log("abort_refund", sig2);
const h = await get(base, "House", house); const r = await get(base, "EpisodeReceipt", rc);
console.log("house", { active: h.has_active, ep: toBigInt(h.active_episode).toString(), locked: toBigInt(h.locked_liability).toString(), aborted: toBigInt(h.total_aborted).toString() });
console.log("receipt", { outcome: r.outcome, source: r.settlement_source });
