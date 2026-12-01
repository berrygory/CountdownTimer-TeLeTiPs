import json, subprocess, sys, os
from PIL import Image, ImageDraw
P = json.load(open(sys.argv[1])); V = sys.argv[2]; out = sys.argv[3]
mids = sorted(set(int(((s['a'] + s['b']) / 2) * 30) for s in P['shots']))
W, H = 384, 216
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', V, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
fs = W * H * 3; n = len(raw) // fs
want = set(mids); tiles = {}
for i in mids:
    if i < n: tiles[i] = Image.frombytes('RGB', (W, H), raw[i * fs:(i + 1) * fs])
per, cols = 30, 6
keys = sorted(tiles)
for k in range(0, len(keys), per):
    ch = keys[k:k + per]; rows = (len(ch) + cols - 1) // cols
    sh = Image.new('RGB', (cols * W, rows * (H + 14)), (15, 15, 15)); d = ImageDraw.Draw(sh)
    for j, f in enumerate(ch):
        x, y = (j % cols) * W, (j // cols) * (H + 14)
        sh.paste(tiles[f], (x, y + 14)); s = next(s for s in P['shots'] if s['a'] <= f / 30 < s['b'])
        d.text((x + 3, y + 1), f"#{keys.index(f)} {f/30:.1f}s {s['type']}", fill=(255, 255, 0))
    sh.save(f'{out}_{k // per}.jpg', quality=82)
print('frames', n, 'sheets', (len(keys) + per - 1) // per)
