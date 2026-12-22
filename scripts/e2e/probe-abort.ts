import { ComputeBudgetProgram, Keypair, PublicKey, SystemProgram } from "@solana/web3.js";
import { createAssociatedTokenAccountIdempotentInstruction } from "@solana/spl-token";
import { DELEGATION_PROGRAM_ID, EPHEMERAL_VAULT_ID, MAGIC_PROGRAM_ID, PERMISSION_PROGRAM_ID, delegateBufferPdaFromDelegatedAccountAndOwnerProgram, delegationMetadataPdaFromDelegatedAccount, delegationRecordPdaFromDelegatedAccount, deriveEphemeralAta, delegateEphemeralAtaIx, initEphemeralAtaIx } from "@magicblock-labs/ephemeral-rollups-sdk";
import { CASES, PROGRAM_ID, TEE_VALIDATOR, actionAuthorityPda, ata, buildInstruction, casebookPda, decodeAccount, episodePda, erConnection, housePda, loadAdmin, makeConnections, permissionPda, predictionPda, receiptPda, sendEr, sendTx, sleep, toBigInt, u64, loadConfig } from "../lib/chain.ts";
const admin=loadAdmin(); const {base}=makeConnections(); const er=await erConnection(admin.publicKey,admin);
const house=housePda(); const h=decodeAccount("House",(await base.getAccountInfo(house))!.data); const id=toBigInt(h.next_episode_id);
const contestant=Keypair.generate(); const mint=new PublicKey(loadConfig().mint); const cAta=ata(contestant.publicKey,mint);
const ep=episodePda(id), cb=casebookPda(id), pb=predictionPda(id), rc=receiptPda(id);
await sendTx(base,[SystemProgram.transfer({fromPubkey:admin.publicKey,toPubkey:contestant.publicKey,lamports:50_000_000})],[admin],"fund");
await sendTx(base,[createAssociatedTokenAccountIdempotentInstruction(admin.publicKey,cAta,contestant.publicKey,mint),initEphemeralAtaIx(deriveEphemeralAta(contestant.publicKey,mint)[0],contestant.publicKey,mint,admin.publicKey),delegateEphemeralAtaIx(admin.publicKey,deriveEphemeralAta(contestant.publicKey,mint)[0],TEE_VALIDATOR)],[admin],"custody");
await sendTx(base,[buildInstruction("open_episode",{authority:admin.publicKey,house,episode:ep,case_book:cb,prediction_box:pb,receipt:rc,system_program:SystemProgram.programId},{episode_id:u64(id),contestant:contestant.publicKey,lucky_case:2,cases:CASES.map(c=>({asset_idx:c.asset_idx,qty_lamports:u64(c.qty_lamports),cap_micro:u64(c.cap_micro)}))})],[admin],"open");
const db={authority:admin.publicKey,house,validator:TEE_VALIDATOR,owner_program:PROGRAM_ID,delegation_program:DELEGATION_PROGRAM_ID,system_program:SystemProgram.programId};
for(const [ixn,field,key] of [["delegate_episode","episode",ep],["delegate_case_book","case_book",cb],["delegate_prediction_box","prediction_box",pb]] as const){
 const map:any={...db,[field]:key,[`buffer_${field}`]:delegateBufferPdaFromDelegatedAccountAndOwnerProgram(key,PROGRAM_ID),[`delegation_record_${field}`]:delegationRecordPdaFromDelegatedAccount(key),[`delegation_metadata_${field}`]:delegationMetadataPdaFromDelegatedAccount(key)};
 await sendTx(base,[buildInstruction(ixn,map,{episode_id:u64(id)})],[admin],"delegate");
}
await sleep(1500);
await sendEr(er,[buildInstruction("activate_episode",{payer:admin.publicKey,episode:ep,vault_token:ata(house,mint)})],admin,"activate");
await sendEr(er,[ComputeBudgetProgram.setComputeUnitLimit({units:600_000}),buildInstruction("init_permissions",{payer:admin.publicKey,episode:ep,case_book:cb,prediction_box:pb,case_permission:permissionPda(cb),pred_permission:permissionPda(pb),ephemeral_vault:EPHEMERAL_VAULT_ID,magic_program:MAGIC_PROGRAM_ID,permission_program:PERMISSION_PROGRAM_ID})],admin,"perms");
console.log("episode",id.toString(),"ready; aborting");
const sig=await sendEr(er,[ComputeBudgetProgram.setComputeUnitLimit({units:900_000}),buildInstruction("abort_show",{payer:admin.publicKey,episode:ep,case_book:cb,prediction_box:pb,case_permission:permissionPda(cb),pred_permission:permissionPda(pb),ephemeral_vault:EPHEMERAL_VAULT_ID,permission_program:PERMISSION_PROGRAM_ID},{reason:5})],admin,"abort-show");
console.log("abort_show OK",sig);
for(let i=0;i<20;i++){await sleep(500);const ai=await base.getAccountInfo(ep); if(ai){console.log("base owner",ai.owner.toBase58());break;}}
const r=await sendTx(base,[buildInstruction("abort_refund",{payer:admin.publicKey,receipt:rc,house,episode:ep},{episode_id:u64(id),reason:5})],[admin],"abort-refund");
console.log("abort_refund OK",r);
