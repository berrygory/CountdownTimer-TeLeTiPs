---
name: whatify3d
description: The whatify3d animation style and production pipeline (house style for Whatify videos). Use whenever the user asks for a whatify3d or "whatify" video/animation/short/teaser, a video "in our style", or anything with Red (the red-hoodie mascot) or the Hall Monitor. Daylight analog-horror: flat inked 2D characters in bright three.js toon school sets, wide barrel found-camera lens with soft edges and vignette, clean vibrant "vivid" grade, ~1.4 s cuts, no bottom captions, red callout stamps, red RULE 0X cards, RUN NOW slams. Includes the render engine, look filter, sound design and QC.
---

# whatify3d: animation skill

**Always use this exact style and pipeline for Whatify videos.** Reference video: `examples/red_hoodie_teaser/whatify3d_red_hoodie_teaser.mp4` (10 s). It is also the engine template.

## The look
Flat, hand-drawn-looking cartoon characters inside bright 3D toon school sets, filmed through a wide, barrel-distorted found-camera lens with soft edges and a vignette on the top and sides (never a dark band along the bottom). The **house "vivid" grade** is the reference's matte tape look with less fog (blacks lifted less) and more vibrant, saturated colour. The horror comes from one wrong detail in an ordinary place. Cut every ~1.4 s. Second-person narration.

## House rules (don't break)
1. Mascot **Red** (red hoodie, spiky brown hair, mustard backpack) is the hero and the "you". See `CHARACTERS.md`.
2. Paint sets with the **build** colours (`style.json` → `palette`) and light them flat and bright. Never use low-key horror lighting.
3. Every shot is 0.6–4 s (mean ~1.45 s), with one narration phrase per shot and a slow push-in on most shots.
4. Graphics: **never put captions or subtitles at the bottom of the screen.** Use red callout stamps for key words and numbers; a red RULE 0X card with 7 pips per rule; a RUN / NOW slam with a red wash at the climax; the case-file HUD.
5. Finish with `fx/whatify3d_look.sh` (default `PRESET=vivid`) and pass `fx/check_look.py` before delivering.

## Workflow (follow in order)
1. **Script.** Use the rules format and second person (template in `STYLE_GUIDE.md` §14, horror grammar in §12). For a video of N seconds, plan about N ÷ 1.45 shots.
2. **Shot plan.** Write a table with frames, camera, action, narration line (spoken, not shown) and graphic, using the grammar in `STYLE_GUIDE.md` §9–11. Show it to the user before building anything longer than 15 s.
3. **Build.** Copy `examples/red_hoodie_teaser/` into the project folder; it *is* the engine. Edit `www/main.js`: `SHOTS`, `SUBS`, the `renderFrame` switch (one case per shot: `cam(fov, pos, lookAt)`, `placeFig(...)`, `bust = {...}` for close-ups, `monster(...)`, `blur`) and the overlay calls. Reuse the `chars.js` and `overlay.js` functions. Add rooms or props with the same helpers (`add`, `outline`, `canvasTex`, `lam`) and the build palette.
4. **Render.** Run `npm install`, then `node render.mjs frames 0-<N*30-1>`. This uses headless Chromium with software GL and takes about 0.2 s per frame. It outputs `scene_####.png` plus a transparent `over_####.png`.
5. **Sound.** Adapt the cue times in `audio.py` (drone, buzz, steps, scrapes, stings, thumps, heartbeat, glitch, ticks, riser, slams) and normalise to −15.6 LUFS. A voice-over (e.g. ElevenLabs) is optional: ask the user first, since it costs credits, and mix it on top.
6. **Grade and composite** (`build.sh`):
   - pre-exposure `eq=gamma=1.42:brightness=0.02`
   - `fx/whatify3d_look.sh` (vivid) with the HUD text `"CASE ### · PLACE // RULE n OF 7"`
   - overlay the graphics
   - `rgbashift` for 3 frames on each rule-card glitch
   - 0.28 s fade at the end
7. **QC.** Run `python3 fx/check_look.py video.mp4` (the vivid targets must all be OK). Make a contact sheet with 2 frames per shot and **look at it**. Fix framing, readability and timing before delivering.
8. **Deliver** the MP4 (1920×1080, 30 fps, H.264 CRF 17, AAC 192k) and keep the source next to it.

Requirements: Node 18+, Playwright + Chromium (load it with `createRequire(import.meta.url)('playwright')`), ffmpeg ≥ 5.1 (needs `huesaturation`), and python3 with numpy and Pillow.

## Files
- `STYLE_GUIDE.md`: the full style bible (measured from the reference, plus the house grade)
- `CHARACTERS.md`: Red and the Hall Monitor specs, expression presets
- `style.json`: tokens (palette screen and build values, lens, house and reference grade, timing, graphics)
- `fx/whatify3d_look.sh`: lens, edge blur, vignette, grade (`PRESET=vivid` by default, or `reference`) and HUD
- `fx/check_look.py`: scores a video against the targets (`--preset vivid` by default)
- `examples/red_hoodie_teaser/`: the engine and reference teaser (`www/main.js`, `chars.js`, `overlay.js`, `render.mjs`, `audio.py`, `build.sh`)
- `prompts.md`: AI image and video prompts (only if code rendering isn't possible)
- `MODEL_BRIEF.md`: a Toon Story Studio brief
- `palette.png`, `analysis/shot_timings.csv`: palette swatches and per-shot timings of the reference
