import { loadFont as serif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as mono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as sans } from "@remotion/google-fonts/InstrumentSans";
const s = serif("normal", { weights: ["400"], subsets: ["latin"] });
const m = mono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
const u = sans("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] });
export const F = { serif: s.fontFamily, mono: m.fontFamily, sans: u.fontFamily };
export const C = {
  bg: "#fafafa", surface: "#ffffff", ink: "#09090b", mute: "#5f6068", hair: "rgba(9,9,11,.10)", hair2: "rgba(9,9,11,.18)",
  stage: "#0b2b24", stage2: "#10372e", cream: "#f4efe3", stageMuted: "#a8bdb4", stageHair: "rgba(244,239,227,.16)", stageHair2: "rgba(244,239,227,.32)",
  brass: "#d8b56a", brassStrong: "#e8c980", stageGood: "#8fe2b6", stageRisk: "#ff9c8f", signal: "#0a5c45", signalSoft: "#e7f2ed", good: "#0f7b4b", risk: "#c2261b", riskSoft: "#fbe9e7", warn: "#8a5a00", warnSoft: "#f7eedd",
};
