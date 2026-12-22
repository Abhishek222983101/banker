import fs from "node:fs";
import path from "node:path";
import { ComputeBudgetProgram, Keypair, PublicKey, SystemProgram } from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  TOKEN_PROGRAM_ID,
  unpackAccount,
} from "@solana/spl-token";
import {
  DELEGATION_PROGRAM_ID, EPHEMERAL_VAULT_ID, MAGIC_PROGRAM_ID, PERMISSION_PROGRAM_ID,
  delegateBufferPdaFromDelegatedAccountAndOwnerProgram, delegationMetadataPdaFromDelegatedAccount,
  delegationRecordPdaFromDelegatedAccount, deriveEphemeralAta, delegateEphemeralAtaIx, initEphemeralAtaIx,
} from "@magicblock-labs/ephemeral-rollups-sdk";
import {
  CASES, FACTOR_BPS, ORACLE_MAX_AGE, PROGRAM_ID, ROOT, SOL_USD_FEED, TEE_VALIDATOR, VRF_ER_QUEUE, VRF_PROGRAM_ID,
  actionAuthorityPda, ata, bonusPda, buildInstruction, casebookPda, decodeAccount, episodePda, erConnection, explorerTx,
  housePda, loadAdmin, makeConnections, permissionPda, predictionPda, receiptPda, sendEr, sendTx, sleep, toBigInt,
  toNumber, u64,
} from "../lib/chain.ts";

const log = (...a: unknown[]) => console.log("[e2e]", ...a);
const sigs: Record<string, string> = {};

async function waitFor(fn: () => Promise<boolean>, timeoutMs: number, what: string) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await fn()) return;
    await sleep(400);
  }
  throw new Error(`timeout waiting for ${what}`);
}

async function decodeOn(conn: any, name: string, key: PublicKey) {
  const ai = await conn.getAccountInfo(key, "confirmed");
  if (!ai) return null;
  return decodeAccount(name, ai.data);
}

async function main() {
  const admin = loadAdmin();
  const { base } = makeConnections();
  const erAdmin = await erConnection(admin.publicKey, admin);
  const house = housePda();

  const houseAccount = await decodeOn(base, "House", house);
  if (!houseAccount) throw new Error("House not initialized; run setup first");
  const episodeId = toBigInt(houseAccount.next_episode_id);
  log("house next episode", episodeId.toString(), "active", houseAccount.has_active);
  if (houseAccount.has_active) throw new Error(`House already has active episode ${houseAccount.active_episode}`);

  const contestant = Keypair.generate();
  const audience = [Keypair.generate(), Keypair.generate()];
  const mint = new PublicKey((await import("../lib/chain.ts")).loadConfig().mint);
  const contestantAta = ata(contestant.publicKey, mint);

  // fund test keys with devnet SOL for backstage testing
  log("funding test keys + contestant eSPL custody");
  const fundTx = await sendTx(base, [
    SystemProgram.transfer({ fromPubkey: admin.publicKey, toPubkey: contestant.publicKey, lamports: 80_000_000 }),
    ...audience.map((a) => SystemProgram.transfer({ fromPubkey: admin.publicKey, toPubkey: a.publicKey, lamports: 30_000_000 })),
  ], [admin], "fund test keys");
  sigs.fundTestKeys = fundTx;

  const custodyIxs = [
    createAssociatedTokenAccountIdempotentInstruction(admin.publicKey, contestantAta, contestant.publicKey, mint),
    initEphemeralAtaIx(deriveEphemeralAta(contestant.publicKey, mint)[0], contestant.publicKey, mint, admin.publicKey),
    delegateEphemeralAtaIx(admin.publicKey, deriveEphemeralAta(contestant.publicKey, mint)[0], TEE_VALIDATOR),
  ];
  sigs.contestantCustody = await sendTx(base, custodyIxs, [admin], "contestant custody");

  const ep = episodePda(episodeId);
  const cb = casebookPda(episodeId);
  const pb = predictionPda(episodeId);
  const rc = receiptPda(episodeId);
  const lucky = 2;
  const cases = CASES.map((c) => ({ asset_idx: c.asset_idx, qty_lamports: u64(c.qty_lamports), cap_micro: u64(c.cap_micro) }));

  // 1) open episode
  log("open_episode", episodeId.toString());
  sigs.open = await sendTx(base, [buildInstruction("open_episode", {
    authority: admin.publicKey, house, episode: ep, case_book: cb, prediction_box: pb, receipt: rc, system_program: SystemProgram.programId,
  }, {
    episode_id: u64(episodeId), contestant: contestant.publicKey, lucky_case: lucky, cases,
  })], [admin], "open episode");
  log("open sig", sigs.open);

  // 2) delegate the three episode accounts
  const delegateBase = {
    authority: admin.publicKey, house, validator: TEE_VALIDATOR, owner_program: PROGRAM_ID, delegation_program: DELEGATION_PROGRAM_ID, system_program: SystemProgram.programId,
  };
  sigs.delegateEpisode = await sendTx(base, [buildInstruction("delegate_episode", {
    ...delegateBase, episode: ep,
    buffer_episode: delegateBufferPdaFromDelegatedAccountAndOwnerProgram(ep, PROGRAM_ID),
    delegation_record_episode: delegationRecordPdaFromDelegatedAccount(ep),
    delegation_metadata_episode: delegationMetadataPdaFromDelegatedAccount(ep),
  }, { episode_id: u64(episodeId) })], [admin], "delegate episode");
  sigs.delegateCaseBook = await sendTx(base, [buildInstruction("delegate_case_book", {
    ...delegateBase, case_book: cb,
    buffer_case_book: delegateBufferPdaFromDelegatedAccountAndOwnerProgram(cb, PROGRAM_ID),
    delegation_record_case_book: delegationRecordPdaFromDelegatedAccount(cb),
    delegation_metadata_case_book: delegationMetadataPdaFromDelegatedAccount(cb),
  }, { episode_id: u64(episodeId) })], [admin], "delegate casebook");
  sigs.delegatePredictionBox = await sendTx(base, [buildInstruction("delegate_prediction_box", {
    ...delegateBase, prediction_box: pb,
    buffer_prediction_box: delegateBufferPdaFromDelegatedAccountAndOwnerProgram(pb, PROGRAM_ID),
    delegation_record_prediction_box: delegationRecordPdaFromDelegatedAccount(pb),
    delegation_metadata_prediction_box: delegationMetadataPdaFromDelegatedAccount(pb),
  }, { episode_id: u64(episodeId) })], [admin], "delegate prediction box");
  log("delegated episode accounts");
  await sleep(2000);

  // 3) activate episode (checks tUSDC vault coverage on TEE)
  const houseVault = ata(house, mint);
  log("activate_episode on TEE");
  sigs.activate = await sendEr(erAdmin, [buildInstruction("activate_episode", {
    payer: admin.publicKey, episode: ep, vault_token: houseVault,
  })], admin, "activate-episode");
  log("activated", sigs.activate);

  // 4) create private no-member PER permissions
  const casePerm = permissionPda(cb);
  const predPerm = permissionPda(pb);
  log("init_permissions on TEE");
  sigs.initPermissions = await sendEr(erAdmin, [
    ComputeBudgetProgram.setComputeUnitLimit({ units: 600_000 }),
    buildInstruction("init_permissions", {
      payer: admin.publicKey, episode: ep, case_book: cb, prediction_box: pb,
      case_permission: casePerm, pred_permission: predPerm,
      ephemeral_vault: EPHEMERAL_VAULT_ID, magic_program: MAGIC_PROGRAM_ID, permission_program: PERMISSION_PROGRAM_ID,
    }),
  ], admin, "init-permissions");
  log("permissions ready", sigs.initPermissions);

  // 5) VRF start_show (device+server trigger; contestant identity is fixed at open)
  const erContestant = await erConnection(contestant.publicKey, contestant);
  log("start_show (VRF request)");
  const programIdentity = PublicKey.findProgramAddressSync([Buffer.from("identity")], PROGRAM_ID)[0];
  sigs.startShow = await sendEr(erAdmin, [buildInstruction("start_show", {
    payer: admin.publicKey, episode: ep, case_book: cb, oracle_queue: VRF_ER_QUEUE,
    program_identity: programIdentity, vrf_program: VRF_PROGRAM_ID,
    slot_hashes: new PublicKey("SysvarS1otHashes111111111111111111111111111"), system_program: SystemProgram.programId,
  }, { client_seed: 42 })], admin, "start-show");
  log("start_show sig", sigs.startShow);

  await waitFor(async () => (await decodeOn(erAdmin, "Episode", ep))?.phase === 4, 60_000, "VRF deal callback (phase OfferPending)");
  log("VRF dealt! phase OfferPending");

  // 6) predictions + first offer
  const erAud = await Promise.all(audience.map(async (a) => ({ kp: a, er: await erConnection(a.publicKey, a) })));
  async function predictRound(choices: number[]) {
    for (let i = 0; i < choices.length; i++) {
      sigs[`predictR${(await phase(ep))}-${i}`] = await sendEr(erAud[i].er, [buildInstruction("predict", {
        payer: audience[i].publicKey, episode: ep, prediction_box: pb,
      }, { choice: choices[i] })], audience[i], `predict-${i}`);
    }
  }
  async function phase(epKey: PublicKey) { return (await decodeOn(erAdmin, "Episode", epKey))?.phase; }
  async function makeOffer(label: string) {
    sigs[`makeOffer_${label}`] = await sendEr(erAdmin, [buildInstruction("make_offer", {
      payer: admin.publicKey, episode: ep, case_book: cb, price_update: SOL_USD_FEED,
    })], admin, `make-offer-${label}`);
    const e = await decodeOn(erAdmin, "Episode", ep);
    log(`offer ${label}: round ${toNumber(e.offer_count)} amount ${toBigInt(e.offer_amount)} microUSDC (EV ${toBigInt(e.offer_ev)})`);
    return e;
  }
  async function openCase(idx: number, label: string) {
    sigs[`openCase_${label}`] = await sendEr(erContestant, [buildInstruction("contestant_choice", {
      contestant: contestant.publicKey, episode: ep, case_book: cb, prediction_box: pb, price_update: SOL_USD_FEED,
    }, { choice: 2, case_idx: idx })], contestant, `open-case-${label}`);
    const e = await decodeOn(erAdmin, "Episode", ep);
    log(`opened case ${idx} → phase ${e.phase}, remaining ${e.remaining_mask}`);
    return e;
  }

  await makeOffer("1");
  // audience predicts: both OPEN before first decision
  await predictRound([2, 2]);

  let e = await decodeOn(erAdmin, "Episode", ep);
  if (e.phase === 5) {
    // open case 0
    e = await openCase(0, "1");
    await makeOffer("2");
    await predictRound([2, 1]);
    e = await openCase(1, "2");
    await makeOffer("3");
    e = await openCase(3, "3");
    await makeOffer("4");
    e = await openCase(4, "4");
    // 2 remaining: lucky 2 + case 5? We opened 0,1,3,4, so remaining cases 2(lucky),5.
    await makeOffer("5");
    await predictRound([1, 2]);
  }
  // read episode; if still Offer, TAKE
  e = await decodeOn(erAdmin, "Episode", ep);
  log("pre-TAKE phase", e.phase, "remaining", e.remaining_mask, "offer", toBigInt(e.offer_amount).toString());
  if (e.phase !== 5) throw new Error(`Expected Offer phase 5 before TAKE, got ${e.phase}`);
  const offerAmount = toBigInt(e.offer_amount);
  sigs.take = await sendEr(erContestant, [buildInstruction("contestant_choice", {
    contestant: contestant.publicKey, episode: ep, case_book: cb, prediction_box: pb, price_update: SOL_USD_FEED,
  }, { choice: 1, case_idx: 0 })], contestant, "take-offer");
  e = await decodeOn(erAdmin, "Episode", ep);
  log("TAKE accepted. phase", e.phase, "payout", toBigInt(e.payout_amount).toString());

  // 7) finalize on TEE: payout + flip public + commit+undelegate + Magic Action
  log("finalize on TEE (compute 1.4M CU)");
  sigs.finalize = await sendEr(erAdmin, [
    ComputeBudgetProgram.setComputeUnitLimit({ units: 1_400_000 }),
    buildInstruction("finalize", {
      payer: admin.publicKey, episode: ep, case_book: cb, prediction_box: pb,
      vault_token: houseVault, contestant_token: contestantAta, token_program: TOKEN_PROGRAM_ID,
      house, case_permission: casePerm, pred_permission: predPerm,
      ephemeral_vault: EPHEMERAL_VAULT_ID, permission_program: PERMISSION_PROGRAM_ID,
      action_authority: actionAuthorityPda(),
    }),
  ], admin, "finalize");
  log("finalize sig", sigs.finalize, explorerTx(sigs.finalize));

  // 8) ER state reaches Finalized (payout done); base operator attestation writes receipt + pays champion bonus.
  await waitFor(async () => (await decodeOn(erAdmin, "Episode", ep))?.phase === 10, 30_000, "ER finalize phase 10");
  const finalEp = await decodeOn(erAdmin, "Episode", ep);
  log("finalize ER sig", sigs.finalize, "payout paid", finalEp.payout_paid);
  const attestArgs = {
    args: {
      episode_id: u64(episodeId), outcome: finalEp.payout_kind === 1 ? 1 : 2, payout_amount: u64(finalEp.payout_amount),
      payout_kind: finalEp.payout_kind, lucky_case: finalEp.lucky_case, revealed_mask: finalEp.revealed_mask,
      offer_count: finalEp.offer_count, final_offer_amount: u64(finalEp.offer_amount), vrf_nonce: u64(finalEp.vrf_nonce),
      audience_predictions: finalEp.audience_predicted.reduce((a: any, x: any) => a + toNumber(x), 0),
      audience_correct_total: toNumber(finalEp.audience_correct_total), result_digest: Array.from(finalEp.deal_digest),
    },
  };
  sigs.adminFinalize = await sendTx(base, [buildInstruction("admin_finalize_episode", {
    authority: admin.publicKey, house, bonus_vault: bonusPda(), receipt: rc, contestant: contestant.publicKey,
  }, attestArgs)], [admin], "admin-finalize-episode");
  log("base admin_finalize sig", sigs.adminFinalize);
  const receipt = await decodeOn(base, "EpisodeReceipt", rc);
  const houseAfter = await decodeOn(base, "House", house);
  const contestantEr = await decodeOn(erAdmin, "Episode", ep).catch(() => null);
  const erTokenInfo = await erAdmin.getAccountInfo(contestantAta, "confirmed");
  let contestantBalance = "unreadable";
  try { if (erTokenInfo) contestantBalance = unpackAccount(contestantAta, erTokenInfo).amount.toString(); } catch { contestantBalance = "owner-private"; }

  const evidence = {
    at: new Date().toISOString(), episodeId: episodeId.toString(), contestant: contestant.publicKey.toBase58(),
    audience: audience.map((a) => a.publicKey.toBase58()), lucky, offerAmount: offerAmount.toString(),
    sigs, explorer: Object.fromEntries(Object.entries(sigs).map(([k, v]) => [k, explorerTx(v)])),
    receipt: {
      outcome: receipt.outcome, payoutAmount: toBigInt(receipt.payout_amount).toString(),
      payoutKind: receipt.payout_kind, bonusLamports: toBigInt(receipt.bonus_lamports).toString(),
      bonusPaid: receipt.bonus_paid, settlementSource: receipt.settlement_source,
      audienceCorrect: toNumber(receipt.audience_correct_total), audiencePredictions: toNumber(receipt.audience_predictions),
    },
    houseAfter: {
      hasActive: houseAfter.has_active, activeEpisode: toBigInt(houseAfter.active_episode).toString(),
      lockedLiability: toBigInt(houseAfter.locked_liability).toString(), totalPaidOut: toBigInt(houseAfter.total_paid_out).toString(),
    },
    contestantErTokenBalanceReadable: contestantBalance,
    episodePostFinalize: contestantEr ? { phase: (contestantEr as any).phase } : null,
  };
  fs.mkdirSync(path.join(ROOT, "docs/evidence"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "docs/evidence/e2e-core.json"), JSON.stringify(evidence, null, 2) + "\n");
  log("SUCCESS. receipt", JSON.stringify(evidence.receipt), "houseAfter", JSON.stringify(evidence.houseAfter));
}
main().catch((e) => { console.error(e); process.exit(1); });
