# If your TV talks to you when you're alone, don't turn it off (whatify3d episode)

This is a 3:23 episode built from the user's script (`align/script.txt`) and their narration MP3 (not stored here). It has 136 shots (mean 1.49 s) and 6,090 frames at 30 fps. There are no bottom captions: words appear only as red label stamps, on rule cards, or as red VT323 text on the TV screen.

## Pipeline
1. `align/asr_align.py` turns the narration into `www/timing.json` (line and word times). It uses PocketSphinx speech recognition plus fuzzy alignment to the script.
2. `www/plan.js` defines one `B(linePrefix, [[shotType, params, splitWord], ...], {tv, label, ent, glitch, slam, card, hud})` per narration line.
3. `node render2.mjs stream out/segK <start> <end> <port>` renders 3 ranges in parallel and outputs `out/segK_scene.mp4` and `out/segK_over.mkv`.
4. `node dump_plan.mjs` writes `plan_dump.json`. Then `python3 audio_tv.py plan_dump.json narration.mp3 mix_raw.wav`, followed by `loudnorm=I=-15.6`, gives `mix_final.wav`.
5. `compose.sh` concatenates the ranges, applies the pre-exposure and `PRESET=vivid` look, overlays the graphics with rule-card RGB glitches, and muxes the audio.

## Shot types (`www/main.js` → `setupCamera`)
`wide` (v0/v1), `ots`, `tvcu` (push), `tvxcu` (zoom, fx), `redcu` (bust over a blurred room), `remote` (POV hand and remote), `plug`, `switch`, `hall` (rings / eyes), `corner`, `door`, `doorcu` (knock), `side` (Red standing at the TV), `card`, `final`.

## TV screen modes (`www/tv.js`)
`show` (the BOUNCY! cartoon), `freeze`, `static` (amt, over, osd), `text` (typed, shake), `rules`, `wave`, `feed` (cam: tvpov / behind / hall / kitchen; lag, ghostWave, empty), `porch` (mom / friend / grandpa, talk, wrong), `black`, `off` (CRT collapse).

## Gotchas learned on this episode
- **Billboard visibility must be a strict boolean.** three.js only hides objects whose `visible` is exactly `false`; an expression like `a || p.eyes` evaluates to `undefined`, which renders, so stale feed-only figures leaked into the real room. Always wrap it: `mesh.visible = !!(...)`.
- **CRT corner mask:** set an opaque `fillStyle` before the `destination-in` rounded rect, or the last gradient punches a hole in the screen.
- **Look targets:** episodes with many dark TV-screen close-ups measure darker overall. Check room shots separately (`qc_sheets.py` plus per-group stats) instead of brightening the pre-exposure, which brings the fog back.

## Soundtrack v2 (`audio_tv2.py`)
A mood-driven score plus a richer ambience. It writes the stems `vo`, `music`, `sfx` and `amb`, levelled by loudness measurement:
- **Voice:** −18.4 LUFS, 2.5 dB quieter than v1.
- **Music:** −11 LU below the voice.
- **Sound effects:** −11.5 LU below the voice.
- **Ambience:** −16 LU below the voice, and it dips under speech.

The score follows the story:
- **Hook:** cozy, then cut to silence when the sound stops, then a drone and swell for the voice.
- **Rule 1:** an uneasy drone and pulse.
- **Rule 2:** a detuned lullaby and whispers.
- **Rule 3:** a mechanical tick and pulse.
- **Rule 4:** a rising tone and reversed swells.
- **Rule 5:** silence for the knocks, then a distorted lullaby.
- **Rule 6:** a heavy 90→104 BPM pulse with a string cluster and heartbeat, and a hard gap after the slam.
- **Rule 7:** false calm, a fake warm "safe" chord that is cut hard at "Don't", then a 100→124 BPM climax and flicker chaos.
- **Ending:** a sad minor pad, cut to silence at "screen goes black", then a drone and a "Finally" boom.

Static is a short burst that settles to about 35%. Finish with `alimiter` at −1.5 dBFS after +1.1 dB make-up gain, then mux onto the existing video with `-c:v copy`.
