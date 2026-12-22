// Adapted from 21st.dev #44106 "Ticket Card" by ham7a311. The missing CSS module was re-written in our tokens; no tear animation.
import { Copy, Check } from "lucide-react";
import { useState } from "react";

export function BurnerTicket({ pubkey, episodeId, faucet }: { pubkey: string | null; episodeId?: string; faucet?: string | null }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { if (!pubkey) return; try { await navigator.clipboard.writeText(pubkey); setCopied(true); setTimeout(() => setCopied(false), 1400); } catch { /* ignore */ } };
  return (
    <div className="burner-card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
        <span className="label">YOUR SEAT · DEVNET</span>
        <span className="chip good"><span className="dot" style={{ background: "var(--good)" }} />no extension</span>
      </div>
      {pubkey ? (
        <>
          <div className="burner-address" style={{ margin: "10px 0 8px" }}>{pubkey}</div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn sm" onClick={copy} aria-label="Copy burner address">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy address"}</button>
            {episodeId && <span className="chip">seat #{episodeId}</span>}
          </div>
          <p className="muted-small" style={{ margin: "10px 0 0" }}>Embedded devnet burner. No extension, no real funds. {faucet ? "Faucet topped up 0.02 SOL." : "The devnet faucet funds your first move."}</p>
        </>
      ) : <p className="muted-small" style={{ marginTop: 10 }}>Creating your embedded burner…</p>}
    </div>
  );
}
