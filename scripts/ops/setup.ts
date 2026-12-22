import fs from "node:fs";
import path from "node:path";
import { Keypair, SystemProgram, PublicKey } from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {
  delegateSpl,
  deriveEphemeralAta,
  initEphemeralAtaIx,
  delegateEphemeralAtaIx,
} from "@magicblock-labs/ephemeral-rollups-sdk";
import nacl from "tweetnacl";
import {
  BONUS_LAMPORTS, CASES, PROGRAM_ID, CONFIG_PATH, FACTOR_BPS, MAX_PRICE_RAW, MIN_PRICE_RAW, ORACLE_MAX_AGE, ROOT,
  SOL_USD_FEED, TEE_VALIDATOR, TEE_ENDPOINT, actionAuthorityPda, actionEscrowPda, ata, bonusPda, buildInstruction,
  erConnection, explorerTx, housePda, loadAdmin, makeConnections, sendEr, sendTx, u64, type DevnetConfig,
} from "../lib/chain.ts";


const log = (msg: string) => console.log(`[setup] ${msg}`);

async function main() {
  const admin = loadAdmin();
  const { base } = makeConnections();
  log(`authority ${admin.publicKey.toBase58()}`);
  const balance = await base.getBalance(admin.publicKey);
  log(`base lamports ${balance / 1e9} SOL`);
  if (balance < 3_000_000_000) throw new Error("Admin wallet needs at least 3 devnet SOL");

  fs.mkdirSync(path.join(ROOT, ".keys"), { recursive: true });
  const mintPath = path.join(ROOT, ".keys/test-usdc-mint.json");
  if (!fs.existsSync(mintPath)) {
    const kp = Keypair.generate();
    fs.writeFileSync(mintPath, JSON.stringify(Array.from(kp.secretKey)));
  }
  const mintKp = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(mintPath, "utf8"))));
  const mint = mintKp.publicKey;
  const existingMint = await base.getAccountInfo(mint);
  if (!existingMint) {
    log("creating test USDC mint (6 decimals)…");
    await createMint(base, admin, admin.publicKey, null, 6, mintKp, { commitment: "confirmed" });
  } else log("mint exists");

  const adminAta = await getOrCreateAssociatedTokenAccount(base, admin, mint, admin.publicKey, true, "confirmed");
  const minted = await base.getTokenAccountBalance(adminAta.address).catch(() => null);
  if (!minted || BigInt(minted.value.amount) < 300_000_000n) {
    const need = 300_000_000n - BigInt(minted?.value.amount ?? "0");
    log(`minting ${Number(need) / 1e6} test USDC to admin…`);
    await mintTo(base, admin, mint, adminAta.address, admin, need, [], { commitment: "confirmed" });
  }

  const house = housePda();
  const bonus = bonusPda();
  const actionAuthority = actionAuthorityPda();
  const actionEscrow = actionEscrowPda();
  const houseAta = ata(house, mint);
  const eata = deriveEphemeralAta(house, mint)[0];
  const sigs: Record<string, string> = {};

  // 1) admin base USDC -> eSPL ephemeral custody (220 test USDC)
  log("depositing 220 test USDC from admin base ATA to eSPL ER custody…");
  const delegateIxs = await delegateSpl(admin.publicKey, mint, 220_000_000n, {
    payer: admin.publicKey,
    validator: TEE_VALIDATOR,
    initIfMissing: true,
    initVaultIfMissing: true,
    initAtasIfMissing: true,
    private: false,
    idempotent: true,
  });
  sigs.adminDeposit = await sendTx(base, delegateIxs, [admin], "admin eSPL deposit");

  // 2) House canonical ATA + eATA custody delegated to TEE
  log("setting up House vault custody (base ATA + eATA delegated to TEE)…");
  const custodyIxs = [
    createAssociatedTokenAccountIdempotentInstruction(admin.publicKey, houseAta, house, mint),
    initEphemeralAtaIx(eata, house, mint, admin.publicKey),
    delegateEphemeralAtaIx(admin.publicKey, eata, TEE_VALIDATOR),
  ];
  try { sigs.houseCustody = await sendTx(base, custodyIxs, [admin], "house eSPL custody"); } catch (e) { log(`house custody first attempt: ${String(e)}`); }

  // 3) init_house
  const houseInfo = await base.getAccountInfo(house);
  if (!houseInfo) {
    log("init_house (Pyth SOL/USD, test mint, curve, bonus, escrow funding)…");
    sigs.initHouse = await sendTx(base, [buildInstruction("init_house", {
      authority: admin.publicKey, house, bonus_vault: bonus, action_authority: actionAuthority, action_escrow: actionEscrow, system_program: SystemProgram.programId,
    }, {
      oracle_feed: SOL_USD_FEED, mint, bonus_lamports: u64(BONUS_LAMPORTS), factor_bps: FACTOR_BPS,
      oracle_max_age: u64(ORACLE_MAX_AGE), min_price_raw: u64(MIN_PRICE_RAW), max_price_raw: u64(MAX_PRICE_RAW),
    })], [admin], "init house");
  } else log("house exists");

  // 4) fund bonus vault to cover 3 episodes + rent
  const bonusAcct = await base.getAccountInfo(bonus);
  const bonusBal = bonusAcct?.lamports ?? 0;
  if (bonusBal < 180_000_000) {
    log("funding bonus vault…");
    const amount = 180_000_000 - bonusBal;
    sigs.fundBonus = await sendTx(base, [SystemProgram.transfer({ fromPubkey: admin.publicKey, toPubkey: bonus, lamports: amount })], [admin], "fund bonus");
  }

  // 5) ER auth + fund HouseVault by program token CPI (admin ER canonical ATA -> house vault)
  log("requesting TEE auth token (admin key)…");
  const er = await erConnection(admin.publicKey, admin);
  log("funding HouseVault on TEE (200 test USDC)…");
  const fundIx = buildInstruction("fund_house_vault", {
    payer: admin.publicKey, from_token: adminAta.address, house_vault: houseAta, token_program: TOKEN_PROGRAM_ID,
  }, { amount: u64(200_000_000) });
  sigs.fundVault = await sendEr(er, [fundIx], admin, "fund-house-vault");

  // 6) verify balances
  const houseErAcct = await er.getAccountInfo(houseAta, "confirmed");
  log(`HouseVault ER account: ${houseErAcct ? "live" : "MISSING"}`);
  const cfg: DevnetConfig = {
    programId: PROGRAM_ID.toBase58(),
    authority: admin.publicKey.toBase58(), mint: mint.toBase58(), house: house.toBase58(), bonusVault: bonus.toBase58(),
    houseVault: houseAta.toBase58(), houseVaultEata: eata.toBase58(), actionAuthority: actionAuthority.toBase58(), actionEscrow: actionEscrow.toBase58(),
    usdcDecimals: 6, capsMicro: CASES.reduce((s, c) => s + c.cap_micro, 0), setupAt: new Date().toISOString(), setupSignatures: sigs,
  };
  fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2) + "\n");
  fs.mkdirSync(path.join(ROOT, "docs/evidence"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "docs/evidence/setup.json"), JSON.stringify({ at: new Date().toISOString(), cfg, sigs, explorer: Object.fromEntries(Object.entries(sigs).map(([k, v]) => [k, explorerTx(v)])) }, null, 2) + "\n");
  log("done. config/devnet.json written");
  for (const [k, v] of Object.entries(sigs)) log(`${k}: ${v}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
