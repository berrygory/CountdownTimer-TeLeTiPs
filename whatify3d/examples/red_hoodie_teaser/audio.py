"""Synthesized whatify3d sound bed + SFX for the 10 s teaser (numpy only). Writes 48 kHz stereo WAV."""
import sys, wave
import numpy as np

SR, DUR = 48000, 10.0
t = np.arange(int(SR * DUR)) / SR
rng = np.random.default_rng(11)

def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc = (1 - a) * v + a * acc; y[i] = acc
    return y
def hp(x, fc): return x - lp(x, fc)
def env_at(T, attack=0.004, decay=8.0):
    d = t - T; e = np.where(d < 0, 0, np.where(d < attack, d / attack, np.exp(-(d - attack) * decay)))
    return e
def win(a, b, fade=0.05):
    return np.clip(np.minimum((t - a) / fade, (b - t) / fade), 0, 1)

mix = np.zeros_like(t)
# 1. drone bed (slowly rising), 2. fluorescent buzz, 3. room tone
rise = 1 + 0.08 * t
mix += rise * (0.05 * np.sin(2 * np.pi * 55 * t) + 0.035 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.2 * t)) + 0.02 * np.sin(2 * np.pi * 110.3 * t))
mix += (0.010 * np.sin(2 * np.pi * 120 * t) + 0.005 * np.sin(2 * np.pi * 240 * t)) * (1 + 0.5 * np.sin(2 * np.pi * 9 * t))
mix += 0.6 * lp(rng.standard_normal(t.size) * 0.02, 900)
# 4. footsteps (S1 normal walk, S5 slow)
for T in [0.22, 0.72, 1.22, 5.55, 6.3]:
    d = t - T; e = env_at(T, 0.002, 28)
    mix += e * (0.35 * np.sin(2 * np.pi * 85 * np.clip(d, 0, None)) + 0.12 * hp(rng.standard_normal(t.size), 2000) * np.exp(-np.clip(d, 0, None) * 60) * (d >= 0))
# 5. ceiling tile scrape 3.10-3.85
scr = lp(hp(rng.standard_normal(t.size), 500), 1600)
scr_env = np.clip(np.sin(np.pi * (t - 3.10) / 0.75), 0, None) * ((t > 3.10) & (t < 3.85))
mix += 0.22 * scr * scr_env * (1 + 0.6 * np.sin(2 * np.pi * 23 * t))
# 6. eye sting 3.72 (dissonant, tremolo)
e = env_at(3.72, 0.03, 1.6)
mix += e * 0.06 * (np.sin(2 * np.pi * 1244 * t) + np.sin(2 * np.pi * 1318 * t) + 0.6 * np.sin(2 * np.pi * 622 * t)) * (1 + 0.4 * np.sin(2 * np.pi * 7 * t))
# 7. callout stamp thump 4.33 + punchline stamp 7.73
for T, g in [(4.33, 0.7), (7.73, 0.45)]:
    d = np.clip(t - T, 0, None); e = env_at(T, 0.002, 9)
    mix += g * e * np.sin(2 * np.pi * (48 + 30 * np.exp(-d * 30)) * d) + 0.15 * g * hp(rng.standard_normal(t.size), 3000) * env_at(T, 0.001, 70)
# 8. heartbeat 4.5-6.9
for T in np.arange(4.5, 6.95, 0.68):
    for k, g in [(0, 0.45), (0.17, 0.3)]:
        d = np.clip(t - T - k, 0, None); mix += g * env_at(T + k, 0.004, 14) * np.sin(2 * np.pi * 52 * d)
# 9. faint distant whistle 6.15-6.55
mix += 0.035 * win(6.15, 6.55, 0.06) * np.sin(2 * np.pi * (2900 * t + 0.8 * np.sin(2 * np.pi * 32 * t)))
# 10. glitch 7.00-7.12 (crushed noise) + whoosh
g = np.round(rng.standard_normal(t.size) * 3) / 3
mix += 0.25 * g * win(7.0, 7.12, 0.005)
mix += 0.18 * lp(hp(rng.standard_normal(t.size), 800), 4000) * win(7.0, 7.35, 0.12)
# 11. typewriter ticks for the rule words
for T in [7.2, 7.3, 7.4]:
    mix += 0.25 * hp(rng.standard_normal(t.size), 2500) * env_at(T, 0.0005, 120)
# 12. riser 8.0-8.73 then RUN / NOW slams 8.733, 9.033
ris = hp(rng.standard_normal(t.size), 1500) * np.clip((t - 8.0) / 0.73, 0, 1) ** 2 * (t < 8.733)
mix += 0.12 * ris
for T in [8.733, 9.033]:
    d = np.clip(t - T, 0, None); e = env_at(T, 0.002, 5)
    mix += 0.9 * e * np.sin(2 * np.pi * (40 + 60 * np.exp(-d * 25)) * d) + 0.3 * lp(rng.standard_normal(t.size), 3000) * env_at(T, 0.001, 18)
# fade out last 0.3 s
mix *= np.clip((DUR - t) / 0.3, 0, 1)
mix /= np.abs(mix).max() / 0.9
st = np.stack([mix, np.roll(mix, 24)], 1)  # tiny stereo offset
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1])
