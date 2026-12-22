import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { C, F } from "./theme";
import { TL, lstart } from "./tl";

const Ctx = createContext(0);
export const Win: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none"><Ctx.Provider value={from}>{children}</Ctx.Provider></Sequence>
);
export const useA = () => useCurrentFrame() + useContext(Ctx);
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const ramp = (a: number, from: number, dur: number) => EASE(clamp((a - from) / dur));
export const sp = (a: number, from: number, damping = 22, stiffness = 180) => spring({ frame: Math.max(0, a - from), fps: 30, config: { damping, stiffness } });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Canvas: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <AbsoluteFill style={{ background: dark ? C.stage : C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(${dark ? "rgba(244,239,227,.10)" : "rgba(9,9,11,.09)"} 1.3px, transparent 1.5px)`, backgroundSize: dark ? 32 : 30, maskImage: "radial-gradient(ellipse at center, black 25%, transparent 86%)" }} />
  </AbsoluteFill>
);
export const Fade: React.FC<{ from: number; to?: number; y?: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ from, to, y = 22, dur = 16, children, style }) => {
  const a = useA(); const i = ramp(a, from, dur), o = to ? ramp(a, to, 10) : 0;
  return <div style={{ opacity: i * (1 - o), transform: `translateY(${(1 - i) * y}px)`, ...style }}>{children}</div>;
};
export const Serif: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 104, color = C.ink, style }) => <span style={{ fontFamily: F.serif, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.014, color, ...style }}>{children}</span>;
export const Sans: React.FC<{ children: React.ReactNode; size?: number; color?: string; w?: number; style?: React.CSSProperties }> = ({ children, size = 32, color = C.ink, w = 400, style }) => <span style={{ fontFamily: F.sans, fontSize: size, fontWeight: w, color, lineHeight: 1.45, ...style }}>{children}</span>;
export const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 22, color = C.mute, style }) => <span style={{ fontFamily: F.mono, fontSize: size, letterSpacing: 1.4, color, ...style }}>{children}</span>;
export const Chip: React.FC<{ children: React.ReactNode; dark?: boolean; kind?: "live" | "plain" | "good" | "brass"; style?: React.CSSProperties }> = ({ children, dark, kind = "plain", style }) => {
  const map = kind === "live" ? { c: dark ? C.brassStrong : C.signal, b: dark ? C.stageHair : "rgba(10,92,69,.25)", bg: dark ? "transparent" : C.signalSoft } : kind === "good" ? { c: dark ? C.brassStrong : C.good, b: "rgba(15,123,75,.3)", bg: dark ? "transparent" : "rgba(15,123,75,.09)" } : kind === "brass" ? { c: C.brassStrong, b: C.brass, bg: "transparent" } : { c: dark ? C.stageMuted : C.mute, b: dark ? C.stageHair2 : C.hair2, bg: "transparent" };
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: F.mono, fontSize: 19, letterSpacing: 1.3, color: map.c, border: `1.5px solid ${map.b}`, background: map.bg, padding: "8px 16px", borderRadius: 9, ...style }}>{children}</span>;
};
export const Dot: React.FC<{ color?: string }> = ({ color = C.signal }) => <span style={{ width: 10, height: 10, borderRadius: 99, background: color, display: "inline-block" }} />;
export const BrandMark: React.FC<{ color?: string; accent?: string; size?: number }> = ({ color = C.ink, accent = C.signal, size = 11 }) => (
  <span style={{ display: "grid", gridTemplateColumns: `repeat(3, ${size}px)`, gap: size * 0.3 }}>
    {Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ width: size, height: size, display: "block", background: i === 1 ? accent : color, borderRadius: 2 }} />)}
  </span>
);
export const BrowserFrame: React.FC<{ src: string; x: number; y: number; w: number; h: number; from: number; tilt?: number; label?: string; dark?: boolean }> = ({ src, x, y, w, h, from, tilt = 0, label, dark }) => {
  const a = useA(); const p = sp(a, from, 20, 150);
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - p) * 46, width: w, opacity: clamp(p * 1.2), transform: `scale(${0.975 + 0.025 * p}) rotate(${tilt * (1 - p * 0.35)}deg)`, transformOrigin: "50% 50%", borderRadius: 20, overflow: "hidden", background: dark ? C.stage : "#fff", border: `1.5px solid ${dark ? C.stageHair2 : C.hair2}`, boxShadow: "0 50px 110px -46px rgba(9,9,11,.4), 0 4px 14px rgba(9,9,11,.08)" }}>
      <div style={{ height: 38, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", background: dark ? C.stage2 : "#f4f4f5", borderBottom: `1px solid ${dark ? C.stageHair : C.hair}` }}>
        {[C.risk, C.brass, C.good].map((c) => <span key={c} style={{ width: 10, height: 10, borderRadius: 99, background: c, opacity: 0.8 }} />)}
        {label ? <span style={{ marginLeft: 10, fontFamily: F.mono, fontSize: 13, color: dark ? C.stageMuted : C.mute, letterSpacing: 0.7 }}>{label}</span> : null}
      </div>
      <Img src={staticFile(src)} style={{ width: "100%", height: h - 38, objectFit: "cover", objectPosition: "top center", display: "block" }} />
    </div>
  );
};
export const Captions: React.FC = () => {
  const f = useCurrentFrame(); const id = Object.keys(TL.lines).find((k) => f >= TL.lines[k].start - 2 && f <= TL.lines[k].end + 8);
  if (!id) return null; const l = TL.lines[id]; const words = l.caption.split(" "); const done = l.words.filter((w) => w.s <= f).length; const idx = clamp(Math.round((done / l.words.length) * words.length) - 1, -1, words.length - 1);
  const o = clamp((f - (l.start - 2)) / 5) * (1 - clamp((f - (l.end + 2)) / 7));
  return (<div style={{ position: "absolute", left: 0, right: 0, bottom: 42, display: "flex", justifyContent: "center", opacity: o, zIndex: 80 }}>
    <div style={{ maxWidth: 1620, textAlign: "center", fontFamily: F.sans, fontWeight: 500, fontSize: 33, lineHeight: 1.32, color: C.ink, background: "rgba(255,255,255,.94)", border: `1.5px solid ${C.hair}`, borderRadius: 16, padding: "12px 28px", boxShadow: "0 14px 36px -20px rgba(9,9,11,.32)" }}>
      {words.map((w, i) => <span key={i} style={{ color: i === idx ? C.signal : i < idx ? C.ink : "rgba(9,9,11,.55)" }}>{w}{" "}</span>)}</div></div>);
};
const SC: [string, string][] = [["A", "THE PROBLEM"], ["B", "THE SHOW"], ["C", "HOW IT WORKS"], ["D", "THE PROOF"], ["E", "BANKER"]];
export const Chrome: React.FC = () => {
  const f = useCurrentFrame(); const cur = SC.findIndex(([k]) => f >= TL.scenes[k].start && f < TL.scenes[k].end); const fade = clamp((f - 25) / 14);
  const dark = (f >= lstart("A2") - 12 && f < TL.scenes.A.end) || (f >= lstart("B2") - 12 && f < TL.scenes.B.end) || cur === 4;
  const label = cur === 0 && f >= lstart("A2") - 12 ? "THE SHOW" : (SC[Math.max(0, cur)]?.[1] ?? "");
  return (<div style={{ opacity: fade, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 5, display: "flex" }}>
      {SC.map(([k], i) => { const s = TL.scenes[k], p = clamp((f - s.start) / (s.end - s.start)); return <div key={k} style={{ flex: s.end - s.start, background: dark ? "rgba(244,239,227,.16)" : "rgba(9,9,11,.08)", position: "relative" }}><div style={{ position: "absolute", inset: 0, width: `${p * 100}%`, background: i === cur ? (dark ? C.brassStrong : C.signal) : (dark ? C.cream : C.ink), opacity: i === cur ? 1 : 0.4 }} /></div>; })}
    </div>
    <div style={{ position: "absolute", left: 46, top: 42, display: "flex", alignItems: "center", gap: 13 }}>
      <BrandMark size={9} accent={dark ? C.brass : C.signal} color={dark ? C.cream : C.ink} />
      <span style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: dark ? C.cream : C.ink }}>BANKER</span>
      <span style={{ fontFamily: F.mono, fontSize: 14, letterSpacing: 1.2, color: dark ? C.stageMuted : C.mute, marginLeft: 5 }}>· {label}</span>
    </div>
  </div>);
};
export const Grain: React.FC<{ o?: number }> = ({ o = 0.05 }) => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{ opacity: o, mixBlendMode: "multiply", pointerEvents: "none", zIndex: 60 }}>
    <svg width="100%" height="100%"><filter id="bk-grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 11} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#bk-grain)" /></svg>
  </AbsoluteFill>);
};
export const useCounter = (val: number, from: number, dur = 28) => { const a = useA(); return interpolate(ramp(a, from, dur), [0, 1], [0, val]); };
