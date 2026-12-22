import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { C, F } from "./theme";
import { TL, lend, lstart, wf } from "./tl";
import { BrowserFrame, Canvas, Chip, Dot, Fade, Mono, Sans, Serif, clamp, ramp, sp, useA } from "./parts";

const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.signal }) => (
  <div style={{ fontFamily: F.mono, fontSize: 20, letterSpacing: 2.4, color, marginBottom: 24 }}>{children}</div>
);
const MiniCard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.surface, border: `1.5px solid ${C.hair2}`, borderRadius: 18, padding: "26px 28px", boxShadow: "0 26px 60px -36px rgba(9,9,11,.28)", ...style }}>{children}</div>
);

// ---------------- A1: the trust problem ----------------
export const SceneA1: React.FC = () => {
  const a = useA();
  return (
    <AbsoluteFill>
      <Canvas />
      <div style={{ position: "absolute", left: 120, top: 190, width: 940 }}>
        <Fade from={26}><Label color={C.risk}>01 · THE PROBLEM</Label></Fade>
        <Fade from={40} y={30}><Serif size={118}>Every game still asks you to trust the house.</Serif></Fade>
        <Fade from={110}><Sans size={33} color={C.mute} style={{ marginTop: 34, maxWidth: 860, display: "block" }}>A hidden backend picks the prize. A host types the offer. The result lives in someone&apos;s database.</Sans></Fade>
      </div>
      <div style={{ position: "absolute", left: 1120, top: 205, width: 690, display: "flex", flexDirection: "column", gap: 20 }}>
        {[
          { at: wf("A1", "hidden"), tag: "HIDDEN STATE", text: "The backend knows what is inside every case.", note: "TRUST US" },
          { at: wf("A1", "host"), tag: "HOST-TYPED OFFER", text: "A number someone on the other side can change.", note: "TRUST US" },
          { at: wf("A1", "result"), tag: "DATABASE RESULT", text: "You cannot verify what happened or what paid out.", note: "TRUST US" },
        ].map((c, i) => {
          const p = sp(a, c.at - 12, 20, 170);
          return (
            <div key={c.tag} style={{ opacity: clamp(p * 1.2), transform: `translateX(${(1 - p) * 46}px)` }}>
              <MiniCard style={{ borderLeft: `5px solid ${C.risk}`, padding: "22px 26px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <Mono size={18} color={C.risk} style={{ letterSpacing: 1.6 }}>{`0${i + 1} · ${c.tag}`}</Mono>
                  <Chip kind="plain" style={{ color: C.risk, borderColor: "rgba(194,38,27,.3)" }}>TRUST US</Chip>
                </div>
                <Sans size={28} color={C.ink} w={500}>{c.text}</Sans>
              </MiniCard>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- A2: title reveal ----------------
export const SceneA2: React.FC = () => {
  const a = useA();
  const p = sp(a, lstart("A2") - 6, 22, 130);
  return (
    <AbsoluteFill style={{ background: C.stage, overflow: "hidden" }}>
      <Canvas dark />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 90 }}>
        <div style={{ opacity: p, transform: `scale(${0.92 + 0.08 * p})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 26 }}>
            <span style={{ display: "grid", gridTemplateColumns: "repeat(3, 12px)", gap: 4 }}>{Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ width: 12, height: 12, borderRadius: 3, background: i === 1 ? C.brass : C.cream, display: "block" }} />)}</span>
            <Mono size={22} color={C.stageMuted}>BANKER · DEVNET PILOT</Mono>
          </div>
          <Serif size={330} color={C.cream} style={{ letterSpacing: "-0.025em" }}>BANKER</Serif>
          <div style={{ height: 2, width: 760, maxWidth: "70vw", background: C.brass, opacity: 0.75, margin: "18px 0 26px", transform: `scaleX(${ramp(a, lstart("A2") + 6, 24)})` }} />
          <Serif size={58} color={C.brassStrong}>Six cases. The Banker is the market.</Serif>
          <div style={{ display: "flex", gap: 12, marginTop: 34, flexWrap: "wrap", justifyContent: "center" }}>
            <Chip dark kind="live"><Dot color={C.stageRisk} /> ON AIR · DEVNET</Chip>
            <Chip dark>VRF</Chip><Chip dark>TEE · PER</Chip><Chip dark>ORACLE</Chip><Chip dark>eSPL</Chip>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- B1: six cases, VRF + TEE ----------------
export const SceneB1: React.FC = () => {
  const a = useA();
  return (
    <AbsoluteFill>
      <Canvas />
      <div style={{ position: "absolute", left: 108, top: 190, width: 760 }}>
        <Fade from={lstart("B1") - 8}><Label>02 · THE DEAL</Label></Fade>
        <Fade from={lstart("B1") + 2} y={26}><Serif size={116}>Six cases.<br />One VRF shuffle.<br />Sealed in a TEE.</Serif></Fade>
        <Fade from={wf("B1", "sealed") - 4}>
          <div style={{ display: "flex", flexDirection: "column", gap: 15, marginTop: 38 }}>
            {[
              ["VRF", "Shuffles the six prize cases; the deal nonce is recorded."],
              ["TEE", "The mapping lives in a Private ER account, sealed by PER."],
              ["OUTSIDER READ", "null — no client can peek while the show is live."],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
                <Mono size={17} color={C.signal} style={{ width: 150, flex: "0 0 auto", letterSpacing: 1.2 }}>{k}</Mono>
                <Sans size={25} color={C.mute} style={{ lineHeight: 1.4 }}>{v}</Sans>
              </div>
            ))}
          </div>
        </Fade>
      </div>
      <BrowserFrame src="shots/hero.png" x={900} y={165} w={930} h={560} from={lstart("B1") - 16} dark label="banker-web-beryl.vercel.app" />
      <div style={{ position: "absolute", left: 890, top: 752, display: "flex", gap: 12 }}>
        <Fade from={wf("B1", "six") + 12}><Chip kind="live"><Dot /> MAGICBLOCK VRF · DEAL NONCE 1</Chip></Fade>
        <Fade from={wf("B1", "sealed") + 4}><Chip>NO-MEMBER PER · SEALED</Chip></Fade>
      </div>
      <div style={{ position: "absolute", left: 902, top: 812, opacity: ramp(a, wf("B1", "private") + 2, 14) }}>
        <Sans size={24} color={C.mute}>Six sealed cases. The Banker&apos;s next move is live market data.</Sans>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- B2: The Banker is the live market ----------------
export const SceneB2: React.FC = () => {
  const a = useA();
  const price = 28.72;
  return (
    <AbsoluteFill style={{ background: C.stage, overflow: "hidden" }}>
      <Canvas dark />
      <div style={{ position: "absolute", left: 120, top: 186, width: 1030 }}>
        <Fade from={lstart("B2") - 8}><Label color={C.brassStrong}>03 · THE BANKER</Label></Fade>
        <Fade from={lstart("B2") - 2} y={28}><Serif size={140} color={C.cream}>The Banker is not a person.</Serif></Fade>
        <Fade from={wf("B2", "live") - 12}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 18 }}>
            <Serif size={92} color={C.brassStrong}>The Banker is the live market.</Serif>
          </div>
        </Fade>
        <Fade from={wf("B2", "live") + 24}><Sans size={31} color={C.stageMuted} style={{ marginTop: 34, display: "block", maxWidth: 860 }}>Every offer is computed on the TEE from a pinned Pyth Lazer SOL/USD feed and the hidden case book. No producer can type it.</Sans></Fade>
      </div>
      <Fade from={lstart("B2") + 12} style={{ position: "absolute", right: 112, top: 184, width: 590 }}>
        <div style={{ background: C.stage2, border: `1.5px solid ${C.stageHair2}`, borderRadius: 26, padding: "34px 36px", boxShadow: "0 40px 100px -40px rgba(0,0,0,.6)" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><Mono size={18} color={C.stageMuted}>THE BANKER OFFERS · 5 CASES LEFT</Mono><Mono size={18} color={C.brass}>TEST USDC</Mono></div>
          <div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 132, color: C.cream, letterSpacing: "-0.045em", lineHeight: 1, margin: "26px 0 8px", fontVariantNumeric: "tabular-nums" }}>${price.toFixed(2)}</div>
          <div style={{ height: 1, background: C.stageHair, margin: "24px 0 22px" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px" }}>
            {[["FEED", "Pyth Lazer · SOL/USD"], ["FACTOR", "96% → 60% curve"], ["REMAINING EV", "$31.91"], ["RULE", "No host override"]].map(([k, v]) => (
              <div key={k}><Mono size={15} color={C.stageMuted}>{k}</Mono><div style={{ height: 8 }} /><Sans size={24} color={C.cream} w={500}>{v}</Sans></div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 28 }}><Chip dark kind="brass"><Dot color={C.brassStrong} /> ORACLE · LIVE ON TEE</Chip></div>
        </div>
      </Fade>
    </AbsoluteFill>
  );
};

// ---------------- C1: private ER + PER ----------------
export const SceneC1: React.FC = () => {
  const a = useA();
  return (
    <AbsoluteFill>
      <Canvas />
      <div style={{ position: "absolute", left: 116, top: 190, width: 760 }}>
        <Fade from={lstart("C1") - 8}><Label>04 · PRIVACY ENGINE</Label></Fade>
        <Fade from={lstart("C1")} y={26}><Serif size={112}>Sealed by no-member permissions.</Serif></Fade>
        <Fade from={wf("C1", "protected") - 4}><Sans size={31} color={C.mute} style={{ marginTop: 30, display: "block", maxWidth: 730 }}>The private Ephemeral Rollup runs the case book and prediction box inside a TEE. No client is a member while the show is live.</Sans></Fade>
        <Fade from={wf("C1", "outsider") - 4}><div style={{ marginTop: 28, display: "flex", gap: 10 }}><Chip kind="live"><Dot /> PRIVATE ER</Chip><Chip>TEE</Chip><Chip>EPHEMERAL PERMISSIONS</Chip></div></Fade>
      </div>
      <div style={{ position: "absolute", right: 112, top: 190, width: 860 }}>
        <Fade from={lstart("C1") + 10}>
          <MiniCard style={{ background: C.stage, borderColor: C.stageHair2, color: C.cream, padding: "26px 28px", boxShadow: "0 40px 100px -42px rgba(9,9,11,.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Mono size={18} color={C.stageMuted}>PRIVATE ER ACCOUNTS</Mono><Mono size={18} color={C.brass}>NO-MEMBER PER</Mono></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 22 }}>
              {["CaseBook", "PredictionBox"].map((n) => (
                <div key={n} style={{ background: C.stage2, border: `1.5px solid ${C.stageHair2}`, borderRadius: 14, padding: "22px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 30 }}>{n}</div><div style={{ fontFamily: F.mono, fontSize: 14, color: C.stageMuted, marginTop: 5 }}>sealed · TEE</div></div>
                  <div style={{ width: 42, height: 42, borderRadius: 99, border: `1.5px solid ${C.brass}`, display: "grid", placeItems: "center", color: C.brass, fontSize: 22 }}>⌑</div>
                </div>
              ))}
            </div>
          </MiniCard>
        </Fade>
        <Fade from={wf("C1", "outsider") - 2} y={18}>
          <div style={{ marginTop: 18, background: "#101012", border: "1.5px solid rgba(255,255,255,.14)", borderRadius: 15, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div><Mono size={16} color="#9ca3af">FRESH OUTSIDER · TEE TOKEN</Mono><div style={{ marginTop: 7, fontFamily: F.mono, fontSize: 27, color: "#f4efe3" }}>CaseBook <span style={{ color: "#ff9c8f" }}>null</span> · PredictionBox <span style={{ color: "#ff9c8f" }}>null</span></div></div>
            <span style={{ fontFamily: F.mono, fontSize: 17, color: "#8fe2b6", border: "1px solid rgba(143,226,182,.35)", padding: "7px 12px", borderRadius: 8 }}>EPISODE 011</span>
          </div>
        </Fade>
        <Fade from={wf("C1", "null") + 12}>
          <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}><Chip kind="good"><Dot color={C.good} /> AFTER FINALIZE: BOTH READABLE</Chip><Sans size={22} color={C.mute}>CaseBook 520 B · PredictionBox 264 B</Sans></div>
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- C2: pricing formula ----------------
export const SceneC2: React.FC = () => {
  const a = useA();
  return (
    <AbsoluteFill>
      <Canvas />
      <div style={{ position: "absolute", left: 116, top: 190, width: 810 }}>
        <Fade from={lstart("C2") - 8}><Label>05 · PRICING ORACLE</Label></Fade>
        <Fade from={lstart("C2")} y={26}><Serif size={116}>Priced by the market. No producer can type it.</Serif></Fade>
        <Fade from={wf("C2", "formula") - 6}><Sans size={32} color={C.mute} style={{ marginTop: 30, display: "block", maxWidth: 760 }}>A pinned Pyth Lazer feed, read and validated on the TEE: owner, freshness, bounds and exponent. Then one public formula.</Sans></Fade>
      </div>
      <Fade from={lstart("C2") + 10} style={{ position: "absolute", right: 112, top: 170, width: 800 }}>
        <MiniCard style={{ background: C.stage, borderColor: C.stageHair2, padding: "30px 34px", color: C.cream, boxShadow: "0 42px 100px -42px rgba(9,9,11,.5)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}><Mono size={18} color={C.stageMuted}>THE BANKER FORMULA · ON TEE</Mono><Chip dark kind="brass"><Dot color={C.brassStrong} /> SOL/USD LIVE</Chip></div>
          {[
            ["value_i", "min(qty_i × live SOL/USD, cap_i)"],
            ["remaining_ev", "Σ value_i over unopened cases"],
            ["offer", "floor(remaining_ev × factor_bps / 10,000)"],
            ["factor curve", "6→96% · 5→90% · 4→82% · 3→72% · 2→60%"],
          ].map(([k, v], i) => (
            <Fade key={k} from={wf("C2", ["formula", "offer", "floor", "factor"][i]) || lstart("C2") + 20 + i * 18} y={10}>
              <div style={{ display: "grid", gridTemplateColumns: "210px 1fr", gap: 16, padding: "15px 0", borderBottom: i < 3 ? `1px solid ${C.stageHair}` : "none" }}>
                <Mono size={21} color={C.brassStrong} style={{ letterSpacing: 0.4 }}>{k}</Mono>
                <Sans size={25} color={C.cream} style={{ fontFamily: F.mono, fontSize: 23 }}>{v}</Sans>
              </div>
            </Fade>
          ))}
          <div style={{ display: "flex", gap: 10, marginTop: 26 }}><Chip dark>FEED ENYweb…S4jPu</Chip><Chip dark>EXPONENT −8</Chip><Chip dark>FAIL CLOSED</Chip></div>
        </MiniCard>
      </Fade>
    </AbsoluteFill>
  );
};

// ---------------- C3: TAKE or OPEN + audience predicts ----------------
export const SceneC3: React.FC = () => {
  const a = useA();
  return (
    <AbsoluteFill>
      <Canvas />
      <div style={{ position: "absolute", left: 106, top: 178, width: 680 }}>
        <Fade from={lstart("C3") - 8}><Label>06 · THE DECISION</Label></Fade>
        <Fade from={lstart("C3")} y={26}><Serif size={107}>Hold to take. Or open a case and force a reprice.</Serif></Fade>
        <Fade from={wf("C3", "audience") - 8}><Sans size={29} color={C.mute} style={{ marginTop: 28, display: "block" }}>The audience locks a free TAKE or OPEN prediction before every move — sealed until the contestant decides.</Sans></Fade>
        <Fade from={lstart("C3") + 24}><div style={{ display: "flex", gap: 10, marginTop: 26 }}><Chip kind="live"><Dot /> 20s DECISION WINDOW</Chip><Chip>16 AUDIENCE SEATS</Chip></div></Fade>
      </div>
      <BrowserFrame src="shots/live-stage-round2.png" x={780} y={138} w={1040} h={570} from={lstart("C3") - 16} label="banker-web-beryl.vercel.app/episode/18" />
      <Fade from={wf("C3", "audience") - 12} style={{ position: "absolute", right: 70, top: 560 }}>
        <div style={{ width: 300, borderRadius: 38, padding: 10, background: "#09090b", boxShadow: "0 46px 90px -34px rgba(9,9,11,.55)", transform: "rotate(2deg)" }}>
          <div style={{ borderRadius: 30, overflow: "hidden", background: C.stage, border: "1px solid rgba(255,255,255,.1)" }}>
            <div style={{ height: 22, display: "flex", justifyContent: "center", alignItems: "center" }}><span style={{ width: 70, height: 5, borderRadius: 99, background: "rgba(255,255,255,.2)" }} /></div>
            <Img src={staticFile("shots/watch-live-mobile.png")} style={{ width: "100%", height: 500, objectFit: "cover", objectPosition: "top center", display: "block" }} />
          </div>
        </div>
      </Fade>
      <div style={{ position: "absolute", left: 806, top: 736, display: "flex", gap: 12 }}>
        <Fade from={lstart("C3") + 16}><Chip kind="brass" style={{ color: C.stage, background: C.brass, borderColor: C.brass }}>HOLD TO TAKE · ${(34811957 / 1e6).toFixed(2)}</Chip></Fade>
        <Fade from={wf("C3", "open") + 6}><Chip>OPEN → REPRICE</Chip></Fade>
      </div>
      <div style={{ position: "absolute", right: 76, top: 460, opacity: ramp(a, wf("C3", "audience") - 10, 12) }}><Mono size={15} color={C.mute}>AUDIENCE VIEW · PHONE</Mono></div>
    </AbsoluteFill>
  );
};

// ---------------- D1: settlement ----------------
export const SceneD1: React.FC = () => {
  const a = useA();
  const p = sp(a, wf("D1", "pays") - 10, 18, 170);
  return (
    <AbsoluteFill>
      <Canvas />
      <div style={{ position: "absolute", left: 106, top: 190, width: 680 }}>
        <Fade from={lstart("D1") - 8}><Label>07 · SETTLEMENT</Label></Fade>
        <Fade from={lstart("D1")} y={26}><Serif size={122}>One payout. Every case public.</Serif></Fade>
        <Fade from={wf("D1", "test") - 6}><Sans size={31} color={C.mute} style={{ marginTop: 28, display: "block" }}>Test USDC pays once on the rollup. Finalize flips both books public, then commits + undelegates with a Magic Action that writes the base receipt and champion bonus.</Sans></Fade>
        <Fade from={lstart("D1") + 30}><div style={{ display: "flex", gap: 10, marginTop: 26, flexWrap: "wrap" }}><Chip kind="good"><Dot color={C.good} /> PAID · eSPL</Chip><Chip>MAGIC ACTION · SOURCE 1</Chip><Chip>0.05 SOL BONUS</Chip><Chip>ALL 6 PUBLIC</Chip></div></Fade>
      </div>
      <BrowserFrame src="shots/live-result.png" x={760} y={138} w={1070} h={590} from={lstart("D1") - 16} label="banker-web-beryl.vercel.app/episode/18" />
      <div style={{ position: "absolute", right: 128, top: 110, opacity: p, transform: `rotate(${-8 + 3 * p}deg) scale(${1.5 - 0.5 * p})` }}>
        <div style={{ border: `5px solid ${C.good}`, color: C.good, borderRadius: 14, padding: "10px 26px", fontFamily: F.serif, fontSize: 64, background: "rgba(255,255,255,.88)", boxShadow: "0 20px 50px -24px rgba(9,9,11,.35)" }}>PAID</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- D2: router + payments + verifier ----------------
export const SceneD2: React.FC = () => {
  const a = useA();
  return (
    <AbsoluteFill>
      <Canvas />
      <div style={{ position: "absolute", left: 106, top: 185, width: 650 }}>
        <Fade from={lstart("D2") - 8}><Label>08 · VERIFY, DON&apos;T TRUST</Label></Fade>
        <Fade from={lstart("D2")} y={26}><Serif size={114}>Every claim has a receipt.</Serif></Fade>
        <Fade from={wf("D2", "one") - 6}><Sans size={29} color={C.mute} style={{ marginTop: 30, display: "block" }}>Magic Actions settle the receipt. Magic Router finds the rollup routes. Payments API confirms the vault. And one public verifier re-checks the whole build — no admin key required.</Sans></Fade>
      </div>
      <Fade from={lstart("D2") - 2} style={{ position: "absolute", right: 110, top: 160, width: 1000 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <MiniCard style={{ padding: "26px 28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Mono size={17} color={C.signal}>MAGIC ROUTER · LIVE</Mono><Chip kind="live"><Dot /> LIVE</Chip></div>
            <div style={{ marginTop: 22, display: "grid", gap: 12 }}>
              {["3 ER routes discovered", "MAS1… · MEUG… · MUS3…", "getRoutes · getDelegationStatus"].map((t, i) => <div key={t} style={{ display: "flex", justifyContent: "space-between", borderBottom: i < 2 ? `1px solid ${C.hair}` : "none", paddingBottom: 11 }}><Sans size={24} color={C.ink} w={500}>{t.split(" ").slice(0, 3).join(" ")}</Sans><Mono size={17} color={C.mute}>{i === 0 ? "3" : ""}</Mono></div>)}
            </div>
          </MiniCard>
          <MiniCard style={{ padding: "26px 28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><Mono size={17} color={C.signal}>PAYMENTS API · LIVE</Mono><Chip kind="live"><Dot /> LIVE</Chip></div>
            <div style={{ marginTop: 22, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${C.hair}`, paddingBottom: 11 }}><Sans size={24} color={C.ink} w={500}>HouseVault</Sans><Mono size={17} color={C.good}>delegated</Mono></div>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${C.hair}`, paddingBottom: 11 }}><Sans size={24} color={C.ink} w={500}>TEE validator</Sans><Mono size={17} color={C.mute}>MTEW…3xzo</Mono></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><Sans size={24} color={C.ink} w={500}>Health</Sans><Mono size={17} color={C.good}>ok</Mono></div>
            </div>
          </MiniCard>
        </div>
        <Fade from={wf("D2", "verifier") - 6} y={16}>
          <MiniCard style={{ marginTop: 20, background: C.stage, color: C.cream, borderColor: C.stageHair2, padding: "26px 30px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <Mono size={17} color={C.stageMuted}>PUBLIC PROOF VERIFIER · NO ADMIN KEY · NO WRITES</Mono>
              <div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 58, letterSpacing: "-0.03em", marginTop: 6, color: C.cream }}>74 / 74 <span style={{ fontSize: 24, fontWeight: 500, color: C.brassStrong, fontFamily: F.mono }}>CHECKS PASSED</span></div>
            </div>
            <div style={{ width: 76, height: 76, borderRadius: 99, border: `3px solid ${C.good}`, display: "grid", placeItems: "center", color: "#8fe2b6", fontSize: 42 }}>✓</div>
          </MiniCard>
        </Fade>
        <Fade from={wf("D2", "receipts") - 8}><div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}><Chip>PROGRAM HASH</Chip><Chip>MAGIC ACTION · EP 021</Chip><Chip>RECEIPTS 7 · 11 · 13 · 15 · 16 · 17 · 21</Chip><Chip>PRIVACY PROBE</Chip><Chip>RUST TESTS 7/7</Chip><Chip>PRODUCTION HEALTH</Chip></div></Fade>
      </Fade>
    </AbsoluteFill>
  );
};

// ---------------- E1: end card ----------------
export const SceneE1: React.FC = () => {
  const a = useA();
  const p = sp(a, lstart("E1") - 20, 24, 120);
  return (
    <AbsoluteFill style={{ background: C.stage, overflow: "hidden" }}>
      <Canvas dark />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
        <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 14, marginBottom: 26 }}>
            <span style={{ display: "grid", gridTemplateColumns: "repeat(3, 12px)", gap: 4 }}>{Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ width: 12, height: 12, borderRadius: 3, background: i === 1 ? C.brass : C.cream, display: "block" }} />)}</span>
            <Mono size={22} color={C.brassStrong}>BANKER · LIVE ON DEVNET</Mono>
          </div>
          <Serif size={270} color={C.cream} style={{ letterSpacing: "-0.03em" }}>BANKER</Serif>
          <Serif size={64} color={C.brassStrong} style={{ display: "block", marginTop: 12 }}>Six cases. The Banker is the market.</Serif>
          <div style={{ height: 2, width: 640, maxWidth: "60vw", background: C.stageHair2, margin: "34px auto 28px" }} />
          <Mono size={26} color={C.cream} style={{ letterSpacing: 0.8 }}>banker-web-beryl.vercel.app</Mono>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 28, flexWrap: "wrap" }}>
            <Chip dark kind="brass">PROOFS</Chip><Chip dark kind="brass">JUDGES</Chip><Chip dark kind="brass">DEMO</Chip><Chip dark kind="brass">DEVNET PILOT</Chip>
          </div>
          <Sans size={22} color={C.stageMuted} style={{ display: "block", marginTop: 26 }}>Free entry · sponsor-funded test-USDC prizes · no cash value</Sans>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
