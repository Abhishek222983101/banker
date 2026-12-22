#!/usr/bin/env bash
# Two-pass loudness normalisation to -14 LUFS / -1 dBTP, web copy, and automatic QA. Usage: tools/finish.sh [raw.mp4]
set -euo pipefail
RAW=${1:-/tmp/fv-render/raw.mp4}; OUT=out; mkdir -p $OUT
M=$(ffmpeg -hide_banner -nostats -i "$RAW" -af loudnorm=I=-14:TP=-1:LRA=7:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$RAW" -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=7:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000,alimiter=limit=0.89:level=disabled" -c:a aac -b:a 192k -movflags +faststart $OUT/banker-demo.mp4
ffmpeg -y -loglevel error -i $OUT/banker-demo.mp4 -c:v libx264 -preset slow -crf 24 -c:a aac -b:a 160k -movflags +faststart $OUT/banker-demo-web.mp4
echo "--- QA"; ffprobe -v error -show_entries format=duration,size -of default=nw=1 $OUT/banker-demo.mp4
ffmpeg -hide_banner -nostats -i $OUT/banker-demo.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|LRA:|Peak:)" | tail -3
echo "black frames:"; ffmpeg -hide_banner -nostats -i $OUT/banker-demo.mp4 -vf blackdetect=d=0.3:pix_th=0.05 -an -f null - 2>&1 | grep -c black_start || true
echo "freezes >4s:"; ffmpeg -hide_banner -nostats -i $OUT/banker-demo.mp4 -vf freezedetect=n=-55dB:d=4 -an -f null - 2>&1 | grep -E "freeze_(start|duration)" | paste - - | head -8 || true
echo "silences >0.6s in the audio:"; ffmpeg -hide_banner -nostats -i $OUT/banker-demo.mp4 -af silencedetect=n=-45dB:d=0.6 -vn -f null - 2>&1 | grep -c silence_start || true
