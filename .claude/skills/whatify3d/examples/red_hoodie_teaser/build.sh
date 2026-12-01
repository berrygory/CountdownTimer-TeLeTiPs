#!/usr/bin/env bash
# Rebuilds whatify3d_red_hoodie_teaser.mp4 from source.
# Needs: node 18+, Playwright with Chromium (npm i playwright && npx playwright install chromium),
#        ffmpeg, python3 + numpy + Pillow.
set -euo pipefail
cd "$(dirname "$0")"
FX=../../fx
npm install --no-audit --no-fund
node render.mjs frames 0-299                       # 300 scene + overlay PNGs (headless Chromium + three.js)
python3 audio.py sfx_raw.wav                         # synthesized bed + SFX
ffmpeg -v error -y -i sfx_raw.wav -af "loudnorm=I=-15.6:TP=-1.5:LRA=7,volume=-0.8dB" -ar 48000 sfx.wav
ffmpeg -v error -y -framerate 30 -i frames/scene_%04d.png -vf "eq=gamma=1.42:brightness=0.02" \
  -c:v libx264 -crf 8 -pix_fmt yuv444p scene.mp4    # pre-grade exposure
PRESET=vivid "$FX/whatify3d_look.sh" scene.mp4 scene_look.mp4 "CASE 001 · HALLWAY // RULE 1 OF 7"
ffmpeg -v error -y -i scene_look.mp4 -framerate 30 -i frames/over_%04d.png -i sfx.wav -filter_complex \
  "[0:v][1:v]overlay=format=auto,rgbashift=rh=-18:bh=18:gv=5:enable='between(n,210,212)',fade=t=out:st=9.72:d=0.28,format=yuv420p[v]" \
  -map "[v]" -map 2:a -c:v libx264 -crf 17 -preset slow -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart \
  whatify3d_red_hoodie_teaser.mp4
python3 "$FX/check_look.py" whatify3d_red_hoodie_teaser.mp4
