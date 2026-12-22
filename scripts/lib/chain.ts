import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BorshAccountsCoder, BorshInstructionCoder, type Idl } from "@anchor-lang/core";
import BN from "bn.js";
import {
  Connection,
  Keypair,
  PublicKey,
  SYSVAR_SLOT_HASHES_PUBKEY,
  SystemProgram,
  TransactionInstruction,
  type AccountMeta,
} from "@solana/web3.js";
import {
  DELEGATION_PROGRAM_ID,
  EPHEMERAL_VAULT_ID,
  MAGIC_PROGRAM_ID,
  PERMISSION_PROGRAM_ID,
  PERMISSION_SEED,
  delegateBufferPdaFromDelegatedAccountAndOwnerProgram,
  delegationMetadataPdaFromDelegatedAccount,
  delegationRecordPdaFromDelegatedAccount,
  escrowPdaFromEscrowAuthority,
  permissionPdaFromAccount,
} from "@magicblock-labs/ephemeral-rollups-sdk";
import idlJson from "../../target/idl/banker.json" with { type: "json" };
export { EPHEMERAL_VAULT_ID, MAGIC_PROGRAM_ID, PERMISSION_PROGRAM_ID, DELEGATION_PROGRAM_ID } from "@magicblock-labs/ephemeral-rollups-sdk";
import bs58 from "bs58";
import nacl from "tweetnacl";
import { ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const idl = idlJson as unknown as Idl;
export const PROGRAM_ID = new PublicKey(idl.address);
export const BASE_RPC = "https://rpc.magicblock.app/devnet";
export const FALLBACK_RPC = "https://api.devnet.solana.com";
export const ROUTER_RPC = "https://devnet-router.magicblock.app/";
export const TEE_ENDPOINT = "https://devnet-tee.magicblock.app";
export const TEE_VALIDATOR = new PublicKey("MTEWGuqxUpYZGFJQcp8tLN7x5v9BSeoFHYWQQ3n3xzo");
export const SOL_USD_FEED = new PublicKey("ENYwebBThHzmzwPLAQvCucUTsjyfBSZdD9ViXksS4jPu");
export const PRICING_ORACLE_PROGRAM_ID = new PublicKey("PriCems5tHihc6UDXDjzjeawomAwBduWMGAi8ZUjppd");
export const VRF_PROGRAM_ID = new PublicKey("Vrf1RNUjXmQGjmQrQLvJHs9SNkvDJEsRVFPkfSQUwGz");
export const VRF_ER_QUEUE = new PublicKey("5hBR571xnXppuCPveTrctfTU7tJLSN94nq7kv7FRK5Tc");
export const BONUS_LAMPORTS = 50_000_000; // 0.05 devnet SOL
export const FACTOR_BPS = [6000, 7200, 8200, 9000, 9600];
export const ORACLE_MAX_AGE = 60n;
export const MIN_PRICE_RAW = 1_000_000_000n; // $10
export const MAX_PRICE_RAW = 100_000_000_000n; // $1000
export const CASES = [
  { asset_idx: 0, qty_lamports: 35_000_000, cap_micro: 5_000_000 }, // small  ~0.035 SOL / $5 cap
  { asset_idx: 0, qty_lamports: 55_000_000, cap_micro: 8_000_000 }, // small
  { asset_idx: 0, qty_lamports: 85_000_000, cap_micro: 12_000_000 }, // medium
  { asset_idx: 0, qty_lamports: 115_000_000, cap_micro: 16_000_000 }, // medium
  { asset_idx: 0, qty_lamports: 180_000_000, cap_micro: 24_000_000 }, // large
  { asset_idx: 0, qty_lamports: 260_000_000, cap_micro: 35_000_000 }, // jackpot
] as const;
export const CONFIG_PATH = path.join(ROOT, "config", "devnet.json");

export interface DevnetConfig {
  programId: string;
  authority: string;
  mint: string;
  house: string;
  bonusVault: string;
  houseVault: string;
  houseVaultEata: string;
  actionAuthority: string;
  actionEscrow: string;
  usdcDecimals: number;
  capsMicro: number;
  setupAt?: string;
  setupSignatures?: Record<string, string>;
}

export function loadConfig(): DevnetConfig {
  return JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")) as DevnetConfig;
}
export function saveConfig(cfg: DevnetConfig) {
  fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
  fs.writeFileSync(CONFIG_PATH, `${JSON.stringify(cfg, null, 2)}\n`);
}

export const housePda = () => PublicKey.findProgramAddressSync([Buffer.from("house")], PROGRAM_ID)[0];
export const bonusPda = () => PublicKey.findProgramAddressSync([Buffer.from("bonus")], PROGRAM_ID)[0];
export const actionAuthorityPda = () => PublicKey.findProgramAddressSync([Buffer.from("action-auth")], PROGRAM_ID)[0];
export const actionEscrowPda = () => escrowPdaFromEscrowAuthority(actionAuthorityPda(), 255);
export const episodePda = (id: bigint | number) => PublicKey.findProgramAddressSync([Buffer.from("episode"), u64(id).toArrayLike(Buffer, "le", 8)], PROGRAM_ID)[0];
export const casebookPda = (id: bigint | number) => PublicKey.findProgramAddressSync([Buffer.from("casebook"), u64(id).toArrayLike(Buffer, "le", 8)], PROGRAM_ID)[0];
export const predictionPda = (id: bigint | number) => PublicKey.findProgramAddressSync([Buffer.from("prediction"), u64(id).toArrayLike(Buffer, "le", 8)], PROGRAM_ID)[0];
export const receiptPda = (id: bigint | number) => PublicKey.findProgramAddressSync([Buffer.from("receipt"), u64(id).toArrayLike(Buffer, "le", 8)], PROGRAM_ID)[0];
export const permissionPda = (account: PublicKey) => permissionPdaFromAccount(account);
export const ata = (owner: PublicKey, mint: PublicKey) => getAssociatedTokenAddressSync(mint, owner, true);
export const u64 = (value: number | bigint) => new BN(value.toString());
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function loadAdmin(): Keypair {
  const p = process.env.ADMIN_KEYPAIR_PATH || "/home/arch-nitro/.config/solana/id.json";
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(p, "utf8"))));
}
export function loadFaucet(): Keypair {
  const p = process.env.FAUCET_KEYPAIR_PATH || path.join(ROOT, ".keys/faucet.json");
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(p, "utf8"))));
}
export function makeConnections() {
  const base = new Connection(BASE_RPC, "confirmed");
  return { base, fallback: new Connection(FALLBACK_RPC, "confirmed") };
}
export async function erConnection(pubkey: PublicKey, signer: Keypair): Promise<Connection> {
  const { getAuthToken } = await import("@magicblock-labs/ephemeral-rollups-sdk");
  const token = await getAuthToken(TEE_ENDPOINT, pubkey, async (msg) => nacl.sign.detached(msg, signer.secretKey));
  return new Connection(`${TEE_ENDPOINT}?token=${token.token}`, "confirmed");
}

export type InstructionName =
  | "init_house" | "open_episode" | "delegate_episode" | "delegate_case_book" | "delegate_prediction_box"
  | "activate_episode" | "init_permissions" | "start_show" | "deal_callback" | "make_offer" | "predict"
  | "contestant_choice" | "client_tick" | "finalize" | "abort_show" | "fund_house_vault"
  | "record_episode" | "settle_receipt" | "abort_refund";

/** IDL-driven instruction builder; supplies fixed addresses where IDL has them, uses explicit map for PDAs. */
export function buildInstruction(
  name: InstructionName,
  accounts: Record<string, PublicKey | undefined>,
  args: Record<string, unknown> = {},
  remaining: AccountMeta[] = [],
) {
  const def = idl.instructions.find((ix) => ix.name === name);
  if (!def) throw new Error(`Missing instruction ${name}`);
  const keys = def.accounts.map((acc) => {
    if ("accounts" in acc) throw new Error(`Nested account ${name}`);
    const explicit = accounts[acc.name];
    const fixed = acc.address ? new PublicKey(acc.address) : undefined;
    const pubkey = explicit ?? fixed;
    if (!pubkey) throw new Error(`Missing account ${acc.name} for ${name}`);
    return { pubkey, isSigner: Boolean(acc.signer), isWritable: Boolean(acc.writable) };
  });
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: [...keys, ...remaining],
    data: new BorshInstructionCoder(idl).encode(name, args),
  });
}

export function baseAccounts(actor = loadAdmin().publicKey) {
  const cfg = loadConfigSafe();
  const house = housePda();
  return {
    authority: actor,
    payer: actor,
    contestant: actor,
    house,
    bonus_vault: bonusPda(),
    episode: undefined as PublicKey | undefined,
    case_book: undefined as PublicKey | undefined,
    prediction_box: undefined as PublicKey | undefined,
    receipt: undefined as PublicKey | undefined,
    vault_token: cfg ? new PublicKey(cfg.houseVault) : undefined,
    from_token: cfg ? ata(actor, new PublicKey(cfg.mint)) : undefined,
    house_vault: cfg ? new PublicKey(cfg.houseVault) : undefined,
    token_program: TOKEN_PROGRAM_ID,
    system_program: SystemProgram.programId,
    action_authority: actionAuthorityPda(),
    action_escrow: actionEscrowPda(),
    validator: TEE_VALIDATOR,
  };
}

export function loadConfigSafe(): DevnetConfig | null {
  try { return loadConfig(); } catch { return null; }
}

export async function sendTx(conn: Connection, ixs: TransactionInstruction[], signers: Keypair[], label = "tx", opts: { skipPreflight?: boolean } = {}) {
  const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");
  const { Transaction: Tx } = await import("@solana/web3.js");
  const tx = new Tx({ feePayer: signers[0].publicKey }).add(...ixs);
  tx.recentBlockhash = blockhash; tx.lastValidBlockHeight = lastValidBlockHeight;
  tx.sign(...signers);
  const raw = tx.serialize();
  let sig: string;
  try {
    sig = await conn.sendRawTransaction(raw, { skipPreflight: opts.skipPreflight ?? false, preflightCommitment: "confirmed", maxRetries: 5 });
  } catch (e) {
    // One retry after refreshing the blockhash catches transient RPC/blockheight races.
    const fresh = await conn.getLatestBlockhash("confirmed");
    tx.recentBlockhash = fresh.blockhash; tx.lastValidBlockHeight = fresh.lastValidBlockHeight; tx.sign(...signers);
    sig = await conn.sendRawTransaction(tx.serialize(), { skipPreflight: opts.skipPreflight ?? false, preflightCommitment: "confirmed", maxRetries: 5 });
  }
  for (let i = 0; i < 300; i++) {
    const st = (await conn.getSignatureStatuses([sig])).value[0];
    if (st?.err) throw new Error(`${label} failed: ${JSON.stringify(st.err)} sig=${sig}`);
    if (st?.confirmationStatus === "confirmed" || st?.confirmationStatus === "finalized") return sig;
    await sleep(200);
  }
  const st = (await conn.getSignatureStatuses([sig])).value[0];
  if (st && !st.err) return sig;
  throw new Error(`${label} not confirmed after 60s: sig=${sig}`);
}

export function decodeAccount(name: string, data: Buffer) {
  return new BorshAccountsCoder(idl).decode(name, data);
}

export function toBigInt(v: unknown): bigint {
  if (typeof v === "bigint") return v;
  if (v instanceof BN) return BigInt(v.toString());
  if (typeof v === "number") return BigInt(v);
  if (typeof v === "string") return BigInt(v);
  throw new Error(`Cannot convert ${String(v)} to bigint`);
}
export function toNumber(v: unknown): number { return Number(toBigInt(v)); }

export const explorerTx = (sig: string) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;
export const explorerAddress = (key: string | PublicKey) => `https://explorer.solana.com/address/${key.toString()}?cluster=devnet`;


const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
export async function sendEr(conn: Connection, ixs: TransactionInstruction[], signer: Keypair, label = "er-tx", memoTag = "") {
  const { Transaction } = await import("@solana/web3.js");
  const memo = new TransactionInstruction({ programId: MEMO_PROGRAM, keys: [], data: Buffer.from(`${label}:${memoTag || Math.random().toString(36).slice(2, 10)}`) });
  const { blockhash } = await conn.getLatestBlockhash("confirmed");
  const tx = new Transaction({ feePayer: signer.publicKey }).add(...ixs, memo);
  tx.recentBlockhash = blockhash;
  tx.sign(signer);
  const sig = bs58.encode(tx.signature!);
  await conn.sendRawTransaction(tx.serialize(), { skipPreflight: true, maxRetries: 0 });
  for (let i = 0; i < 240; i++) {
    const status = (await conn.getSignatureStatuses([sig])).value[0];
    if (status?.err) throw new Error(`${label} failed on ER: ${JSON.stringify(status.err)} sig=${sig}`);
    if (status?.confirmationStatus === "confirmed" || status?.confirmationStatus === "finalized") return sig;
    await sleep(150);
  }
  throw new Error(`${label} not confirmed on ER: ${sig}`);
}
