import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { C } from "./theme";
import { TL, lend, lstart, wf } from "./tl";
import { Captions, Chrome, Grain, Win, clamp } from "./parts";
import { SceneA1, SceneA2, SceneB1, SceneB2, SceneC1, SceneC2, SceneC3, SceneD1, SceneD2, SceneE1 } from "./Scenes";

const ranges = Object.values(TL.lines).map((l) => [l.start - 5, l.end + 5] as const);
const musicVol = (f: number) => {
  let d = 9999;
  for (const [a, b] of ranges) { if (f >= a && f <= b) { d = 0; break; } d = Math.min(d, f < a ? a - f : f - b); }
  const k = clamp(d / 16);
  let v = 0.10 + 0.13 * k;
  if (f >= TL.scenes.B.start && f < TL.scenes.C.start) v *= 1.16;
  if (f >= TL.scenes.D.start) v *= 1.05;
  v *= 1 - clamp((f - (TL.total - 70)) / 70) * 0.9;
  return v;
};
type Cue = [number, string, number];
const cues: Cue[] = [
  [22, "click", 0.45], [wf("A1", "hidden") - 4, "tick", 0.4], [wf("A1", "host") - 4, "tick", 0.4], [wf("A1", "result") - 4, "tick", 0.4],
  [lstart("A2") - 12, "impact_low", 0.65], [lstart("A2") - 10, "whoosh_hard", 0.35],
  [lstart("B1") - 10, "whoosh_soft", 0.45], [wf("B1", "sealed") - 2, "snap", 0.35],
  [lstart("B2") - 12, "whoosh_soft", 0.42], [wf("B2", "live") - 4, "success_chime", 0.35],
  [lstart("C1") - 10, "whoosh_soft", 0.42], [wf("C1", "outsider") - 2, "click", 0.42], [wf("C1", "null") - 2, "type_tick", 0.5], [wf("C1", "outsider") + 46, "success_chime", 0.3],
  [lstart("C2") - 10, "whoosh_soft", 0.4], [wf("C2", "formula") - 4, "tick", 0.4],
  [lstart("C3") - 10, "whoosh_soft", 0.42], [wf("C3", "open") + 4, "flip", 0.4], [wf("C3", "audience") - 6, "tick", 0.4],
  [lstart("D1") - 10, "whoosh_hard", 0.46], [wf("D1", "pays") - 6, "stamp", 0.62], [wf("D1", "champion") - 2, "success_chime", 0.35],
  [lstart("D2") - 10, "whoosh_soft", 0.42], [wf("D2", "one") - 2, "tick", 0.4], [wf("D2", "every") - 2, "success_chime", 0.48],
  [lstart("E1") - 16, "impact_low", 0.55], [lend("E1") - 16, "success_chime", 0.45],
];

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Win from={0} to={lstart("A2") - 10}><SceneA1 /></Win>
    <Win from={lstart("A2") - 12} to={TL.scenes.A.end}><SceneA2 /></Win>
    <Win from={TL.scenes.B.start} to={lstart("B2") - 10}><SceneB1 /></Win>
    <Win from={lstart("B2") - 12} to={TL.scenes.B.end}><SceneB2 /></Win>
    <Win from={TL.scenes.C.start} to={lstart("C2") - 8}><SceneC1 /></Win>
    <Win from={lstart("C2") - 10} to={lstart("C3") - 8}><SceneC2 /></Win>
    <Win from={lstart("C3") - 10} to={TL.scenes.C.end}><SceneC3 /></Win>
    <Win from={TL.scenes.D.start} to={lstart("D2") - 8}><SceneD1 /></Win>
    <Win from={lstart("D2") - 10} to={TL.scenes.D.end}><SceneD2 /></Win>
    <Win from={TL.scenes.E.start} to={TL.total + 1}><SceneE1 /></Win>
    <Grain o={0.055} />
    <Chrome />
    <Captions />
    <Audio src={staticFile("vo/vo.wav")} volume={1} />
    <Audio src={staticFile("music/bed.wav")} volume={musicVol} />
    {cues.map(([f, n, v], i) => <Sequence key={i} from={Math.max(0, Math.round(f))}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
  </AbsoluteFill>
);
