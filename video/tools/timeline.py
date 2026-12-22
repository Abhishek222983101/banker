"""Cut the five scene takes into 28 lines, tighten dead air, add human-length gaps, write vo.wav + src/timeline.json."""
import json, wave, pathlib, numpy as np
R = pathlib.Path("."); SR = 44100; FPS = 30
script = json.loads((R / "script.json").read_text())
LEAD = {"A": 1.3, "B": 1.2, "C": 1.1, "D": 1.2, "E": 1.6}
GAP_IN, GAP_SCENE = 0.14, 0.0
TAIL_SCENE = {"A": 0.35, "B": 0.35, "C": 0.35, "D": 0.35, "E": 6.2}
EXTRA_AFTER = {"A2": 0.35, "B2": 0.5, "C3": 0.55, "D2": 0.55}
MAXSIL, KEEPSIL = 0.38, 0.26
def load(p):
    with wave.open(str(p)) as f: return np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768
def rms(x, hop=441):
    n = len(x) // hop; return np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
def db(v): return 20 * np.log10(v + 1e-9)
out = []; cursor = 0.0; lines = {}; scenes = {}
def push(seg): global cursor; out.append(seg); cursor += len(seg) / SR
def silence(sec): push(np.zeros(int(sec * SR), np.float32))
for sc in "ABCDE":
    audio = load(R / f"public/vo/scene_{sc}.wav"); words = json.loads((R / f"public/vo/scene_{sc}.words.json").read_text())
    ls = [l for l in script if l["scene"] == sc]; counts = [len(l["text"].split()) for l in ls]
    assert sum(counts) == len(words), (sc, sum(counts), len(words))
    e = db(rms(audio)); thr = max(e.max() - 48, -62)                  # 10 ms frames
    # line ranges
    idx = 0; ranges = []
    for n in counts: ranges.append((idx, idx + n)); idx += n
    cuts = [0.0]
    for (a, b), (a2, b2) in zip(ranges[:-1], ranges[1:]):
        lo, hi = words[b - 1]["e"], words[a2]["s"]
        if hi <= lo: cuts.append((lo + hi) / 2); continue
        f0, f1 = int(lo * 100), max(int(hi * 100), int(lo * 100) + 1)
        seg = e[f0:f1 + 1]; cuts.append((f0 + int(np.argmin(seg))) / 100 if len(seg) else (lo + hi) / 2)
    cuts.append(len(audio) / SR)
    scenes[sc] = {"start": cursor}; silence(LEAD[sc])
    for li, ((a, b), line) in enumerate(zip(ranges, ls)):
        s, t = cuts[li], cuts[li + 1]; seg = audio[int(s * SR):int(t * SR)]; off = s
        # trim edges (keep 40 ms head, 110 ms tail)
        ee = db(rms(seg)); live = np.where(ee > thr)[0]
        h = max(0, live[0] - 4) * 441; tl = min(len(seg), (live[-1] + 11) * 441); seg = seg[h:tl]; off += h / SR
        # shorten long internal silences; build a piecewise map old->new
        ee = db(rms(seg)); quiet = ee <= thr; keep = []; i = 0; shift = []  # (old_frame_start, removed_seconds_cumulative)
        mask = np.ones(len(ee), bool); removed = []
        while i < len(ee):
            if quiet[i]:
                j = i
                while j < len(ee) and quiet[j]: j += 1
                if (j - i) / 100 > MAXSIL:
                    cutn = int(((j - i) / 100 - KEEPSIL) * 100); mask[i + (j - i - cutn) // 2: i + (j - i - cutn) // 2 + cutn] = False
                    removed.append((i + (j - i - cutn) // 2, cutn))
                i = j
            else: i += 1
        frames = seg[: len(ee) * 441].reshape(len(ee), 441)[mask].reshape(-1)
        def remap(tsec):                                                 # old seconds (in cut seg) -> new seconds
            f = tsec * 100; sub = sum(min(c, max(0, f - st)) for st, c in removed); return (f - sub) / 100
        fade = int(0.012 * SR); frames = frames.copy(); frames[:fade] *= np.linspace(0, 1, fade); frames[-fade:] *= np.linspace(1, 0, fade)
        start = cursor
        ws = [{"w": w["w"], "s": start + remap(w["s"] - off), "e": start + remap(w["e"] - off)} for w in words[a:b]]
        push(frames)
        lines[line["id"]] = {"scene": sc, "start": start, "end": cursor, "words": ws, "caption": line["caption"]}
        last = li == len(ls) - 1
        silence((TAIL_SCENE[sc] if last else GAP_IN) + EXTRA_AFTER.get(line["id"], 0))
    scenes[sc]["end"] = cursor
total = cursor + 0.2; vo = np.concatenate(out + [np.zeros(int(0.2 * SR), np.float32)])
with wave.open(str(R / "public/vo/vo.wav"), "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(vo, -1, 1) * 32767).astype(np.int16).tobytes())
fr = lambda s: int(round(s * FPS))
tl = {"fps": FPS, "total": fr(total), "totalSec": round(total, 2),
      "scenes": {k: {"start": fr(v["start"]), "end": fr(v["end"])} for k, v in scenes.items()},
      "lines": {k: {"scene": v["scene"], "start": fr(v["start"]), "end": fr(v["end"]), "caption": v["caption"],
                    "words": [{"w": w["w"], "s": round(w["s"] * FPS, 1), "e": round(w["e"] * FPS, 1)} for w in v["words"]]} for k, v in lines.items()}}
pathlib.Path("src").mkdir(exist_ok=True); (R / "src/timeline.json").write_text(json.dumps(tl))
m = lambda x: f"{int(x//60)}:{x%60:04.1f}"
print("total", m(total), tl["total"], "frames"); [print(k, m(v["start"]), m(v["end"])) for k, v in scenes.items()]
