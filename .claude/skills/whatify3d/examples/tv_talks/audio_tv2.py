"""Soundtrack v2: mood-driven score + richer ambience/SFX under the narration (voice -2.5 dB vs v1, quieter static).
Usage: python audio_tv2.py plan_dump.json www/timing.json narration.mp3 outdir
Writes outdir/{vo,music,sfx,amb}.wav stems and outdir/mix.wav.
"""
import sys, json, re, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

P = json.load(open(sys.argv[1])); TM = json.load(open(sys.argv[2])); NARR = sys.argv[3]; OUT = sys.argv[4]
SR = 48000; DUR = P['DUR']; N = int(SR * DUR); t = np.arange(N, dtype=np.float64) / SR
rng = np.random.default_rng(23)

# ---------- timing helpers ----------
lines = TM['lines']; words = TM['words']
def L(prefix):
    for l in lines:
        if l['text'].lower().startswith(prefix.lower()): return l['start']
    raise KeyError(prefix)
def Wd(prefix, w):
    li = next(l['i'] for l in lines if l['text'].lower().startswith(prefix.lower()))
    nw = re.sub(r"[^a-z']", '', w.lower())
    for x in words:
        if x['line'] == li and re.sub(r"[^a-z']", '', x['w'].lower()) == nw: return x['s']
    raise KeyError((prefix, w))
cards = {c['num']: c for c in P['cards']}
R = {k: cards[f'0{k}']['a'] for k in range(1, 8)}
END = L('Now you understand')

# ---------- dsp helpers ----------
def filt(x, kind, f, order=2):
    sos = butter(order, f, btype=kind, fs=SR, output='sos'); return sosfilt(sos, x)
def seg(t0, t1): return max(0, int(t0 * SR)), min(N, int(t1 * SR))
def env_ar(n, a, r):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)[:n]; e[-nr:] *= np.linspace(1, 0, nr)[-min(nr, n):] if nr <= n else np.linspace(1, 0, n)
    return e
def dec(n, a, d): tt = np.arange(n) / SR; return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / d)
class Bus:
    def __init__(s): s.L = np.zeros(N); s.R = np.zeros(N)
    def add(s, t0, sig, g=1.0, pan=0.0):
        i0 = int(t0 * SR); i1 = min(N, i0 + len(sig))
        if i0 < 0: sig = sig[-i0:]; i0 = 0
        if i1 <= i0: return
        gl, gr = g * np.sqrt(0.5 * (1 - pan)), g * np.sqrt(0.5 * (1 + pan))
        s.L[i0:i1] += gl * sig[:i1 - i0]; s.R[i0:i1] += gr * sig[:i1 - i0]
    def addspan(s, t0, t1, fn, g=1.0, pan=0.0, a=0.3, r=0.6):
        i0, i1 = seg(t0, t1)
        if i1 <= i0: return
        x = fn(t[i0:i1]) * env_ar(i1 - i0, a, r); s.add(t0, x, g, pan)
music, sfx, amb = Bus(), Bus(), Bus()
crk = Bus()  # creaks: generated but NOT mixed (removed on request)
def nz(n): return rng.standard_normal(n)
NOTE = lambda name: {'A1': 55, 'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98, 'A2': 110, 'B2': 123.47, 'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196, 'A3': 220, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392, 'A4': 440, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880, 'B5': 987.77, 'C6': 1046.5, 'E6': 1318.5}[name]

# ---------- score primitives ----------
def pad(t0, t1, notes, g, a=1.5, r=2.0, cutoff=1400, det=0.004, trem=0.0, pan=0.0):
    i0, i1 = seg(t0, t1); x = np.zeros(i1 - i0); tt = t[i0:i1]
    for f in notes:
        for d in (-det, 0, det):
            ph = 2 * np.pi * f * (1 + d) * tt; x += (2 * ((ph / (2 * np.pi)) % 1) - 1) * 0.33
    x = filt(x, 'low', cutoff) * env_ar(len(x), a, r)
    if trem: x *= 1 - trem * 0.5 * (1 + np.sin(2 * np.pi * 4.5 * tt))
    music.add(t0, x / max(1, len(notes)), g * 0.9, pan - 0.25); music.add(t0, np.roll(x, 240) / max(1, len(notes)), g * 0.9, pan + 0.25)
def drone(t0, t1, f, g, a=2.0, r=2.0):
    i0, i1 = seg(t0, t1); tt = t[i0:i1]
    x = np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.004 * tt + 1) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) + 0.12 * filt(nz(len(tt)), 'low', 300)
    music.add(t0, x * env_ar(len(x), a, r) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.13 * tt)), g)
def pulse(t0, t1, bpm, f, g, decay=0.18, grow=0.0):
    step = 60 / bpm; k = 0
    while t0 + k * step < t1:
        n = int(0.5 * SR); tt = np.arange(n) / SR
        x = np.sin(2 * np.pi * (f + 40 * np.exp(-tt * 30)) * tt) * dec(n, 0.003, decay)
        music.add(t0 + k * step, x, g * (1 + grow * k * step / max(0.1, t1 - t0))); k += 1
def ticks(t0, t1, rate, g, f=3200, bus=None):
    bus = bus or amb; k = 0
    while t0 + k / rate < t1:
        n = int(0.02 * SR); x = filt(nz(n), 'band', [f * (0.8 if k % 2 else 1.0), f * 1.4]) * dec(n, 0.0005, 0.004); bus.add(t0 + k / rate, x, g, 0.35); k += 1
def bell(f, n_sec=1.6):
    n = int(n_sec * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 3) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 6)) * dec(n, 0.002, 0.55)
def musicbox(t0, seq, step, g, detune=0.0, rev=False, pan=0.15):
    for k, nm in enumerate(seq):
        if nm is None: continue
        f = NOTE(nm) * (1 + detune * (rng.random() - 0.5)); x = bell(f)
        if rev: x = x[::-1]
        music.add(t0 + k * step, x, g, pan if k % 2 else -pan)
def cluster(t0, t1, base, g, n=5, spread=1.2, a=None, cresc=True, pan=0.0):
    i0, i1 = seg(t0, t1); tt = t[i0:i1] - t0; x = np.zeros(i1 - i0)
    for k in range(n):
        f = base * 2 ** ((k * spread / n - spread / 2) / 12); vib = 1 + 0.004 * np.sin(2 * np.pi * (5 + k * 0.3) * tt + k)
        x += np.sin(2 * np.pi * f * vib * tt) + 0.3 * np.sin(4 * np.pi * f * vib * tt)
    shape = (np.clip(tt / max(0.1, tt[-1] if len(tt) else 1), 0, 1) ** 1.6) if cresc else np.ones_like(tt)
    x = x / n * shape * env_ar(len(x), a if a is not None else 0.4, 0.25); music.add(t0, x, g, pan)
def riser(t0, t1, g):
    i0, i1 = seg(t0, t1); tt = t[i0:i1] - t0; d = max(0.1, t1 - t0); u = tt / d
    x = filt(nz(len(tt)), 'high', 800) * u ** 2 * 0.6 + np.sin(2 * np.pi * (200 * tt + 900 * tt ** 2 / (2 * d))) * u ** 2.5 * 0.5
    music.add(t0, x, g)
def hit(tt0, g, low=42, bus=None):
    bus = bus or music; n = int(2.2 * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * (low + 70 * np.exp(-tt * 18)) * tt) * dec(n, 0.002, 0.65) + 0.35 * filt(nz(n), 'low', 2200) * dec(n, 0.001, 0.09)
    bus.add(tt0, x, g)
def rev_swell(t_end, d, g, f=220):
    n = int(d * SR); tt = np.arange(n) / SR; u = tt / d
    x = (filt(nz(n), 'band', [f, f * 8]) * 0.6 + np.sin(2 * np.pi * f * tt) * 0.5) * u ** 3
    music.add(t_end - d, x, g)
def whispers(t0, t1, g, pan_sweep=True):
    i0, i1 = seg(t0, t1); tt = t[i0:i1] - t0; n = len(tt)
    src = nz(n); syl = (np.sin(2 * np.pi * 4.7 * tt + 3 * np.sin(2 * np.pi * 0.6 * tt)) > 0.2).astype(float); syl = filt(syl, 'low', 25)
    x = filt(src, 'band', [1500, 5200]) * 0.7 + filt(src, 'band', [600, 1300]) * 0.35
    x *= syl * env_ar(n, 0.8, 0.8)
    if pan_sweep:
        pan = np.sin(2 * np.pi * 0.25 * tt); amb.L[i0:i1] += g * x * np.sqrt(0.5 * (1 - pan)); amb.R[i0:i1] += g * x * np.sqrt(0.5 * (1 + pan))
    else: amb.add(t0, x, g)
CREAKS = []
def creak(tt0, g, pan=0.0, dur=None):
    CREAKS.append(round(tt0, 2))
    d = dur or (0.35 + rng.random() * 0.5); n = int(d * SR); tt = np.arange(n) / SR
    f = 160 + 120 * rng.random() + 60 * np.sin(2 * np.pi * (2 + rng.random() * 3) * tt)
    ph = np.cumsum(f) / SR; x = (2 * (ph % 1) - 1) * (0.5 + 0.5 * (np.sin(2 * np.pi * 37 * tt) > 0))
    x = filt(x, 'band', [300, 2200]) * env_ar(n, 0.05, 0.12); crk.add(tt0, x, g, pan)
def knock(tt0, g):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    sfx.add(tt0, (np.sin(2 * np.pi * 95 * tt) + 1.5 * filt(nz(n), 'low', 900)) * dec(n, 0.001, 0.045), g, 0.6)

# ================= SCORE (mood timeline) =================
freeze = next(e['t'] for e in P['tv'] if e['st']['mode'] == 'freeze')
stops = Wd('The sound stops', 'stops')
# --- HOOK: cozy -> wrong
pad(0, stops, [NOTE('C3'), NOTE('E3'), NOTE('G3'), NOTE('B3')], 0.5, a=0.8, r=0.05, cutoff=1800)
musicbox(0.3, ['E5', 'G5', 'C6', 'G5', 'E5', 'G5', 'D5', None, 'E5'], 0.42, 0.18)
ticks(0, R[1], 1.0, 0.25)  # living-room clock
t_voice = L('Then a voice comes')
drone(t_voice, R[1] + 0.2, NOTE('A1'), 0.55, a=1.2)
cluster(t_voice, L('It says your name') + 0.2, NOTE('E5'), 0.22)
hit(L('It says your name'), 0.35, low=55); musicbox(L('It says your name') + 0.05, ['A5'], 0.3, 0.25, detune=0.04)
pulse(L('You grab the remote'), L('"Don\'t turn me off'), 60, 48, 0.55)
riser(L('You grab the remote') + 1.0, L('"Don\'t turn me off'), 0.3); hit(L('"Don\'t turn me off'), 0.85)
arp_t0 = L('Then seven rules')
for k in range(int((R[1] - arp_t0) / 0.3)):
    f = [NOTE('A3'), NOTE('C4'), NOTE('E4'), NOTE('A4'), NOTE('E4'), NOTE('C4')][k % 6]; n = int(0.28 * SR); tt = np.arange(n) / SR
    x = filt(2 * ((f * tt) % 1) - 1, 'low', 1600) * dec(n, 0.003, 0.12); music.add(arp_t0 + k * 0.3, x, 0.16 + 0.12 * k / 18, 0.3 if k % 2 else -0.3)
pulse(arp_t0, R[1], 100, 45, 0.4, grow=0.8); riser(R[1] - 1.6, R[1], 0.35)
# --- RULE 1: uneasy
drone(R[1], R[2], NOTE('D2'), 0.5)
pulse(R[1] + 0.5, Wd('The screen might start', 'glitching'), 66, 44, 0.45)
pad(R[1] + 0.5, L('Ignore it'), [NOTE('D4'), NOTE('F4'), NOTE('G#4') if False else 415.3], 0.28, cutoff=1100, trem=0.4)
ign = L('Ignore it'); hit(ign, 0.5, low=38)
pad(ign + 0.6, R[2], [NOTE('D3'), NOTE('F3'), NOTE('A3'), 311.1], 0.3, cutoff=900, trem=0.2)
yet = Wd("You don't know what's in your room", 'yet'); rev_swell(yet, 1.6, 0.4); hit(yet, 0.55, low=36)
# --- RULE 2: creepy lullaby + whispers
drone(R[2], R[3], NOTE('A1'), 0.45)
lull = ['A4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4', None, 'E4', 'A4', 'B4', 'C5', 'B4', 'G4', 'A4', None]
musicbox(L('At first, it will ask'), lull, 0.38, 0.2, detune=0.02)
for q in ('"Are you alone', '"Can you hear me', '"Please help me'): musicbox(L(q), ['E6'], 0.3, 0.16, detune=0.03)
da = L("Don't answer"); hit(da, 0.45, low=40)
musicbox(L('Your brain naturally') + 0.3, lull, 0.52, 0.17, detune=0.06)
cluster(L("But this isn't a normal"), L('The more you answer') + 0.4, NOTE('C5'), 0.3)
whispers(L('The more you answer'), R[3], 0.22)
pulse(L('And eventually, it might start talking'), R[3], 80, 45, 0.45, grow=0.6); rev_swell(R[3], 2.0, 0.45)
# --- RULE 3: mechanical tension
drone(R[3], R[4], NOTE('E2'), 0.45)
ticks(R[3], L('And the weird part'), 2.0, 0.3, f=2400, bus=music)
pulse(R[3] + 0.4, L('And the weird part'), 84, 46, 0.45)
for ln in ('One shows your hallway', 'Another shows your kitchen', 'And the next one shows your living room'): hit(L(ln), 0.28, low=70)
cluster(L('And the weird part'), Wd('And the weird part', 'cameras') + 0.1, NOTE('F4'), 0.35, n=6)
hit(Wd('And the weird part', 'cameras'), 0.6, low=36)
drone(Wd('And the weird part', 'cameras'), R[4], NOTE('E2') * 0.5, 0.35)
# --- RULE 4: come closer (rising)
drone(R[4], R[5], NOTE('F2'), 0.42)
pad(R[4] + 0.4, L("Don't."), [NOTE('E5'), NOTE('F5'), NOTE('B5')], 0.15, cutoff=3000, trem=0.5)
cl0, cl1 = L('It might even ask you to come closer'), L('But your reflection')
i0, i1 = seg(cl0, cl1); tt = t[i0:i1] - cl0; u = tt / (cl1 - cl0)
music.add(cl0, np.sin(2 * np.pi * (180 * tt + 160 * tt ** 2 / (2 * (cl1 - cl0)))) * (0.2 + 0.8 * u ** 1.5) * env_ar(len(tt), 0.5, 0.3), 0.3)
dt = L("Don't."); hit(dt, 0.5, low=40)
for k in range(5): rev_swell(L('But your reflection') + 1.2 * (k + 1), 1.0, 0.28, f=300 + 40 * k)
musicbox(L('But your reflection'), ['E5', 'C5', 'A4', 'E5', 'C5', 'A4'], 0.9, 0.14, rev=True)
pulse(L('And sometimes, it will keep moving'), R[5], 96, 46, 0.5, grow=0.7); riser(R[5] - 1.5, R[5], 0.35)
# --- RULE 5: the door (silence for the knocks)
drone(R[5], Wd('Then knocking will come', 'knocking'), NOTE('C2'), 0.4)
pad(R[5] + 0.3, Wd('Then knocking will come', 'knocking') - 0.1, [NOTE('C4'), NOTE('D#4') if False else 311.1, NOTE('G4')], 0.2, cutoff=900, r=0.1)
kn = Wd('Then knocking will come', 'knocking')
for d in (0, 0.26, 0.52, 1.4, 1.66, 1.92): knock(kn + d, 0.75)
fam = L('And a familiar voice')
drone(fam, R[6], NOTE('C2'), 0.5, a=0.6)
musicbox(fam + 0.2, ['C5', 'E5', 'G5', 'F#5' if False else 'F5', 'E5'], 0.45, 0.16, detune=0.08)
for k in range(2): sfx.add(L("Don't open it") + 0.1 + k * 0.35, filt(nz(int(0.25 * SR)), 'band', [700, 3000]) * dec(int(0.25 * SR), 0.003, 0.05), 0.5, 0.6)  # handle rattle
hit(L("Don't open it"), 0.5, low=40)
cluster(L('And that person'), R[6], NOTE('D4'), 0.38, n=6, spread=1.5)
# --- RULE 6: heaviest
drone(R[6], R[7], NOTE('A1'), 0.6)
pulse(R[6] + 0.4, Wd("Don't turn around", 'turn') - 0.05, 90, 44, 0.55, grow=0.5)
cluster(L('And there will be someone standing'), Wd("Don't turn around", 'turn'), NOTE('A4'), 0.32, n=7, spread=1.0)
for e in P['ent']:
    if 'step' in e['st'] and e['st']['step'] >= 1 and R[6] < e['t'] < R[7]: creak(e['t'], 0.5, pan=-0.5, dur=0.6)
dta = Wd("Don't turn around", 'turn')
kw = L('Keep watching the screen')
pulse(kw, R[7] - 0.2, 104, 44, 0.6, grow=0.6)
pad(kw, R[7], [NOTE('E5'), NOTE('F5')], 0.18, cutoff=4000, trem=0.6)
riser(R[7] - 2.0, R[7], 0.4)
# --- RULE 7: false calm -> climax
drone(R[7], L('You might finally want to relax') - 1.2, NOTE('D2'), 0.35)
pad(L('Eventually, the screen will show an empty'), L('"You\'re safe now') - 0.2, [NOTE('A4'), NOTE('E5')], 0.12, cutoff=2500)
safe = L('"You\'re safe now'); trust = Wd('But trust me', "don't")
pad(safe, trust - 0.02, [NOTE('C3'), NOTE('G3'), NOTE('C4'), NOTE('E4'), NOTE('G4')], 0.42, a=1.4, r=0.02, cutoff=2200)  # fake relief
musicbox(safe + 0.6, ['C5', 'E5', 'G5', 'C6'], 0.55, 0.15)
hit(trust, 0.9, low=34)
pulse(L('This time, it shows you sitting'), L('"Turn it off'), 100, 45, 0.5, grow=0.8)
drone(L('This time, it shows you sitting'), END, NOTE('A1'), 0.55)
cluster(L("And there's something sitting"), L('Suddenly, you hear your own voice'), NOTE('B4'), 0.32, n=7, spread=1.2)
riser(L('Then a message appears'), L('"I can\'t keep it still'), 0.3)
whispers(L('Suddenly, you hear your own voice'), L('"Turn it off') + 0.6, 0.3, pan_sweep=False)
pulse(L('Suddenly, you hear your own voice'), L('"Turn it off'), 124, 44, 0.6)
hit(L('"Turn it off'), 0.85, low=36)
fl0, fl1 = L('The TV starts flickering'), L('And for the first time, it sounds scared')
for k in range(int((fl1 - fl0) / 0.11)):
    n = int(0.08 * SR); sfx.add(fl0 + k * 0.11 + rng.random() * 0.03, np.round(nz(n) * 2) / 2 * dec(n, 0.001, 0.03), 0.25, rng.uniform(-0.6, 0.6))
sc0 = L('And for the first time, it sounds scared')
i0, i1 = seg(sc0, L('Now you understand')); tt = t[i0:i1] - sc0
music.add(sc0, np.sin(2 * np.pi * NOTE('E6') * (1 + 0.012 * np.sin(2 * np.pi * 7 * tt)) * tt) * env_ar(len(tt), 0.6, 1.2), 0.12)
musicbox(sc0 + 0.4, ['E5', 'D5', 'C5', 'B4', 'A4'], 0.5, 0.14, detune=0.05)
# --- ENDING: sad, eerie; silence after the screen goes black
blk = Wd('Then the screen goes black', 'black')
for (a0, a1, ch) in [(END, END + 3.6, ['A2', 'C3', 'E3']), (END + 3.6, END + 7.2, ['F2', 'A2', 'C3']), (END + 7.2, blk, ['E2', 'G#2' if False else 'B2', 'E3'])]:
    pad(a0, a1 + 0.3, [NOTE(n) for n in ch], 0.34, a=0.8, r=0.3 if a1 != blk else 0.02, cutoff=900)
musicbox(END + 0.5, ['E5', 'C5', 'A4', None, 'B4', 'G#4' if False else 'G4', 'A4', None, 'E5', 'C5', 'B4', 'A4'], 0.85, 0.15, detune=0.03)
sitting = L('And someone sitting right next to you')
drone(sitting, DUR - 0.5, NOTE('A1') * 0.75, 0.45, a=1.6, r=1.5)
creak(sitting + 0.3, 0.6, pan=0.4, dur=0.8)
fin = L('"Finally'); rev_swell(fin, 1.5, 0.5, f=150); hit(fin, 1.0, low=30)

# ================= AMBIENCE =================
amb.add(0, filt(nz(N), 'low', 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t) ** 2), 0.12)              # wind outside
amb.add(0, filt(nz(N), 'low', 900), 0.05)                                                                 # room tone
amb.add(0, 0.25 * np.sin(2 * np.pi * 50 * t) + 0.1 * np.sin(2 * np.pi * 100 * t), 0.05)                  # mains hum
tc = 8.0
while tc < DUR - 3:
    creak(tc, 0.35 + 0.3 * (tc > R[6]), pan=rng.uniform(-0.8, 0.8)); tc += (9 + rng.random() * 12) * (0.55 if tc > R[6] else 1)
ticks(END, DUR - 2, 1.0, 0.22)
# crickets + distant dog in the porch section
for e in P['tv']:
    if e['st']['mode'] == 'porch':
        i0, i1 = seg(e['t'], e['t'] + 2.0); tt = t[i0:i1]
        amb.add(e['t'], np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 22 * tt) > 0.6) * (np.sin(2 * np.pi * 0.9 * tt) > 0), 0.05, 0.5)
for d in (0.0, 0.45): n = int(0.22 * SR); tt = np.arange(n) / SR; amb.add(L('Or someone you haven\'t seen') + d, filt(np.sign(np.sin(2 * np.pi * 420 * tt)), 'band', [400, 1400]) * dec(n, 0.01, 0.06), 0.06, -0.7)
# porch footsteps before the knock
for k in range(4): n = int(0.15 * SR); sfx.add(kn - 1.6 + k * 0.38, filt(nz(n), 'low', 700) * dec(n, 0.002, 0.05), 0.35, 0.6)
# couch creak when the sitter appears + breath behind you
for tt0 in (Wd("And there's something sitting", 'something'), sitting + 1.0): creak(tt0, 0.55, pan=0.45, dur=0.7)
n = int(1.4 * SR); tt = np.arange(n) / SR; amb.add(L('Suddenly, you hear your own voice') + 0.4, filt(nz(n), 'band', [500, 3500]) * np.sin(np.pi * tt / tt[-1]) ** 2, 0.25, 0.3)

# ================= TV + UI SFX (from v1, static much quieter) =================
tv = P['tv']
melody = [523, 659, 784, 659, 587, 698, 880, 698]
for k in range(int(stops / 0.18)):
    t0 = k * 0.18
    if t0 > freeze + 0.6: break
    f = melody[k % 8] * (1 if (k // 8) % 2 == 0 else 1.122); n = int(0.15 * SR); tt = np.arange(n) / SR
    sfx.add(t0, np.sign(np.sin(2 * np.pi * f * tt)) * dec(n, 0.003, 0.06), 0.05)
for k in range(1, 40):
    tb = k * np.pi / 3.2
    if tb > freeze: break
    n = int(0.25 * SR); tt = np.arange(n) / SR; sfx.add(tb, np.sin(2 * np.pi * (180 + 500 * np.exp(-tt * 18)) * tt) * dec(n, 0.002, 0.08), 0.12)
for i, e in enumerate(tv):
    st, t0 = e['st'], e['t']; t1 = tv[i + 1]['t'] if i + 1 < len(tv) else DUR
    i0, i1 = seg(t0, t1); n = i1 - i0
    if n <= 0: continue
    m = st['mode']
    if m == 'static':
        h = filt(nz(n), 'high', 1800); tt = np.arange(n) / SR
        shape = 0.35 + 0.65 * np.exp(-tt / 0.45)        # burst, then settle low
        sfx.add(t0, h * shape * min(1, st.get('amt', 1)) * np.minimum(1, tt / 0.01), 0.07)
    if m == 'text':
        txt = st['text']; dd = st.get('dur', 0.5) or 0.5
        for ci, ch in enumerate(txt):
            if ch == ' ': continue
            k = int(0.03 * SR); tt = np.arange(k) / SR; sfx.add(t0 + dd * ci / max(1, len(txt)), np.sin(2 * np.pi * 1450 * tt) * dec(k, 0.001, 0.012), 0.06)
        sfx.add(t0, 0.5 * np.sin(2 * np.pi * 120 * t[i0:i1]), 0.03)
    if m == 'rules' and st.get('dur', 0) > 0.1:
        for ci in range(7): k = int(0.05 * SR); tt = np.arange(k) / SR; sfx.add(t0 + st['dur'] * ci / 7, np.sin(2 * np.pi * 980 * tt) * dec(k, 0.001, 0.02), 0.08)
    if m == 'wave':
        x = t[i0:i1]; sfx.add(t0, np.sign(np.sin(2 * np.pi * (110 + 40 * np.sin(2 * np.pi * 5 * x)) * x)) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * x)), 0.025)
    if m == 'feed':
        sfx.add(t0, 0.5 * np.sin(2 * np.pi * 60 * t[i0:i1]) + 0.3 * filt(nz(n), 'high', 3000), 0.02)
        k = int(0.04 * SR); sfx.add(t0, nz(k) * dec(k, 0.001, 0.01), 0.3)
    if m == 'off':
        k = int(0.7 * SR); tt = np.arange(k) / SR; sfx.add(t0, np.sin(2 * np.pi * (2400 * np.exp(-tt * 5) + 60) * tt) * np.exp(-tt * 4), 0.16)
        sfx.add(t0 + 0.6, nz(int(0.02 * SR)) * dec(int(0.02 * SR), 0.001, 0.005), 0.5)
for g in P['glitches']:
    k = int(max(0.08, g['dur']) * SR); x = np.round(nz(k) * 2) / 2
    sfx.add(g['t'], x * np.minimum(1, np.arange(k) / 200) * np.linspace(1, 0.3, k), 0.12 * min(1.5, g['amt'] / 60), rng.uniform(-0.3, 0.3))
    tt = np.arange(k) / SR; sfx.add(g['t'], 0.5 * np.sign(np.sin(2 * np.pi * (900 - 600 * tt / tt[-1]) * tt)) + 0.4 * np.sin(2 * np.pi * 50 * tt), 0.05)   # electrical buzz
for s in P['shots']:
    if s['type'] == 'remote' and s['p'].get('press', 0) >= 0.5:
        k = int(0.03 * SR); sfx.add(s['a'] + 0.35, nz(k) * dec(k, 0.0005, 0.006), 0.5)
for l in P['labels']:
    n = int(0.3 * SR); tt = np.arange(n) / SR; sfx.add(l['t'], np.sin(2 * np.pi * (55 + 40 * np.exp(-tt * 30)) * tt) * dec(n, 0.002, 0.11), 0.3)
for c in P['cards']:
    k = int(0.12 * SR); sfx.add(c['a'], np.round(nz(k) * 2) / 2 * np.linspace(1, 0, k), 0.2)
    hit(c['a'], 0.55, low=40, bus=sfx)
    for w in c['words']: k = int(0.02 * SR); sfx.add(w['at'], nz(k) * dec(k, 0.0005, 0.004), 0.25)
    n = int(0.3 * SR); tt = np.arange(n) / SR; sfx.add(c['punchAt'], np.sin(2 * np.pi * (48 + 30 * np.exp(-tt * 30)) * tt) * dec(n, 0.002, 0.11), 0.4)
for s in P['slams']:
    n = int(1.6 * SR); tt = np.arange(n) / SR; q = 0.7 if s.get('quiet') else 1.0
    sfx.add(s['t'], np.sin(2 * np.pi * (38 + 70 * np.exp(-tt * 22)) * tt) * dec(n, 0.002, 0.5), 0.9 * q)
    sfx.add(s['t'], filt(nz(n), 'low', 2500) * dec(n, 0.001, 0.12), 0.35 * q)
r6, r7 = cards['06'], cards['07']
for tb in np.arange(r6['b'] + 4.0, r7['a'] - 0.3, 0.82):
    for d, gg in ((0, 0.5), (0.17, 0.33)):
        n = int(0.25 * SR); tt = np.arange(n) / SR; sfx.add(tb + d, np.sin(2 * np.pi * 52 * tt) * dec(n, 0.004, 0.07), gg)
# silence after "Don't turn around" slam: cut music for 1.2 s
i0, i1 = seg(dta + 0.25, dta + 1.45); music.L[i0:i1] *= 0.05; music.R[i0:i1] *= 0.05

# ================= VOICE + MIX =================
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', NARR, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
vo = np.frombuffer(raw, np.float32).astype(np.float64); v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
def wav(path, Lc, Rc):
    st = np.clip(np.stack([Lc, Rc], 1), -1, 1); w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes()); w.close()
def lufs(Lc, Rc):
    p = f'{OUT}/_m.wav'; pk = max(1e-9, np.abs(Lc).max(), np.abs(Rc).max()); wav(p, Lc / pk * 0.5, Rc / pk * 0.5)
    o = subprocess.run(['ffmpeg', '-v', 'info', '-i', p, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]); return I - 20 * np.log10(0.5 / pk)
def norm(Lc, Rc, target): g = 10 ** ((target - lufs(Lc, Rc)) / 20); return Lc * g, Rc * g
for nm, bus in (('music', music), ('sfx', sfx), ('amb', amb)): print(nm, 'nan L/R', int(np.isnan(bus.L).sum()), int(np.isnan(bus.R).sum()), 'peak', float(np.nanmax(np.abs(bus.L))))
print('vo nan', int(np.isnan(v).sum())); print('CREAKS', sorted(CREAKS))
for bus in (music, sfx, amb): bus.L = np.nan_to_num(bus.L); bus.R = np.nan_to_num(bus.R)
TARGET_VO = -18.4   # v1 voice sat at about -15.9 LUFS -> 2.5 dB quieter
vL, vR = norm(v, v.copy(), TARGET_VO)
mL, mR = norm(music.L, music.R, TARGET_VO - 11.0)
sL, sR = norm(sfx.L, sfx.R, TARGET_VO - 11.5)
ga = 10 ** ((TARGET_VO - 16.0 - lufs(amb.L + crk.L, amb.R + crk.R)) / 20); aL, aR = amb.L * ga, amb.R * ga  # same ambience level as before, creaks left out
envv = filt(np.abs(v), 'low', 6); duck = 1 - 0.4 * np.clip(envv / (np.percentile(envv, 90) + 1e-9), 0, 1)   # music/ambience dip under speech
Lm = vL + (mL + aL) * duck + sL; Rm = vR + (mR + aR) * duck + sR
fade = np.clip((DUR - 0.25 - t) / 0.8, 0, 1); Lm *= fade; Rm *= fade
for nm, (a_, b_) in {'vo': (vL, vR), 'music': (mL, mR), 'sfx': (sL, sR), 'amb': (aL, aR)}.items(): wav(f'{OUT}/{nm}.wav', a_ / 4, b_ / 4)
pk = max(np.abs(Lm).max(), np.abs(Rm).max()); print('mix peak before limiter', round(20 * np.log10(pk), 2), 'dBFS')
wav(f'{OUT}/mix_prelimit.wav', Lm / max(1.0, pk / 0.99), Rm / max(1.0, pk / 0.99))
print('pre-limit gain', 0 if pk <= 0.99 else round(-20 * np.log10(pk / 0.99), 2), 'dB')
