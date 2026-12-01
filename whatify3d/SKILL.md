---
name: whatify3d
description: The "whatify3d" video art style — cheerful daylight analog-horror with inked 2D-looking cartoon characters in bright 3D toon school sets, a wide barrel-distorted found-camera lens, soft edges, heavy vignette, matte lifted-black grade, ~1.4 s cuts, red callout words and red "RULE 0X" cards. Use when the user asks for whatify3d, "the whatify style", or wants to make, prompt, render, grade or check a video or image in this style.
---

# whatify3d

The style reference was measured frame by frame from one analog-horror survival-guide video. Use it to make **original** videos in the same genre. Never reuse the reference's characters, names or script.

## Files
- `STYLE_GUIDE.md`: the full bible (rendering, lines, characters, palette, lighting, lens/post, camera, edit rhythm, graphics, horror grammar, audio, episode template, thumbnail, checklist, raw measurements). **Read this first.**
- `style.json`: machine-readable tokens (colours in screen and build values, lens and grade numbers, timings, graphic specs).
- `MODEL_BRIEF.md`: a drop-in `style/MODEL_BRIEF.md` for Toon Story Studio projects (overrides to its A3 style bible).
- `prompts.md`: AI image and video prompt templates plus a thumbnail prompt.
- `fx/whatify3d_look.sh`: applies the lens and grade look and the case-file HUD to any image or video (ffmpeg). `STRENGTH=0.5` gives a lighter look.
- `fx/check_look.py`: scores a render against the measured targets (luma, saturation, vignette, black floor, white ceiling).
- `palette.png`: palette swatches. `analysis/shot_timings.csv` holds the per-shot timings of the reference.

## Non-negotiables
1. Bright, pastel, evenly lit world. Horror comes from one wrong detail, never from darkness.
2. Hand-drawn-looking outlined characters in 3D toon sets. The monster keeps the same friendly design and smile.
3. Paint assets with the **build** colours, then always finish with `fx/whatify3d_look.sh`.
4. Cut every ~1.4 s (never over 4 s) with one subtitle phrase per shot, and a slow push-in on most shots.
5. Second-person narration, white caps subtitles on a dark pill, red callout stamps, and a red RULE card for each of the 7 rules.
