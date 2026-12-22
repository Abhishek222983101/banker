"use client";
import { useCallback, useEffect, useState } from "react";

export interface SessionState { pubkey: string | null; faucet: { sig?: string | null; error?: string } | null; loading: boolean; refresh: () => Promise<void>; }
interface SessionPayload { pubkey: string; created: boolean; faucet: { sig?: string | null } | null; }

let sessionInflight: Promise<SessionPayload> | null = null;
let faucetRequestedFor: string | null = null;

function fetchSession(): Promise<SessionPayload> {
  if (sessionInflight) return sessionInflight;
  sessionInflight = fetch("/api/session", { cache: "no-store" })
    .then((r) => r.json())
    .then((j) => {
      if (!j.ok || !j.pubkey) throw new Error(j.error || "Session unavailable");
      return { pubkey: j.pubkey, created: Boolean(j.created), faucet: j.faucet || null } as SessionPayload;
    })
    .finally(() => { sessionInflight = null; });
  return sessionInflight;
}

export function useSession(): SessionState {
  const [pubkey, setPubkey] = useState<string | null>(null);
  const [faucet, setFaucet] = useState<{ sig?: string | null; error?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    let payload: SessionPayload;
    try {
      payload = await fetchSession();
      setPubkey(payload.pubkey);
      setFaucet(payload.faucet);
    } catch {
      setLoading(false);
      return;
    }
    setLoading(false);
    if (payload.created && faucetRequestedFor !== payload.pubkey) {
      faucetRequestedFor = payload.pubkey;
      try {
        const f = await fetch("/api/faucet", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pubkey: payload.pubkey }) }).then((r) => r.json());
        if (f.ok) setFaucet({ sig: f.sig });
        else setFaucet({ error: f.error || "Faucet unavailable" });
      } catch {
        faucetRequestedFor = null;
      }
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  return { pubkey, faucet, loading, refresh };
}
