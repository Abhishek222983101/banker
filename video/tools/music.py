"""Synthesise the BANKER music bed arranged to src/timeline.json. No samples, no licences."""
import json, wave, numpy as np, pathlib
SR = 44100; R = pathlib.Path("."); tl = json.loads((R / "src/timeline.json").read_text()); FPS = tl["fps"]
sec = lambda f: f / FPS
T = tl["totalSec"] + 3.5; N = int(T * SR)
def env(n, a, r):
    e = np.ones(n); a = min(int(a * SR), n // 2); r = min(int(r * SR), n // 2); e[:a] = np.linspace(0, 1, a); e[-r:] = np.linspace(1, 0, r); return e
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def freq(n): return 440 * 2 ** ((n - 69) / 12)
def tone(f, d, kind="pad"):
    tt = np.arange(int(d * SR)) / SR
    if kind == "pad": return sum(np.sin(2 * np.pi * f * (1 + dt) * tt + ph) * g for dt, ph, g in [(0, 0, 1), (0.003, 1.3, .7), (-0.004, 2.1, .7)]) + .22 * np.sin(2 * np.pi * 2 * f * tt)
    return np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * 2 * f * tt)
mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    if i < N and j > i: mix[i:j] += x[: j - i] * g
S = {k: (sec(v["start"]), sec(v["end"])) for k, v in tl["scenes"].items()}
bpm = 92; beat = 60 / bpm
Am9 = [57, 60, 64, 71]; Fmaj7 = [53, 60, 64, 69]; C = [60, 64, 67, 72]; G = [55, 62, 67, 71]; Dm = [50, 57, 62, 65]; Em = [52, 59, 64, 67]; Emaj = [52, 59, 64, 68]
def pad(chord, at, d, g, bass=None):
    x = sum(tone(freq(n), d) for n in chord) / len(chord); x = lp(x, 1600) * env(len(x), 1.8, 2.4); add(x, at, g)
    if bass: b = tone(freq(bass), d, "sine") * env(int(d * SR), 0.5, 1.4); add(lp(b, 300), at, g * 0.9)
def seq(chords, a, b, g):
    L = (b - a) / len(chords)
    for k, ch in enumerate(chords): pad(ch, a + k * L - 0.25, L + 1.3, g, ch[0] - 12)
def kick(at, g):
    d = np.arange(int(0.26 * SR)) / SR; f = 45 + 90 * np.exp(-d * 28); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d * 11); add(x, at, g)
def hat(at, g):
    c = np.random.default_rng(int(at * 100)).standard_normal(int(0.055 * SR)) * np.exp(-np.arange(int(0.055 * SR)) / (0.012 * SR)); add(hp(c, 6500), at, g)
def groove(a, b, kg, hg, offbeat=True):
    for at in np.arange(a, b, beat):
        kick(at, kg)
        if offbeat: hat(at + beat / 2, hg)
def riser(at, d, g):
    n = int(d * SR); c = np.random.default_rng(7).standard_normal(n); x = np.zeros(n)
    for k in range(10): x += hp(lp(c, 400 + 400 * k), 200) * (k / 10)
    add(x * np.linspace(0, 1, n) ** 2 * env(n, d * 0.9, 0.05), at, g)
end = S["E"][1]
seq([Am9, Fmaj7, Dm, Em], 0, S["B"][0] - 0.2, 0.42)
seq([C, G, Fmaj7, C, G], S["B"][0] - 0.1, S["C"][0], 0.48)
seq([Am9, Fmaj7, C, G, Dm, Em], S["C"][0], S["D"][0], 0.42)
seq([C, G, Am9, Fmaj7, C, G, Fmaj7, G], S["D"][0], S["E"][0], 0.48)
seq([Fmaj7, C], S["E"][0], end - 0.2, 0.42)
groove(S["C"][0], S["C"][1], 0.34, 0.09, offbeat=False)
groove(S["D"][0], S["D"][1], 0.46, 0.12)
riser(S["B"][0] - 1.6, 1.6, 0.06); riser(S["C"][0] - 1.2, 1.2, 0.045); riser(S["D"][0] - 1.2, 1.2, 0.05); riser(S["E"][0] - 0.9, 0.9, 0.04)
# final resolve chord
fin = end - 0.4; x = sum(tone(freq(n), 7.0) for n in [48, 55, 60, 64, 67, 72]) / 6; add(lp(x, 2300) * env(len(x), 0.03, 4.5), fin, 0.55)
add(np.sin(2 * np.pi * 55 * np.arange(int(1.8 * SR)) / SR) * np.exp(-np.arange(int(1.8 * SR)) / (0.55 * SR)), fin, 0.42)
mix = mix / np.abs(mix).max() * 0.5
with wave.open(str(R / "public/music/bed.wav"), "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("music", round(T, 1), "s; scenes", {k: [round(a, 1), round(b, 1)] for k, (a, b) in S.items()})
