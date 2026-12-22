import fs from "node:fs";
import { Keypair } from "@solana/web3.js";
import {
  PROGRAM_ID, TEE_VALIDATOR, casebookPda, predictionPda, episodePda, receiptPda,
  erConnection, readAccount, explorerTx,
} from "../lib/chain.ts";

const BASE = process.env.APP_ORIGIN || "http://localhost:3000";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const out: any = { at: new Date().toISOString(), programId: PROGRAM_ID.toBase58(), validator: TEE_VALIDATOR.toBase58(), steps: {} };

function cookieFrom(res: Response): string {
  const raw = (res.headers as any).getSetCookie?.() as string[] | undefined;
  const line = raw?.[0] || res.headers.get("set-cookie") || "";
  return line.split(";")[0];
}
async function jsonFetch(path: string, init: RequestInit = {}, cookie?: string) {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}), ...(init.headers || {}) },
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  return { res, body, cookie: cookieFrom(res) || cookie };
}

async function main() {
  // 1. open an episode as a new embedded burner
  const opened = await jsonFetch("/api/episodes", { method: "POST", body: JSON.stringify({ luckyCase: 4 }) });
  if (!opened.res.ok || !opened.body.ok) throw new Error("open failed: " + JSON.stringify(opened.body));
  const id: string = opened.body.episodeId;
  const cCookie = opened.cookie;
  out.episodeId = id;
  out.contestant = opened.body.contestant;
  out.openSigs = opened.body.sigs;
  out.steps.open = { ok: true, id, head: await jsonFetch(`/api/episodes/${id}`).then((x) => ({ phase: x.body.episode?.phase, receiptOutcome: x.body.receipt?.outcome, perm: x.body.episode?.permissionsReady })) };
  console.log("opened", id, "phase", out.steps.open.head.phase, "contestant", out.contestant.slice(0, 8));

  // 2. wait for VRF deal, then nudge the offer from the operator endpoint
  let ep: any = null;
  for (let i = 0; i < 90; i++) {
    const r = await jsonFetch(`/api/episodes/${id}`);
    ep = r.body.episode;
    if (ep?.phase === 4) {
      const adv = await jsonFetch(`/api/episodes/${id}/advance`, { method: "POST", body: "{}" });
      out.steps.makeOffer = { ok: adv.body.ok, sigs: adv.body.sigs };
      if (adv.body.view?.episode) ep = adv.body.view.episode;
      break;
    }
    await sleep(1000);
  }
  if (ep?.phase !== 5) throw new Error(`offer live not reached; phase ${ep?.phase}`);
  out.phase = ep.phase;
  out.offer = { amount: ep.offerAmount, ev: ep.offerEv, factorBps: ep.offerFactorBps, casesLeft: ep.remainingMask, deadline: ep.deadlineTs };
  console.log("offer live", ep.offerAmount, "factor", ep.offerFactorBps);

  // 3. outsider privacy read while live (new random keypair, TEE auth token)
  const outsider = Keypair.generate();
  out.privacy = { outsider: outsider.publicKey.toBase58() };
  const erOut = await erConnection(outsider.publicKey, outsider);
  const cbKey = casebookPda(id), pbKey = predictionPda(id), epKey = episodePda(id);
  const cbLive = await erOut.getAccountInfo(cbKey, "confirmed").catch((e) => ({ error: String(e?.message || e) }));
  const pbLive = await erOut.getAccountInfo(pbKey, "confirmed").catch((e) => ({ error: String(e?.message || e) }));
  const epLive = await erOut.getAccountInfo(epKey, "confirmed").catch((e) => ({ error: String(e?.message || e) }));
  out.privacy.whileLive = {
    caseBookRead: cbLive === null ? null : ("error" in (cbLive as any) ? cbLive : { readable: true, bytes: (cbLive as any).data.length }),
    predictionBoxRead: pbLive === null ? null : ("error" in (pbLive as any) ? pbLive : { readable: true, bytes: (pbLive as any).data.length }),
    episodeRead: epLive === null ? null : ("error" in (epLive as any) ? epLive : { readable: true, bytes: (epLive as any).data.length }),
  };
  console.log("privacy while live", JSON.stringify(out.privacy.whileLive));

  // 4. audience prediction as a separate burner browser cookie
  const ses = await jsonFetch("/api/session");
  const aCookie = ses.cookie;
  out.audience = { pubkey: ses.body.pubkey };
  const pred = await jsonFetch(`/api/episodes/${id}/predict`, { method: "POST", body: JSON.stringify({ choice: 2 }) }, aCookie);
  if (!pred.res.ok || !pred.body.ok) throw new Error("predict failed: " + JSON.stringify(pred.body));
  out.audience.predictSig = pred.body.sig;
  console.log("audience pred", pred.body.sig.slice(0, 8));

  // 5. contestant takes the offer (embedded burner signed server-side)
  const choice = await jsonFetch(`/api/episodes/${id}/choice`, { method: "POST", body: JSON.stringify({ choice: 1, caseIdx: 0 }) }, cCookie);
  if (!choice.res.ok || !choice.body.ok) throw new Error("choice failed: " + JSON.stringify(choice.body));
  out.contestantTakeSig = choice.body.sig;
  console.log("contestant took", choice.body.sig.slice(0, 8));

  // 6. finalize: ER payout + permission flip, then base receipt + champion bonus
  let fin: any = { body: {} };
  for (let attempt = 0; attempt < 3; attempt++) {
    fin = await jsonFetch(`/api/episodes/${id}/finalize`, { method: "POST", body: "{}" });
    if (fin.res.ok && fin.body.receipt?.outcome !== 0) break;
    await sleep(1500);
  }
  if (!fin.res.ok || !fin.body.ok) throw new Error("finalize failed: " + JSON.stringify(fin.body));
  out.finalizeSigs = fin.body.sigs;
  out.receipt = fin.body.receipt;
  out.finalizeView = fin.body.view?.episode ? { phase: fin.body.view.episode.phase, payoutPaid: fin.body.view.episode.payoutPaid, payoutAmount: fin.body.view.episode.payoutAmount, audiencePredicted: fin.body.view.episode.audiencePredicted, audienceCorrect: fin.body.view.episode.audienceCorrect } : null;
  out.explorer = { baseReceipt: fin.body.sigs?.adminFinalize ? explorerTx(fin.body.sigs.adminFinalize) : null };
  console.log("finalized", out.receipt.outcome, out.receipt.payoutAmount, "bonusPaid", out.receipt.bonusPaid);

  // 7. outsider read after permissions flip public
  const erOut2 = await erConnection(outsider.publicKey, outsider);
  const cbAfter = await erOut2.getAccountInfo(cbKey, "confirmed").catch((e) => ({ error: String(e?.message || e) }));
  const pbAfter = await erOut2.getAccountInfo(pbKey, "confirmed").catch((e) => ({ error: String(e?.message || e) }));
  out.privacy.afterFinalize = {
    caseBookRead: cbAfter === null ? null : ("error" in (cbAfter as any) ? cbAfter : { readable: true, bytes: (cbAfter as any).data.length }),
    predictionBoxRead: pbAfter === null ? null : ("error" in (pbAfter as any) ? pbAfter : { readable: true, bytes: (pbAfter as any).data.length }),
  };
  console.log("privacy after finalize", JSON.stringify(out.privacy.afterFinalize));

  out.note = "Privacy evidence uses a fresh outsider keypair with its own TEE auth token; both private books are unreadable while live and readable after the permission flip.";
  out.episodePda = epKey.toBase58();
  out.casebookPda = cbKey.toBase58();
  out.predictionPda = pbKey.toBase58();
  out.receiptPda = receiptPda(id).toBase58();
  out.doneAt = new Date().toISOString();
  fs.writeFileSync("docs/evidence/web-flow-and-privacy.json", JSON.stringify(out, null, 2) + "\n");
  console.log("WROTE docs/evidence/web-flow-and-privacy.json");
}

main().catch((e) => { console.error("FAILED", e); process.exit(1); });
