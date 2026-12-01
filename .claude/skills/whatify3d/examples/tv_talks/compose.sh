#!/usr/bin/env bash
# Final composite: concat segments -> pre-exposure -> whatify3d vivid look -> graphics overlay + card glitches -> audio.
set -euo pipefail
cd "$(dirname "$0")"
LOOK="$(cd ../../fx && pwd)/whatify3d_look.sh"
printf "file 'out/seg0_scene.mp4'\nfile 'out/seg1_scene.mp4'\nfile 'out/seg2_scene.mp4'\n" > scene_list.txt
printf "file 'out/seg0_over.mkv'\nfile 'out/seg1_over.mkv'\nfile 'out/seg2_over.mkv'\n" > over_list.txt
ffmpeg -v error -y -f concat -safe 0 -i scene_list.txt -c copy scene_all.mp4
ffmpeg -v error -y -f concat -safe 0 -i over_list.txt -c copy over_all.mkv
ffmpeg -v error -y -i scene_all.mp4 -vf "eq=gamma=1.42:brightness=0.02" -c:v libx264 -crf 10 -preset veryfast -pix_fmt yuv444p scene_pre.mp4
PRESET=vivid "$LOOK" scene_pre.mp4 scene_look.mp4
G=$(cat glitch_expr.txt)
ffmpeg -v error -y -i scene_look.mp4 -i over_all.mkv -i mix_final.wav -filter_complex \
  "[0:v][1:v]overlay=format=auto,rgbashift=rh=-18:bh=18:gv=5:enable='${G}',format=yuv420p[v]" \
  -map "[v]" -map 2:a -c:v libx264 -crf 17 -preset slow -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart \
  if_your_tv_talks_to_you_whatify3d.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of compact if_your_tv_talks_to_you_whatify3d.mp4
