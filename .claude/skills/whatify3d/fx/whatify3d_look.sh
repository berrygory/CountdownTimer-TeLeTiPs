#!/usr/bin/env bash
# whatify3d post look: barrel lens + soft edges + vignette + matte "tape" grade + light grain
# + optional case-file HUD (top-left label, top-right running timecode).
#
# Usage:
#   whatify3d_look.sh INPUT OUTPUT ["FILE 112 · LANYARD // RULE 1 OF 7"]
#
# INPUT can be a video or a still (png/jpg). Audio is copied unchanged.
# Set FONT=/path/to/Montserrat-SemiBold.ttf to choose the HUD font.
# Set STRENGTH=0.5 for a lighter lens/vignette (1.0 = full).
# PRESET picks the grade:
#   vivid     (default) house look: the reference grade with less fog (blacks lifted less,
#             vignette fades out toward the bottom edge,
#             whites capped less) and more vibrant, saturated colour.
#   reference the measured grade of the reference video (lifted matte blacks, low contrast).
set -euo pipefail

in="$1"; out="$2"; hud="${3:-}"
S="${STRENGTH:-1.0}"
P="${PRESET:-vivid}"

read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height \
  -of csv=p=0:s=x "$in" | tr x ' ')

# Scale the parameters by STRENGTH.
k1=$(awk -v s="$S" 'BEGIN{printf "%.3f", -0.22*s}')
k2=$(awk -v s="$S" 'BEGIN{printf "%.3f", -0.03*s}')
blur=$(awk -v s="$S" -v h="$H" 'BEGIN{printf "%.1f", 9*s*h/1080}')
vang=$(awk -v s="$S" 'BEGIN{printf "%.3f", 0.20+0.55*s}')
sat=$(awk -v s="$S" 'BEGIN{printf "%.3f", 1+0.15*s}')
con=$(awk -v s="$S" 'BEGIN{printf "%.3f", 1-0.05*s}')
rmin=$(awk -v s="$S" 'BEGIN{printf "%.3f", 0.13*s}'); gmin=$(awk -v s="$S" 'BEGIN{printf "%.3f", 0.18*s}'); bmin=$(awk -v s="$S" 'BEGIN{printf "%.3f", 0.15*s}')
rmax=$(awk -v s="$S" 'BEGIN{printf "%.3f", 1-0.06*s}'); gmax=$(awk -v s="$S" 'BEGIN{printf "%.3f", 1-0.08*s}'); bmax=$(awk -v s="$S" 'BEGIN{printf "%.3f", 1-0.10*s}')
crop=$(awk -v s="$S" 'BEGIN{printf "%.4f", 1-0.07*s}')

# Radial edge mask: 0 in the centre, 1 at the corners (drives the edge blur).
# Rendered once to a temp PNG; maskedmerge repeats it for every frame.
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
ffmpeg -v error -y -f lavfi -i "color=c=black:s=${W}x${H}:d=1" -frames:v 1 \
  -vf "format=gray,geq=lum='255*pow(clip((hypot((X-W/2)/(W/2)\,(Y-H/2)/(H/2))-0.45)/0.75\,0\,1)\,1.3)'" "$tmp/mask.png"
# Vivid vignette gain map: the same falloff as ffmpeg's vignette in the top half, fading out
# toward the bottom edge (no dark band along the bottom of the screen; bottom corners only lightly shaded).
ffmpeg -v error -y -f lavfi -i "color=c=white:s=${W}x${H}:d=1" -frames:v 1 \
  -vf "format=gray,vignette=angle=${vang},geq=lum='if(lte(Y\,H/2)\,p(X\,Y)\,255-(255-p(X\,H/2))*(1-0.88*(3*pow((Y-H/2)/(H/2)\,2)-2*pow((Y-H/2)/(H/2)\,3))))'" "$tmp/shade.png"

fc="[0:v]lenscorrection=k1=${k1}:k2=${k2}:i=bilinear,crop=iw*${crop}:ih*${crop},scale=${W}:${H},format=gbrp,split[s][b];"
fc+="[b]gblur=sigma=${blur}[bl];[1:v]format=gbrp[m];[s][bl][m]maskedmerge,format=rgb24,"
if [[ "$P" == "reference" ]]; then
  fc+="vignette=angle=${vang},eq=saturation=${sat}:contrast=${con},"
  fc+="colorlevels=romin=${rmin}:gomin=${gmin}:bomin=${bmin}:romax=${rmax}:gomax=${gmax}:bomax=${bmax},"
  fc+="noise=alls=3:allf=t"
elif [[ "$P" == "vivid" ]]; then
  fc+="format=gbrp[pre];[2:v]format=gbrp[sh];[pre][sh]blend=all_mode=multiply,format=rgb24,"
  fc+="eq=saturation=1.50:contrast=0.96,"
  fc+="colorlevels=romin=0.055:gomin=0.075:bomin=0.065:romax=0.975:gomax=0.965:bomax=0.95,"
  fc+="noise=alls=3:allf=t"
else
  echo "unknown PRESET '$P' (use vivid or reference)" >&2; exit 1
fi

if [[ -n "$hud" ]]; then
  fontopt=""; [[ -n "${FONT:-}" ]] && fontopt="fontfile='${FONT}':"
  fs=$(( H * 14 / 1080 )); m=$(( H * 32 / 1080 ))
  esc=${hud//:/\\:}
  fc+=",drawtext=${fontopt}text='${esc}':x=${m}*1.6:y=${m}:fontsize=${fs}:fontcolor=white@0.45:shadowcolor=black@0.25:shadowx=1:shadowy=1"
  fc+=",drawtext=${fontopt}timecode='00\:00\:00\:00':rate=30:x=w-tw-${m}*1.6:y=${m}:fontsize=${fs}:fontcolor=white@0.45"
fi

case "${out,,}" in
  *.png|*.jpg|*.jpeg) ffmpeg -v error -y -i "$in" -i "$tmp/mask.png" -i "$tmp/shade.png" -filter_complex "$fc" -frames:v 1 "$out" ;;
  *) ffmpeg -v error -y -i "$in" -i "$tmp/mask.png" -i "$tmp/shade.png" -filter_complex "$fc" -map 0:a? -c:a copy \
       -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p "$out" ;;
esac
echo "wrote $out"
