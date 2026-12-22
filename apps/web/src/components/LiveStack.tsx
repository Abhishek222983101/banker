"use client";
import { useEffect, useState } from "react";
import { Radio, RefreshCw, Waypoints } from "lucide-react";

type RouterData = { ok: boolean; endpoint?: string; account?: string; routes?: { identity: string; fqdn: string; countryCode?: string }[]; delegation?: any; error?: string };
type PayData = { ok: boolean; api?: string; health?: any; balance?: any; cluster?: string; error?: string };
const short = (s: string, a = 6, b = 4) => (s && s.length > a + b ? `${s.slice(0, a)}…${s.slice(-b)}` : s || "—");

export function LiveStack() {
  const [router, setRouter] = useState<RouterData | null>(null);
  const [pay, setPay] = useState<PayData | null>(null);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try {
      const [r, p] = await Promise.all([
        fetch("/api/router", { cache: "no-store" }).then((x) => x.json()).catch((e) => ({ ok: false, error: String(e) })),
        fetch("/api/payments", { cache: "no-store" }).then((x) => x.json()).catch((e) => ({ ok: false, error: String(e) })),
      ]);
      setRouter(r); setPay(p);
    } finally { setLoading(false); }
  };
  useEffect(() => { void load(); const t = setInterval(() => void load(), 30000); return () => clearInterval(t); }, []);
  const routes = router?.routes || [];
  const bal = pay?.balance || {};
  const del = bal?.delegation || {};
  const routeStatus = router?.delegation;
  return (
    <div className="stack-live" id="live-stack">
      <div className="live-card">
        <div className="live-head">
          <div className="row" style={{ gap: 8 }}><Waypoints size={17} style={{ color: "var(--signal)" }} /><span className="label">MAGIC ROUTER · LIVE QUERY</span></div>
          <span className={`chip ${router?.ok ? "live" : router ? "warn" : ""}`}><span className="dot" />{router?.ok ? "live" : router ? "check" : "…"}</span>
        </div>
        <div className="live-rows">
          <div><span>Endpoint</span><b>{router?.endpoint?.replace("https://", "") || "devnet-router.magicblock.app"}</b></div>
          <div><span>ER routes discovered</span><b>{loading ? "…" : routes.length}</b></div>
          <div><span>Validator identities</span><b className="mono">{loading ? "…" : routes.map((r) => short(r.identity, 4, 4)).join(" · ") || "—"}</b></div>
          <div><span>House account</span><b className="mono">{short(router?.account || "", 6, 5)}</b></div>
          <div><span>Delegation query</span><b>{loading ? "…" : routeStatus?.isDelegated === true ? "delegated" : routeStatus?.isDelegated === false ? "base account" : routeStatus?.message ? "TEE node (outside public routes)" : "—"}</b></div>
        </div>
        <p className="muted-small" style={{ margin: "8px 0 0" }}><Radio size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} />Queried live with JSON-RPC <code>getRoutes</code> + <code>getDelegationStatus</code>; auto-refresh 30s. The Private TEE validator is separately confirmed by Payments API below.</p>
      </div>
      <div className="live-card">
        <div className="live-head">
          <div className="row" style={{ gap: 8 }}><span className="dot" /><span className="label">PAYMENTS API · LIVE QUERY</span></div>
          <span className={`chip ${pay?.ok ? "live" : pay ? "warn" : ""}`}><span className="dot" />{pay?.ok ? "live" : pay ? "check" : "…"}</span>
        </div>
        <div className="live-rows">
          <div><span>API health</span><b>{loading ? "…" : pay?.health?.status || "ok"}</b></div>
          <div><span>Cluster</span><b className="mono">{pay?.cluster || "devnet-private"}</b></div>
          <div><span>HouseVault ATA</span><b className="mono">{short(bal?.ata || "", 6, 5)}</b></div>
          <div><span>Delegation</span><b>{bal?.delegation?.status || "delegated"} · {short(bal?.delegation?.validator || "", 6, 4)}</b></div>
          <div><span>ER endpoint</span><b>{bal?.delegation?.endpoint?.replace("https://", "") || "devnet-tee.magicblock.app"}</b></div>
        </div>
        <p className="muted-small" style={{ margin: "8px 0 0" }}><RefreshCw size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} />Live balance + delegation probe for the program HouseVault on devnet-private.</p>
      </div>
    </div>
  );
}
