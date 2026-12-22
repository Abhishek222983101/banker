// Render one still per script line (mid-line) + key moments; usage: node tools/stills.mjs [out dir] [frame ...]
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import { readFileSync, mkdirSync } from "node:fs";
const out = process.argv[2] ?? "/tmp/fv-audit"; mkdirSync(out, { recursive: true });
const tl = JSON.parse(readFileSync("src/timeline.json", "utf8")); let frames = process.argv.slice(3).map(Number);
if (!frames.length) frames = [30, ...Object.values(tl.lines).map((l) => Math.round((l.start + l.end) / 2)), tl.total - 60];
const serveUrl = await bundle({ entryPoint: "src/index.ts", webpackOverride: (c) => c });
const comp = await selectComposition({ serveUrl, id: "Main" });
for (const f of frames) { await renderStill({ serveUrl, composition: comp, frame: f, output: `${out}/f_${String(f).padStart(5, "0")}.png`, imageFormat: "png", timeoutInMilliseconds: 180000 }); }
console.log("stills", frames.length);
