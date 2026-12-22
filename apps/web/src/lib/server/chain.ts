import "server-only";
import fs from "node:fs";
import path from "node:path";
import { BorshAccountsCoder, BorshInstructionCoder, type Idl } from "@anchor-lang/core";
import BN from "bn.js";
import bs58 from "bs58";
import nacl from "tweetnacl";
import {
  ComputeBudgetProgram, Connection, Keypair, PublicKey, SystemProgram, TransactionInstruction, Transaction,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {
  delegateBufferPdaFromDelegatedAccountAndOwnerProgram, delegationMetadataPdaFromDelegatedAccount,
  delegationRecordPdaFromDelegatedAccount, deriveEphemeralAta, delegateEphemeralAtaIx, initEphemeralAtaIx,
  escrowPdaFromEscrowAuthority, permissionPdaFromAccount, getAuthToken, DELEGATION_PROGRAM_ID,
  EPHEMERAL_VAULT_ID, MAGIC_PROGRAM_ID, PERMISSION_PROGRAM_ID,
} from "@magicblock-labs/ephemeral-rollups-sdk";
import idlJson from "../../data/banker-idl.json" with { type: "json" };
import devnetJson from "../../data/devnet.json" with { type: "json" };
import proofsJson from "../../data/proofs.json" with { type: "json" };

// Remove accidental import alias if TS tooling complains: keep imports explicit and clean.
export const idl = idlJson as unknown as Idl;
export const PROGRAM_ID = new PublicKey(idl.address);
export const BASE_RPC = process.env.SOLANA_RPC_ENDPOINT || "https://rpc.magicblock.app/devnet";
export const TEE_ENDPOINT = process.env.TEE_ENDPOINT || "https://devnet-tee.magicblock.app";
export const TEE_VALIDATOR = new PublicKey("MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo");
export const SOL_USD_FEED = new PublicKey("ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu");
export const VRF_ER_QUEUE = new PublicKey("5hBR571xnXppuCPveTrctfTU7tJLSN94nq7kv7FRK5Tc");
export const VRF_PROGRAM_ID = new PublicKey("Vrf1RNUjXmQGjmQrQLvJHs9SNkvDJEsRVFPkfSQUwGz");
export const FACTOR_BPS = [6000, 7200, 8200, 9000, 9600];
export const CASES = [
  { asset_idx: 0, qty_lamports: 35_000_000, cap_micro: 5_000_000 },
  { asset_idx: 0, qty_lamports: 55_000_000, cap_micro: 8_000_000 },
  { asset_idx: 0, qty_lamports: 85_000_000, cap_micro: 12_000_000 },
  { asset_idx: 0, qty_lamports: 115_000_000, cap_micro: 16_000_000 },
  { asset_idx: 0, qty_lamports: 180_000_000, cap_micro: 24_000_000 },
  { asset_idx: 0, qty_lamports: 260_000_000, cap_micro: 35_000_000 },
] as const;

export interface DevnetConfig {
  programId: string; authority: string; mint: string; house: string; bonusVault: string;
  houseVault: string; houseVaultEata: string; actionAuthority: string; actionEscrow: string;
  usdcDecimals: number; capsMicro: number; setupAt?: string; setupSignatures?: Record<string, string>;
}
export const CONFIG = devnetJson as unknown as DevnetConfig;

export const housePda = () => PublicKey.findProgramAddressSync([Buffer.from("house")], PROGRAM_ID)[0];
export const bonusPda = () => PublicKey.findProgramAddressSync([Buffer.from("bonus")], PROGRAM_ID)[0];
export const actionAuthorityPda = () => PublicKey.findProgramAddressSync([Buffer.from("action-auth")], PROGRAM_ID)[0];
export const actionEscrowPda = () => escrowPdaFromEscrowAuthority(actionAuthorityPda(), 255);
export const episodePda = (id: bigint | number) => pda(["episode", u64(id).toArrayLike(Buffer, "le", 8)]);
export const casebookPda = (id: bigint | number) => pda(["casebook", u64(id).toArrayLike(Buffer, "le", 8)]);
export const predictionPda = (id: bigint | number) => pda(["prediction", u64(id).toArrayLike(Buffer, "le", 8)]);
export const receiptPda = (id: bigint | number) => pda(["receipt", u64(id).toArrayLike(Buffer, "le", 8)]);
export const permissionPda = (account: PublicKey) => permissionPdaFromAccount(account);
export const ata = (owner: PublicKey, mint: PublicKey) => PublicKey.findProgramAddressSync([owner.toBuffer(), new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA").toBuffer(), mint.toBuffer()], new PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"))[0];
export const u64 = (value: number | bigint) => new BN(value.toString());
const pda = (seeds: (string | Buffer)[]) => PublicKey.findProgramAddressSync(seeds.map((s) => (typeof s === "string" ? Buffer.from(s) : s)), PROGRAM_ID)[0];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const toBigInt = (v: any): bigint => (v instanceof BN ? BigInt(v.toString()) : typeof v === "bigint" ? v : BigInt(v));

export function loadAdmin(): Keypair {
  const json = process.env.ADMIN_KEYPAIR_JSON;
  if (json) return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(json)));
  const p = process.env.ADMIN_KEYPAIR_PATH || "/home/arch-nitro/.config/solana/id.json";
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ p, "utf8"))));
}
export function loadFaucet(): Keypair | null {
  const json = process.env.FAUCET_KEYPAIR_JSON;
  if (json) return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(json)));
  const p = process.env.FAUCET_KEYPAIR_PATH || path.resolve(process.cwd(), "../../.keys/faucet.json");
  for (const c of [p, path.resolve(process.cwd(), ".keys/faucet.json"), "/home/arch-nitro/magicblock-blitz-v11/.keys/faucet.json"]) {
    if (fs.existsSync(/*turbopackIgnore: true*/ c)) return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ c, "utf8"))));
  }
  return null;
}

const baseConn = new Connection(BASE_RPC, "confirmed");
let adminErPromise: Promise<Connection> | null = null;
export async function erAdmin(): Promise<Connection> {
  if (adminErPromise) { try { return await adminErPromise; } catch { adminErPromise = null; } }
  adminErPromise = erConnection(loadAdmin());
  return adminErPromise;
}
export async function erConnection(kp: Keypair): Promise<Connection> {
  const res = await getAuthToken(TEE_ENDPOINT, kp.publicKey, async (msg) => nacl.sign.detached(msg, kp.secretKey));
  return new Connection(`${TEE_ENDPOINT}?token=${res.token}`, "confirmed");
}

export function buildInstruction(name: string, accounts: Record<string, PublicKey | undefined>, args: Record<string, unknown> = {}) {
  const def = idl.instructions.find((ix) => ix.name === name);
  if (!def) throw new Error(`Missing instruction ${name}`);
  const keys = def.accounts.map((acc) => {
    if ("accounts" in acc) throw new Error("nested accounts unsupported");
    const pk = accounts[acc.name] ?? (acc.address ? new PublicKey(acc.address) : undefined);
    if (!pk) throw new Error(`Missing account ${acc.name} for ${name}`);
    return { pubkey: pk, isSigner: Boolean(acc.signer), isWritable: Boolean(acc.writable) };
  });
  return new TransactionInstruction({ programId: PROGRAM_ID, keys, data: new BorshInstructionCoder(idl).encode(name, args) });
}

export async function sendTx(ixs: TransactionInstruction[], signers: Keypair[], label = "tx") {
  let { blockhash, lastValidBlockHeight } = await baseConn.getLatestBlockhash("confirmed");
  const tx = new Transaction({ feePayer: signers[0].publicKey }).add(...ixs);
  tx.recentBlockhash = blockhash; tx.lastValidBlockHeight = lastValidBlockHeight; tx.sign(...signers);
  let sig: string;
  try { sig = await baseConn.sendRawTransaction(tx.serialize(), { skipPreflight: false, preflightCommitment: "confirmed", maxRetries: 5 }); }
  catch {
    const fresh = await baseConn.getLatestBlockhash("confirmed");
    tx.recentBlockhash = fresh.blockhash; tx.lastValidBlockHeight = fresh.lastValidBlockHeight; tx.sign(...signers);
    sig = await baseConn.sendRawTransaction(tx.serialize(), { skipPreflight: false, preflightCommitment: "confirmed", maxRetries: 5 });
  }
  for (let i = 0; i < 300; i++) {
    const st = (await baseConn.getSignatureStatuses([sig])).value[0];
    if (st?.err) throw new Error(`${label}: ${JSON.stringify(st.err)} sig=${sig}`);
    if (st?.confirmationStatus === "confirmed" || st?.confirmationStatus === "finalized") return sig;
    await sleep(200);
  }
  throw new Error(`${label} not confirmed: ${sig}`);
}

const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
export async function sendEr(conn: Connection, ixs: TransactionInstruction[], signer: Keypair, label = "er-tx") {
  const { blockhash } = await conn.getLatestBlockhash("confirmed");
  const memo = new TransactionInstruction({ programId: MEMO_PROGRAM, keys: [], data: Buffer.from(`${label}:${Math.random().toString(36).slice(2, 10)}`) });
  const tx = new Transaction({ feePayer: signer.publicKey }).add(...ixs, memo);
  tx.recentBlockhash = blockhash; tx.sign(signer);
  const sig = bs58.encode(tx.signature!);
  await conn.sendRawTransaction(tx.serialize(), { skipPreflight: true, maxRetries: 0 });
  for (let i = 0; i < 240; i++) {
    const st = (await conn.getSignatureStatuses([sig])).value[0];
    if (st?.err) throw new Error(`${label}: ${JSON.stringify(st.err)} sig=${sig}`);
    if (st?.confirmationStatus === "confirmed" || st?.confirmationStatus === "finalized") return sig;
    await sleep(150);
  }
  throw new Error(`${label} not confirmed: ${sig}`);
}

export function decodeAccount(name: string, data: Buffer): any {
  return new BorshAccountsCoder(idl).decode(name, data);
}
export async function readAccount(conn: Connection, name: string, key: PublicKey): Promise<any | null> {
  const ai = await conn.getAccountInfo(key, "confirmed");
  return ai ? decodeAccount(name, ai.data) : null;
}

export interface PublicEpisode {
  episodeId: string; contestant: string; luckyCase: number; phase: number; permissionsReady: boolean;
  remainingMask: number; revealedMask: number; offerCount: number; offerAmount: number; offerEv: number;
  offerFactorBps: number; offerCreatedTs: number; deadlineTs: number; vrfNonce: number; vrfPending: boolean;
  liabilityLocked: number; payoutAmount: number; payoutKind: number; payoutPaid: boolean; finalizedTs: number;
  abortReason: number; audiencePredicted: number[]; audienceCorrect: number[]; audienceCorrectTotal: number;
  predictionResults: number[]; roundResolvedMask: number; seatOwners: string[]; revealedCases: { index: number; revealed: boolean; qtyLamports: number; capMicro: number; valueMicro: number }[];
  mint: string; houseVault: string; createdTs: number;
}
export function normalizeEpisode(raw: any): PublicEpisode {
  return {
    episodeId: toBigInt(raw.episode_id).toString(), contestant: raw.contestant.toBase58(), luckyCase: raw.lucky_case,
    phase: raw.phase, permissionsReady: Boolean(raw.permissions_ready), remainingMask: raw.remaining_mask,
    revealedMask: raw.revealed_mask, offerCount: raw.offer_count, offerAmount: Number(toBigInt(raw.offer_amount)),
    offerEv: Number(toBigInt(raw.offer_ev)), offerFactorBps: raw.offer_factor_bps,
    offerCreatedTs: Number(toBigInt(raw.offer_created_ts)), deadlineTs: Number(toBigInt(raw.decision_deadline_ts)),
    vrfNonce: Number(toBigInt(raw.vrf_nonce)), vrfPending: Boolean(raw.vrf_pending),
    liabilityLocked: Number(toBigInt(raw.liability_locked)), payoutAmount: Number(toBigInt(raw.payout_amount)),
    payoutKind: raw.payout_kind, payoutPaid: Boolean(raw.payout_paid), finalizedTs: Number(toBigInt(raw.finalized_ts)),
    abortReason: raw.abort_reason, audiencePredicted: Array.from(raw.audience_predicted).map(Number),
    audienceCorrect: Array.from(raw.audience_correct).map(Number), audienceCorrectTotal: Number(raw.audience_correct_total),
    predictionResults: Array.from(raw.prediction_results).map(Number), roundResolvedMask: raw.round_resolved_mask,
    seatOwners: Array.from(raw.seat_owners).map((k: any) => k.toBase58()),
    revealedCases: Array.from(raw.revealed_cases).map((c: any, index: number) => ({ index, revealed: Boolean(c.revealed), qtyLamports: Number(toBigInt(c.qty_lamports)), capMicro: Number(toBigInt(c.cap_micro)), valueMicro: Number(toBigInt(c.value_micro)) })),
    mint: raw.mint.toBase58(), houseVault: raw.house_vault.toBase58(), createdTs: Number(toBigInt(raw.created_ts)),
  };
}

export interface PublicReceipt {
  episodeId: string; contestant: string; outcome: number; payoutAmount: number; payoutKind: number; luckyCase: number;
  revealedMask: number; offerCount: number; finalOfferAmount: number; audiencePredictions: number;
  audienceCorrectTotal: number; bonusLamports: number; bonusPaid: boolean; settlementSource: number; abortReason: number; settledTs: number;
}
export function normalizeReceipt(raw: any): PublicReceipt {
  return {
    episodeId: toBigInt(raw.episode_id).toString(), contestant: raw.contestant.toBase58(), outcome: raw.outcome,
    payoutAmount: Number(toBigInt(raw.payout_amount)), payoutKind: raw.payout_kind, luckyCase: raw.lucky_case,
    revealedMask: raw.revealed_mask, offerCount: raw.offer_count, finalOfferAmount: Number(toBigInt(raw.final_offer_amount)),
    audiencePredictions: Number(raw.audience_predictions), audienceCorrectTotal: Number(raw.audience_correct_total),
    bonusLamports: Number(toBigInt(raw.bonus_lamports)), bonusPaid: Boolean(raw.bonus_paid), settlementSource: raw.settlement_source,
    abortReason: raw.abort_reason, settledTs: Number(toBigInt(raw.settled_ts)),
  };
}

export async function getHouseView() {
  const base = await baseConn.getAccountInfo(housePda(), "confirmed");
  const h = decodeAccount("House", base!.data);
  return {
    nextEpisodeId: Number(toBigInt(h.next_episode_id)), activeEpisode: Number(toBigInt(h.active_episode)),
    hasActive: Boolean(h.has_active), lockedLiability: Number(toBigInt(h.locked_liability)),
    totalOpened: Number(toBigInt(h.total_opened)), totalPaidOut: Number(toBigInt(h.total_paid_out)),
    totalAborted: Number(toBigInt(h.total_aborted)), authority: h.authority.toBase58(),
  };
}

const sigStore = () => { const g = globalThis as any; g.__bankerSigs ??= {}; return g.__bankerSigs as Record<string, Record<string, string>>; };
const staticSigStore: Record<string, Record<string, string>> = {
  "7": {
    ...Object.fromEntries((proofsJson as any).base.map((b: any) => [b.key, b.sig])),
    ...Object.fromEntries((proofsJson as any).er.map((e: any) => [e.key, e.sig])),
  },
};
function rememberSigs(id: string, sigs: Record<string, string>) { const st = sigStore(); st[id] = { ...(st[id] || {}), ...sigs }; }
async function readEpisodeRawAny(id: bigint | number) {
  let erErr: unknown = null;
  try {
    const er = await erAdmin();
    const raw = await readAccount(er, "Episode", episodePda(id));
    if (raw) return raw;
  } catch (e) { erErr = e; }
  // Only fall back to base for accounts that have been undelegated back to this
  // program (Magic Actions / commit+undelegate); delegated accounts keep stale base data.
  const ai = await baseConn.getAccountInfo(episodePda(id), "confirmed").catch(() => null);
  if (ai && ai.owner.equals(PROGRAM_ID)) return decodeAccount("Episode", ai.data);
  if (erErr) throw erErr;
  return null;
}
export async function readEpisodeView(id: bigint | number) {
  const raw = await readEpisodeRawAny(id);
  if (!raw) return null;
  const episode = normalizeEpisode(raw);
  const receipt = await readAccount(baseConn, "EpisodeReceipt", receiptPda(id)).catch(() => null);
  return { episode, receipt: receipt ? normalizeReceipt(receipt) : null, sigs: { ...(staticSigStore[String(id)] || {}), ...(sigStore()[String(id)] || {}) } };
}

async function ensureContestantCustody(admin: Keypair, mint: PublicKey, contestant: PublicKey) {
  const cAta = ata(contestant, mint);
  const eata = deriveEphemeralAta(contestant, mint)[0];
  const eataInfo = await baseConn.getAccountInfo(eata, "confirmed");
  const ixs: TransactionInstruction[] = [createAssociatedTokenAccountIdempotentInstruction(admin.publicKey, cAta, contestant, mint)];
  if (!eataInfo) {
    ixs.push(initEphemeralAtaIx(eata, contestant, mint, admin.publicKey), delegateEphemeralAtaIx(admin.publicKey, eata, TEE_VALIDATOR));
  }
  if (ixs.length > 1) await sendTx(ixs, [admin], "contestant custody");
  return cAta;
}

let lastSetupSigs: Record<string, string> = {};
export async function createEpisode(contestant: PublicKey, luckyCase: number) {
  if (!Number.isInteger(luckyCase) || luckyCase < 0 || luckyCase > 5) throw new Error("luckyCase must be 0–5");
  const admin = loadAdmin();
  const house = housePda();
  const houseView = await getHouseView();
  if (houseView.hasActive) throw Object.assign(new Error(`An episode is already live (#${houseView.activeEpisode}). Wait for it to finish.`), { status: 409 });
  const episodeId = BigInt(houseView.nextEpisodeId);
  const mint = new PublicKey(CONFIG.mint);
  const sigs: Record<string, string> = {};
  await ensureContestantCustody(admin, mint, contestant);
  const ep = episodePda(episodeId), cb = casebookPda(episodeId), pb = predictionPda(episodeId), rc = receiptPda(episodeId);

  sigs.open = await sendTx([buildInstruction("open_episode", {
    authority: admin.publicKey, house, episode: ep, case_book: cb, prediction_box: pb, receipt: rc, system_program: SystemProgram.programId,
  }, { episode_id: u64(episodeId), contestant, lucky_case: luckyCase, cases: CASES.map((c) => ({ asset_idx: c.asset_idx, qty_lamports: u64(c.qty_lamports), cap_micro: u64(c.cap_micro) })) })], [admin], "open episode");

  const db = { authority: admin.publicKey, house, validator: TEE_VALIDATOR, owner_program: PROGRAM_ID, delegation_program: DELEGATION_PROGRAM_ID, system_program: SystemProgram.programId };
  sigs.delegateEpisode = await sendTx([buildInstruction("delegate_episode", {
    ...db, episode: ep, buffer_episode: delegateBufferPdaFromDelegatedAccountAndOwnerProgram(ep, PROGRAM_ID), delegation_record_episode: delegationRecordPdaFromDelegatedAccount(ep), delegation_metadata_episode: delegationMetadataPdaFromDelegatedAccount(ep),
  }, { episode_id: u64(episodeId) })], [admin], "delegate episode");
  sigs.delegateCaseBook = await sendTx([buildInstruction("delegate_case_book", {
    ...db, case_book: cb, buffer_case_book: delegateBufferPdaFromDelegatedAccountAndOwnerProgram(cb, PROGRAM_ID), delegation_record_case_book: delegationRecordPdaFromDelegatedAccount(cb), delegation_metadata_case_book: delegationMetadataPdaFromDelegatedAccount(cb),
  }, { episode_id: u64(episodeId) })], [admin], "delegate casebook");
  sigs.delegatePredictionBox = await sendTx([buildInstruction("delegate_prediction_box", {
    ...db, prediction_box: pb, buffer_prediction_box: delegateBufferPdaFromDelegatedAccountAndOwnerProgram(pb, PROGRAM_ID), delegation_record_prediction_box: delegationRecordPdaFromDelegatedAccount(pb), delegation_metadata_prediction_box: delegationMetadataPdaFromDelegatedAccount(pb),
  }, { episode_id: u64(episodeId) })], [admin], "delegate prediction box");
  await sleep(2500);

  const er = await erAdmin();
  // activate (retry while ER copies settle)
  let activated = false, lastErr: any;
  for (let i = 0; i < 12; i++) {
    try {
      sigs.activate = await sendEr(er, [buildInstruction("activate_episode", { payer: admin.publicKey, episode: ep, vault_token: ata(house, mint) })], admin, "activate-episode");
      activated = true; break;
    } catch (e) { lastErr = e; await sleep(1500); }
  }
  if (!activated) throw lastErr;
  sigs.initPermissions = await sendEr(er, [
    ComputeBudgetProgram.setComputeUnitLimit({ units: 700_000 }),
    buildInstruction("init_permissions", {
      payer: admin.publicKey, episode: ep, case_book: cb, prediction_box: pb,
      case_permission: permissionPda(cb), pred_permission: permissionPda(pb),
      ephemeral_vault: EPHEMERAL_VAULT_ID, magic_program: MAGIC_PROGRAM_ID, permission_program: PERMISSION_PROGRAM_ID,
    }),
  ], admin, "init-permissions");
  const programIdentity = PublicKey.findProgramAddressSync([Buffer.from("identity")], PROGRAM_ID)[0];
  sigs.startShow = await sendEr(er, [buildInstruction("start_show", {
    payer: admin.publicKey, episode: ep, case_book: cb, oracle_queue: VRF_ER_QUEUE,
    program_identity: programIdentity, vrf_program: VRF_PROGRAM_ID,
    slot_hashes: new PublicKey("SysvarS1otHashes111111111111111111111111111"), system_program: SystemProgram.programId,
  }, { client_seed: Math.floor(Math.random() * 251) })], admin, "start-show");
  lastSetupSigs = sigs;
  rememberSigs(episodeId.toString(), sigs);
  return { episodeId: episodeId.toString(), contestant: contestant.toBase58(), luckyCase, sigs, config: { programId: PROGRAM_ID.toBase58(), mint: CONFIG.mint, houseVault: CONFIG.houseVault } };
}

export async function advanceEpisode(id: bigint | number) {
  const admin = loadAdmin();
  const er = await erAdmin();
  const raw = await readAccount(er, "Episode", episodePda(id));
  if (!raw) throw new Error("Episode not found");
  const ep = normalizeEpisode(raw);
  const sigs: Record<string, string> = {};
  if (ep.phase === 3 || ep.phase === 4) {
    // VRF pending (3) or OfferPending (4); only make an offer once dealt (phase 4)
    if (ep.phase === 4) {
      sigs.makeOffer = await sendEr(er, [buildInstruction("make_offer", {
        payer: admin.publicKey, episode: episodePda(id), case_book: casebookPda(id), price_update: SOL_USD_FEED,
      })], admin, "make-offer");
    }
  } else if (ep.phase === 5 && Date.now() / 1000 > ep.deadlineTs + 1) {
    sigs.clientTick = await sendEr(er, [buildInstruction("client_tick", {
      payer: admin.publicKey, episode: episodePda(id), case_book: casebookPda(id), prediction_box: predictionPda(id), price_update: SOL_USD_FEED,
    })], admin, "client-tick");
    const raw2 = await readAccount(er, "Episode", episodePda(id));
    const ep2 = normalizeEpisode(raw2);
    if (ep2.phase === 4) {
      sigs.makeOffer = await sendEr(er, [buildInstruction("make_offer", {
        payer: admin.publicKey, episode: episodePda(id), case_book: casebookPda(id), price_update: SOL_USD_FEED,
      })], admin, "make-offer-after-tick");
    }
  }
  rememberSigs(String(id), sigs);
  return { sigs };
}

export async function finalizeEpisode(id: bigint | number) {
  const admin = loadAdmin();
  const er = await erAdmin();
  const cfg = CONFIG;
  const mint = new PublicKey(cfg.mint);
  const sigs: Record<string, string> = {};
  let raw = await readEpisodeRawAny(id);
  if (!raw) throw new Error("Episode not found");
  let ep = normalizeEpisode(raw);
  let receipt: PublicReceipt | null = null;
  if (ep.phase === 7 || ep.phase === 8) {
    sigs.finalize = await sendEr(er, [
      ComputeBudgetProgram.setComputeUnitLimit({ units: 1_400_000 }),
      buildInstruction("finalize", {
        payer: admin.publicKey, episode: episodePda(id), case_book: casebookPda(id), prediction_box: predictionPda(id),
        vault_token: new PublicKey(cfg.houseVault), contestant_token: ata(new PublicKey(ep.contestant), mint),
        token_program: TOKEN_PROGRAM_ID, house: housePda(), case_permission: permissionPda(casebookPda(id)),
        pred_permission: permissionPda(predictionPda(id)), ephemeral_vault: EPHEMERAL_VAULT_ID,
        permission_program: PERMISSION_PROGRAM_ID, action_authority: actionAuthorityPda(), program_id: PROGRAM_ID,
      }),
    ], admin, "finalize");
    // finalize schedules commit+undelegate with a post-undelegate Magic Action that
    // writes the base receipt and pays the champion bonus. Wait for the base effect
    // before deciding whether the admin fallback is needed.
    for (let i = 0; i < 15; i++) {
      await sleep(1000);
      const r = await readAccount(baseConn, "EpisodeReceipt", receiptPda(id)).catch(() => null);
      if (r && normalizeReceipt(r).outcome !== 0) { receipt = normalizeReceipt(r); break; }
    }
    const rawNow = await readEpisodeRawAny(id).catch(() => null);
    if (rawNow) { raw = rawNow; ep = normalizeEpisode(rawNow); }
  }
  if (ep.phase !== 10) throw new Error(`Episode not finalized on ER (phase ${ep.phase})`);
  if (!receipt) {
    const r0 = await readAccount(baseConn, "EpisodeReceipt", receiptPda(id));
    receipt = r0 ? normalizeReceipt(r0) : null;
  }
  if (!receipt || receipt.outcome === 0) {
    const houseView = await getHouseView();
    if (!houseView.hasActive || houseView.activeEpisode !== Number(id)) {
      // Might already have been settled; re-read
      const r1 = await readAccount(baseConn, "EpisodeReceipt", receiptPda(id));
      if (r1 && normalizeReceipt(r1).outcome !== 0) { rememberSigs(String(id), sigs); return { sigs, episode: ep, receipt: normalizeReceipt(r1) }; }
      throw new Error("House is not on this episode; cannot settle");
    }
    const args = {
      episode_id: u64(id), outcome: ep.payoutKind === 1 ? 1 : 2, payout_amount: u64(ep.payoutAmount),
      payout_kind: ep.payoutKind, lucky_case: ep.luckyCase, revealed_mask: ep.revealedMask,
      offer_count: ep.offerCount, final_offer_amount: u64(ep.offerAmount), vrf_nonce: u64(ep.vrfNonce),
      audience_predictions: ep.audiencePredicted.reduce((a, b) => a + b, 0), audience_correct_total: ep.audienceCorrectTotal,
      result_digest: Array.from(raw.deal_digest) as number[],
    };
    try {
      sigs.adminFinalize = await sendTx([buildInstruction("admin_finalize_episode", {
        authority: admin.publicKey, house: housePda(), bonus_vault: bonusPda(), receipt: receiptPda(id), contestant: new PublicKey(ep.contestant),
      }, { args })], [admin], "admin-finalize-episode");
      receipt = normalizeReceipt((await readAccount(baseConn, "EpisodeReceipt", receiptPda(id)))!);
    } catch (e) {
      // A delayed Magic Action may have settled the receipt first; re-read before failing.
      const r2 = await readAccount(baseConn, "EpisodeReceipt", receiptPda(id)).catch(() => null);
      if (r2 && normalizeReceipt(r2).outcome !== 0) receipt = normalizeReceipt(r2);
      else throw e;
    }
  }
  rememberSigs(String(id), sigs);
  return { sigs, episode: ep, receipt };
}

export async function latestEpisodeSummary() {
  const h = await getHouseView();
  const id = h.hasActive ? h.activeEpisode : Math.max(1, h.nextEpisodeId - 1);
  try {
    const v = await readEpisodeView(id);
    return { house: h, episodeId: id, ...v };
  } catch { return { house: h, episodeId: id, episode: null, receipt: null }; }
}

export async function faucetDrip(pubkey: PublicKey) {
  const faucet = loadFaucet();
  if (!faucet) throw new Error("Faucet key is not configured");
  const limits = globalThis as any;
  limits.__bankerFaucet ??= new Map<string, number>();
  limits.__bankerFaucetInflight ??= new Map<string, Promise<any>>();
  const seen: Map<string, number> = limits.__bankerFaucet;
  const inflight: Map<string, Promise<any>> = limits.__bankerFaucetInflight;
  const key = pubkey.toBase58();
  if (inflight.has(key)) return inflight.get(key);
  if (Date.now() - (seen.get(key) ?? 0) < 60 * 60 * 1000) throw Object.assign(new Error("Faucet already used for this wallet in the last hour."), { status: 429 });
  if (seen.size > 400) throw Object.assign(new Error("Faucet daily cap reached."), { status: 429 });
  const task = (async () => {
    const bal = await baseConn.getBalance(faucet.publicKey, "confirmed");
    if (bal < 5_000_000) throw new Error("Faucet float is low");
    const prev: Promise<any> = limits.__bankerFaucetQueue ?? Promise.resolve();
    const send = prev.catch(() => {}).then(async () => {
      const sig = await sendTx([SystemProgram.transfer({ fromPubkey: faucet.publicKey, toPubkey: pubkey, lamports: 20_000_000 })], [faucet], "faucet drip");
      seen.set(key, Date.now());
      return sig;
    });
    limits.__bankerFaucetQueue = send.catch(() => {});
    const sig = await send;
    return { sig, lamports: 20_000_000, used: 0, message: "20M lamports (0.02 SOL) devnet sent" };
  })();
  inflight.set(key, task);
  try { return await task; } finally { inflight.delete(key); }
}

async function ensureBurnerFunded(pubkey: PublicKey) {
  const bal = await baseConn.getBalance(pubkey, "confirmed");
  if (bal >= 2_000_000) return;
  try { await faucetDrip(pubkey); } catch {
    const bal2 = await baseConn.getBalance(pubkey, "confirmed");
    if (bal2 < 1_000_000) throw Object.assign(new Error("Devnet faucet is busy preparing your burner. Retry in a moment."), { status: 503 });
  }
}

const EXPLORER_BASE = "https://explorer.solana.com";
export const explorerTx = (sig: string) => `${EXPLORER_BASE}/tx/${sig}?cluster=devnet`;
export const explorerAddr = (key: string | PublicKey) => `${EXPLORER_BASE}/address/${key.toString()}?cluster=devnet`;
export { lastSetupSigs };


// ---------- embedded burner sessions (server-held; HttpOnly cookie; devnet test value only) ----------
export function burnerFromCookie(value: string | undefined | null): Keypair | null {
  if (!value) return null;
  try { return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(Buffer.from(value, "base64").toString("utf8")))); } catch { return null; }
}
export function burnerCookie(kp: Keypair): string {
  return Buffer.from(JSON.stringify(Array.from(kp.secretKey))).toString("base64");
}
export async function ensureFaucetFor(pubkey: PublicKey) {
  try { return await faucetDrip(pubkey); } catch (e: any) { return { sig: null, error: e?.message || String(e), status: e?.status }; }
}

export async function contestantChoice(id: bigint | number, burner: Keypair, choice: number, caseIdx: number) {
  const er = await erAdmin();
  const raw = await readAccount(er, "Episode", episodePda(id));
  if (!raw) throw new Error("Episode not found");
  const ep = normalizeEpisode(raw);
  if (ep.contestant !== burner.publicKey.toBase58()) throw Object.assign(new Error("This seat belongs to another burner."), { status: 403 });
  await ensureBurnerFunded(burner.publicKey);
  const kpEr = await erConnection(burner);
  const sig = await sendEr(kpEr, [buildInstruction("contestant_choice", {
    contestant: burner.publicKey, episode: episodePda(id), case_book: casebookPda(id), prediction_box: predictionPda(id), price_update: SOL_USD_FEED,
  }, { choice, case_idx: caseIdx })], burner, choice === 1 ? "take-offer" : "open-case");
  return { sig, sigs: { [choice === 1 ? "take" : "open"]: sig } };
}

export async function predictFor(id: bigint | number, burner: Keypair, choice: number) {
  const er = await erAdmin();
  const raw = await readAccount(er, "Episode", episodePda(id));
  if (!raw) throw new Error("Episode not found");
  await ensureBurnerFunded(burner.publicKey);
  const kpEr = await erConnection(burner);
  const sig = await sendEr(kpEr, [buildInstruction("predict", {
    payer: burner.publicKey, episode: episodePda(id), prediction_box: predictionPda(id),
  }, { choice })], burner, "predict");
  const raw2 = await readAccount(er, "Episode", episodePda(id));
  const ep2 = normalizeEpisode(raw2);
  const seat = ep2.seatOwners.indexOf(burner.publicKey.toBase58());
  return { sig, sigs: { predict: sig }, seat, pubkey: burner.publicKey.toBase58() };
}

// ---------- live MagicBlock Router + Payments API probes (public reads only) ----------
export const ROUTER_ENDPOINT = process.env.MAGIC_ROUTER_ENDPOINT || "https://devnet-router.magicblock.app/";
export const PAYMENTS_API = process.env.PAYMENTS_API_ENDPOINT || "https://payments.magicblock.app";

export interface RouterRoute { identity: string; fqdn: string; baseFee?: number; blockTimeMs?: number; countryCode?: string }
export async function readRouterStatus(account: PublicKey = housePda()) {
  const post = async (method: string, params: unknown[]) => {
    const r = await fetch(ROUTER_ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: AbortSignal.timeout(8000), cache: "no-store" });
    return r.json() as Promise<any>;
  };
  const [routesRes, delegationRes] = await Promise.all([post("getRoutes", []), post("getDelegationStatus", [account.toBase58()])]);
  const routes = Array.isArray(routesRes?.result) ? (routesRes.result as RouterRoute[]) : [];
  return {
    endpoint: ROUTER_ENDPOINT,
    account: account.toBase58(),
    routes,
    delegation: delegationRes?.result ?? delegationRes?.error ?? null,
    checkedAt: new Date().toISOString(),
  };
}

export async function readPaymentsApiStatus(address: PublicKey = housePda()) {
  const [health, balance] = await Promise.all([
    fetch(`${PAYMENTS_API}/health`, { signal: AbortSignal.timeout(8000), cache: "no-store" }).then((r) => r.json()).catch((e) => ({ error: String(e?.message || e) })),
    fetch(`${PAYMENTS_API}/v1/spl/balance?address=${address.toBase58()}&mint=${CONFIG.mint}&cluster=devnet-private`, { signal: AbortSignal.timeout(8000), cache: "no-store" }).then((r) => r.json()).catch((e) => ({ error: String(e?.message || e) })),
  ]);
  return { api: PAYMENTS_API, health, balance, cluster: "devnet-private", checkedAt: new Date().toISOString() };
}
