import raw from "./timeline.json";
export const TL = raw as unknown as { fps: number; total: number; totalSec: number; scenes: Record<string, { start: number; end: number }>; lines: Record<string, { scene: string; start: number; end: number; caption: string; words: { w: string; s: number; e: number }[] }> };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
export function wf(id: string, tok?: string | number, nth = 0): number {
  const l = TL.lines[id]; if (tok === undefined) return l.start;
  if (typeof tok === "number") return Math.round(l.words[Math.min(tok, l.words.length - 1)].s);
  let k = 0; for (const w of l.words) if (norm(w.w) === norm(tok) || norm(w.w).startsWith(norm(tok))) { if (k++ === nth) return Math.round(w.s); }
  return l.start;
}
export const lend = (id: string) => TL.lines[id].end;
export const lstart = (id: string) => TL.lines[id].start;
