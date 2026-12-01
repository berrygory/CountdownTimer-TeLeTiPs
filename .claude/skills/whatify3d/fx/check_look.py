#!/usr/bin/env python3
"""Measure an image or video against the whatify3d targets.

Usage:  python3 check_look.py [--preset vivid|reference] FILE [FILE ...]
        vivid     (default) = the whatify3d house grade (fx/whatify3d_look.sh PRESET=vivid)
        reference = the measured grade of the original reference video
Needs numpy and Pillow; videos also need ffmpeg on PATH (samples 1 frame/sec).
Targets are whole-video averages (the reference video scores OK on all five);
a single still can legitimately fall outside them.
"""
import subprocess
import sys

import numpy as np
from PIL import Image

W, H = 192, 108
TARGETS = {
    "reference": {  # measured on the reference video (mean in comment)
        "luma": (0.50, 0.57),        # 0.535
        "saturation": (0.22, 0.30),  # 0.251
        "vignette": (0.50, 0.65),    # 0.586 corner/centre brightness
        "black_floor": (0.22, 0.34), # 0.283 5th-percentile luma
        "white_ceiling": (0.74, 0.86),  # 0.795 95th-percentile luma
    },
    "vivid": {      # house look, measured on examples/red_hoodie_teaser (mean in comment)
        "luma": (0.44, 0.54),        # 0.489
        "saturation": (0.29, 0.38),  # 0.342
        "vignette": (0.50, 0.72),    # 0.636 (no darkening along the bottom edge)
        "black_floor": (0.19, 0.30), # 0.260
        "white_ceiling": (0.70, 0.82),  # 0.765
    },
}
args = sys.argv[1:]
preset = "vivid"
if len(args) >= 2 and args[0] == "--preset":
    preset, args = args[1], args[2:]
TARGET = TARGETS[preset]

yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((yy - (H - 1) / 2) / ((H - 1) / 2)) ** 2 + ((xx - (W - 1) / 2) / ((W - 1) / 2)) ** 2)


def frames(path):
    if path.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        yield np.asarray(Image.open(path).convert("RGB").resize((W, H), Image.BOX))
        return
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=1,scale={W}:{H}",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3:
            break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)


def measure(f):
    f = f.astype(np.float32) / 255
    y = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]
    mx, mn = f.max(2), f.min(2)
    return {
        "luma": y.mean(),
        "saturation": ((mx - mn) / np.maximum(mx, 1e-6)).mean(),
        "vignette": y[r > 1.15].mean() / max(y[r < 0.4].mean(), 1e-6),
        "black_floor": np.percentile(y, 5),
        "white_ceiling": np.percentile(y, 95),
    }


print(f"targets: {preset}")
for path in args:
    rows = [measure(f) for f in frames(path)]
    if not rows:
        print(f"{path}: no frames read")
        continue
    print(f"\n{path}  ({len(rows)} frame{'s' if len(rows) > 1 else ''})")
    for k, (lo, hi) in TARGET.items():
        v = float(np.mean([m[k] for m in rows]))
        ok = "OK " if lo <= v <= hi else ("LOW" if v < lo else "HIGH")
        print(f"  {k:14s} {v:.3f}   target {lo:.2f}-{hi:.2f}   {ok}")
