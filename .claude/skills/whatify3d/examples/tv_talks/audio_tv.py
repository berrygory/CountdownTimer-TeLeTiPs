"""Sound design for the TV story, mixed under the provided narration. numpy only.
Usage: python3 audio_tv.py plan_dump.json narration.mp3 out.wav
"""
import sys, json, subprocess, wave
import numpy as np

P = json.load(open(sys.argv[1])); SR = 48000; DUR = P['DUR']
N = int(SR * DUR); t = np.arange(N) / SR
rng = np.random.default_rng(5)

def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
def seg(t0, dur): i0 = max(0, int(t0 * SR)); i1 = min(N, int((t0 + dur) * SR)); return i0, i1
def add(buf, t0, sig, g=1.0):
    i0 = int(t0 * SR); i1 = min(N, i0 + len(sig))
    if i0 < N and i1 > i0: buf[i0:i1] += g * sig[: i1 - i0]
def env(n, a=0.005, d=0.1):
    tt = np.arange(n) / SR; return np.minimum(1, tt / a) * np.exp(-tt / d)
def noise(n): return rng.standard_normal(n)

sfx = np.zeros(N); bed = np.zeros(N)
# ---- bed: house hum + slow drone that grows toward the ending
bed += 0.03 * np.sin(2 * np.pi * 50 * t) + 0.012 * np.sin(2 * np.pi * 100 * t)
dr = (0.045 * np.sin(2 * np.pi * 55 * t) + 0.03 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.13 * t)) + 0.02 * np.sin(2 * np.pi * 61.7 * t))
bed += dr * (0.6 + 0.8 * np.clip(t / DUR, 0, 1))
room = lp(noise(N) * 0.02, 700); bed += room

tv = P['tv']
def tv_mode_at(x):
    m = {'mode': 'show'};
    for e in tv:
        if e['t'] <= x: m = e['st']
        else: break
    return m
# ---- TV show audio (cartoon bleeps + boings) until "The sound stops"
stop_t = next(e['t'] for e in tv if e['st']['mode'] == 'static')  # first static = voice/sound stop region
freeze_t = next(e['t'] for e in tv if e['st']['mode'] == 'freeze')
melody = [523, 659, 784, 659, 587, 698, 880, 698]
for k in range(int(stop_t / 0.18)):
    t0 = k * 0.18
    if t0 > freeze_t + 0.6: break
    f = melody[k % len(melody)] * (1 if (k // 8) % 2 == 0 else 1.122)
    n = int(0.15 * SR); tt = np.arange(n) / SR
    add(sfx, t0, np.sign(np.sin(2 * np.pi * f * tt)) * env(n, 0.003, 0.06), 0.035)
for k in range(1, 40):
    tb = k * np.pi / 3.2
    if tb > freeze_t: break
    n = int(0.25 * SR); tt = np.arange(n) / SR
    add(sfx, tb, np.sin(2 * np.pi * (180 + 500 * np.exp(-tt * 18)) * tt) * env(n, 0.002, 0.08), 0.08)
# ---- TV states: static hiss, text ticks, wave buzz, feed hum, porch crickets, power-off
for i, e in enumerate(tv):
    st, t0 = e['st'], e['t']; t1 = tv[i + 1]['t'] if i + 1 < len(tv) else DUR
    i0, i1 = seg(t0, t1 - t0); n = i1 - i0
    if n <= 0: continue
    m = st['mode']
    if m == 'static':
        hiss = noise(n); hiss = hiss - lp(hiss, 1800); sfx[i0:i1] += 0.06 * st.get('amt', 1) * hiss * np.minimum(1, np.arange(n) / (0.02 * SR))
    if m == 'text':
        txt = st['text']; dur = st.get('dur', 0.5) or 0.5
        for c in range(len(txt)):
            if txt[c] == ' ': continue
            k = int(0.03 * SR); tt = np.arange(k) / SR
            add(sfx, t0 + dur * c / max(1, len(txt)), np.sin(2 * np.pi * 1450 * tt) * env(k, 0.001, 0.012), 0.05)
        sfx[i0:i1] += 0.012 * np.sin(2 * np.pi * 120 * t[i0:i1])
        if st.get('shake'): sfx[i0:i1] += 0.025 * (noise(n) - lp(noise(n), 2500))
    if m == 'rules':
        dd = st.get('dur', 0.01)
        if dd > 0.1:
            for c in range(7):
                k = int(0.05 * SR); tt = np.arange(k) / SR; add(sfx, t0 + dd * c / 7, np.sin(2 * np.pi * 980 * tt) * env(k, 0.001, 0.02), 0.06)
    if m == 'wave':
        x = t[i0:i1]; sfx[i0:i1] += 0.03 * np.sign(np.sin(2 * np.pi * (110 + 40 * np.sin(2 * np.pi * 5 * x)) * x)) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * x))
    if m == 'feed':
        sfx[i0:i1] += 0.01 * np.sin(2 * np.pi * 60 * t[i0:i1]) + 0.012 * (noise(n) - lp(noise(n), 3000))
        k = int(0.04 * SR); add(sfx, t0, noise(k) * env(k, 0.001, 0.01), 0.25)  # channel click
    if m == 'porch':
        x = t[i0:i1]; sfx[i0:i1] += 0.01 * np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 22 * x) > 0.6) * (np.sin(2 * np.pi * 0.9 * x) > 0)
    if m == 'off':
        k = int(0.7 * SR); tt = np.arange(k) / SR
        add(sfx, t0, np.sin(2 * np.pi * (2400 * np.exp(-tt * 5) + 60) * tt) * np.exp(-tt * 4), 0.12)
        add(sfx, t0 + 0.6, noise(int(0.02 * SR)) * env(int(0.02 * SR), 0.001, 0.005), 0.4)
# ---- glitches
for g in P['glitches']:
    k = int(max(0.08, g['dur']) * SR); x = np.round(noise(k) * 2) / 2
    add(sfx, g['t'], x * np.minimum(1, np.arange(k) / 200) * np.linspace(1, 0.3, k), 0.12 * min(1.5, g['amt'] / 60))
    tt = np.arange(k) / SR; add(sfx, g['t'], np.sign(np.sin(2 * np.pi * (900 - 600 * tt / tt[-1]) * tt)), 0.03)
# ---- remote clicks, knocks, label stamps, cards, slams, entity steps, stings
for s in P['shots']:
    if s['type'] == 'remote' and s['p'].get('press', 0) >= 0.5:
        k = int(0.03 * SR); add(sfx, s['a'] + 0.35, noise(k) * env(k, 0.0005, 0.006), 0.5)
def knock(t0, g=1.0):
    k = int(0.18 * SR); tt = np.arange(k) / SR
    add(sfx, t0, (np.sin(2 * np.pi * 95 * tt) + 0.5 * lp(noise(k), 900) * 3) * env(k, 0.001, 0.045), 0.55 * g)
for l in P['labels']:
    k = int(0.3 * SR); tt = np.arange(k) / SR
    add(sfx, l['t'], np.sin(2 * np.pi * (55 + 40 * np.exp(-tt * 30)) * tt) * env(k, 0.002, 0.11), 0.28)
    if l['text'].startswith('KNOCK'):
        for d in (0, 0.24, 0.48, 1.35, 1.59, 1.83): knock(l['t'] + d)
for c in P['cards']:
    k = int(0.12 * SR); add(sfx, c['a'], np.round(noise(k) * 2) / 2 * np.linspace(1, 0, k), 0.18)
    k = int(0.35 * SR); add(sfx, c['a'], lp(noise(k), 4000) * np.sin(np.linspace(0, np.pi, k)), 0.12)
    for w in c['words']:
        k = int(0.02 * SR); add(sfx, w['at'], noise(k) * env(k, 0.0005, 0.004), 0.25)
    k = int(0.3 * SR); tt = np.arange(k) / SR; add(sfx, c['punchAt'], np.sin(2 * np.pi * (48 + 30 * np.exp(-tt * 30)) * tt) * env(k, 0.002, 0.11), 0.4)
for s in P['slams']:
    k = int(1.6 * SR); tt = np.arange(k) / SR; q = 0.6 if s.get('quiet') else 1.0
    add(sfx, s['t'], np.sin(2 * np.pi * (38 + 70 * np.exp(-tt * 22)) * tt) * env(k, 0.002, 0.5), 0.9 * q)
    add(sfx, s['t'], lp(noise(k), 2500) * env(k, 0.001, 0.12), 0.35 * q)
    k2 = int(0.7 * SR); sw = (noise(k2) - lp(noise(k2), 1200)) * np.linspace(0, 1, k2) ** 2; add(sfx, s['t'] - 0.7, sw, 0.08 * q)
prev = -1
for e in P['ent']:
    st = e['st']
    if 'step' in st and st['step'] >= 1 and st['step'] != prev:
        k = int(0.5 * SR); tt = np.arange(k) / SR; add(sfx, e['t'], np.sin(2 * np.pi * 70 * tt) * env(k, 0.01, 0.2) + 0.3 * lp(noise(k), 300) * env(k, 0.01, 0.15), 0.35)
    if 'step' in st: prev = st['step']
    if st.get('sitter') in ('feed', 'real') or st.get('look', 0) >= 1:
        k = int(1.8 * SR); tt = np.arange(k) / SR
        add(sfx, e['t'], (np.sin(2 * np.pi * 1244 * tt) + np.sin(2 * np.pi * 1318 * tt) + 0.7 * np.sin(2 * np.pi * 311 * tt)) * env(k, 0.05, 0.7) * (1 + 0.4 * np.sin(2 * np.pi * 6 * tt)), 0.03)
# heartbeat through rule 6
r6 = next(c for c in P['cards'] if c['num'] == '06'); r7 = next(c for c in P['cards'] if c['num'] == '07')
for tb in np.arange(r6['b'] + 4.0, r7['a'] - 0.3, 0.82):
    for d, g in ((0, 0.45), (0.17, 0.3)):
        k = int(0.25 * SR); tt = np.arange(k) / SR; add(sfx, tb + d, np.sin(2 * np.pi * 52 * tt) * env(k, 0.004, 0.07), g)
# ---- narration
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
vo = np.frombuffer(raw, np.float32).astype(np.float64)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
vo_gain = 10 ** (10 / 20)  # narration is quiet (-25.5 LUFS); lift before mixing
v *= vo_gain
# duck the bed + sustained sfx under speech
envv = lp(np.abs(v), 8); duck = 1 - 0.55 * np.clip(envv / (np.percentile(envv, 90) + 1e-9), 0, 1)
mix = v + (0.30 * bed + 0.62 * sfx) * duck
# silence after the end card
mix *= np.clip((DUR - 0.2 - t) / 0.6, 0, 1)
mix /= max(1e-9, np.abs(mix).max()) / 0.95
st = np.stack([mix, mix], 1)
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3], 'dur', DUR)
if len(sys.argv) > 4:
    k = 0.95 / max(1e-9, np.abs(v + (0.30 * bed + 0.62 * sfx) * duck).max())
    def lufs_proxy(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    vo_s = v * k; bg_s = (0.30 * bed + 0.62 * sfx) * duck * k
    print('VO rms dB', round(lufs_proxy(vo_s), 1), '| background rms dB', round(lufs_proxy(bg_s), 1), '| bg peak dB', round(20 * np.log10(np.abs(bg_s).max()), 1), '| VO peak dB', round(20 * np.log10(np.abs(vo_s).max()), 1))
