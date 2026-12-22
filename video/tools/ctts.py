"""Cartesia TTS helper. The key is read from ~/.config/bankervideo/cartesia.key and never printed."""
import json, pathlib, urllib.request
KEY = pathlib.Path.home().joinpath(".config/bankervideo/cartesia.key").read_text().strip()
H = {"Authorization": f"Bearer {KEY}", "Cartesia-Version": "2026-08-14", "Content-Type": "application/json"}
def bytes_tts(text, voice, speed=1.0, model="sonic-3.6", locale="en"):
    body = {"model_id": model, "transcript": text, "voice": voice, "language": locale,
            "output_format": {"container": "wav", "encoding": "pcm_s16le", "sample_rate": 44100},
            "generation_config": {"speed": speed, "volume": 1}}
    req = urllib.request.Request("https://api.cartesia.ai/tts/bytes", json.dumps(body).encode(), H)
    with urllib.request.urlopen(req, timeout=120) as r: return r.read()
