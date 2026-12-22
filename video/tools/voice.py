"""Generate each scene as one continuous take (Cartesia voice Quentin), save audio + word timestamps."""
import sys, json, base64, urllib.request, pathlib, wave
sys.path.insert(0, "tools")
from ctts import H
ROOT = pathlib.Path(".")
script = json.loads((ROOT / "script.json").read_text())
voice = [x for x in json.load(urllib.request.urlopen(urllib.request.Request("https://api.cartesia.ai/voices?limit=100", headers=H)))["data"] if x["name"] == "Quentin"][0]["id"]
SPEED = {"A": 1.0, "B": 1.0, "C": 1.0, "D": 1.0, "E": 0.97}
only = sys.argv[1:]
for sc in "ABCDE":
    if only and sc not in only: continue
    text = " ".join(l["text"] for l in script if l["scene"] == sc)
    body = {"model_id": "sonic-3.6", "transcript": text, "voice": voice, "language": "en", "add_timestamps": True,
            "output_format": {"container": "raw", "encoding": "pcm_s16le", "sample_rate": 44100}, "generation_config": {"speed": SPEED[sc], "volume": 1}}
    r = urllib.request.urlopen(urllib.request.Request("https://api.cartesia.ai/tts/sse", json.dumps(body).encode(), H), timeout=180)
    pcm = bytearray(); words = []
    for line in r:
        line = line.decode().strip()
        if not line.startswith("data:"): continue
        d = json.loads(line[5:])
        if d.get("type") == "chunk": pcm += base64.b64decode(d["data"])
        elif d.get("type") == "timestamps":
            t = d["word_timestamps"]
            for w, s, e in zip(t["words"], t["start"], t["end"]): words.append({"w": w, "s": s, "e": e})
    out = ROOT / "public/vo" / f"scene_{sc}.wav"
    with wave.open(str(out), "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(44100); f.writeframes(bytes(pcm))
    (ROOT / "public/vo" / f"scene_{sc}.words.json").write_text(json.dumps(words))
    print(sc, len(text), "chars", len(words), "words", round(len(pcm) / 2 / 44100, 1), "s")
