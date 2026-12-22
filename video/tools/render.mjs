// Render through the Node API (not the CLI), one render at a time. Output goes to tmpfs: /tmp/bk-render/raw.mp4
import { bundle } from "@remotion/bundler"; import { renderMedia, selectComposition } from "@remotion/renderer"; import { mkdirSync } from "node:fs";
mkdirSync("/tmp/bk-render", { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts" }); const comp = await selectComposition({ serveUrl, id: "Main" });
let last = -1; const t0 = Date.now();
await renderMedia({ serveUrl, composition: comp, codec: "h264", crf: 17, concurrency: 3, outputLocation: "/tmp/bk-render/raw.mp4", imageFormat: "jpeg", jpegQuality: 92, offthreadVideoCacheSizeInBytes: 450 * 1024 * 1024, timeoutInMilliseconds: 240000,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p !== last && p % 5 === 0) { last = p; console.log(p + "%", Math.round((Date.now() - t0) / 1000) + "s"); } } });
console.log("DONE", Math.round((Date.now() - t0) / 1000) + "s");
