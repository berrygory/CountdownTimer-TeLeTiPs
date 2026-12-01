# Red Hoodie teaser (whatify3d, 10 s)

`whatify3d_red_hoodie_teaser.mp4`: 1920×1080, 30 fps, 10 s, stereo AAC. An original mascot, **Red** (a kid in a red hoodie with a mustard backpack), in a whatify3d hallway with an original monster, **the Hall Monitor** (red eyes in a ceiling gap, long pale fingers, a whistle on a red cord).

| # | Time | Shot | Graphic |
|---|---|---|---|
| 1 | 0.0–1.5 | Over-the-shoulder walk down the locker hallway, slow push-in | "SCHOOL ENDED AN HOUR AGO." |
| 2 | 1.5–2.9 | Face close-up, blurred background, eyes dart, blink | "BUT YOU'RE STILL HERE." |
| 3 | 2.9–4.2 | Looking up: a ceiling tile slides open, red eyes in the dark | "A CEILING TILE SLIDES OPEN..." |
| 4 | 4.2–5.4 | Close-up, eyes flick up, mouth opens | red stamp **DON'T LOOK UP** |
| 5 | 5.4–7.0 | Medium-wide: the Hall Monitor's fingers, eyes and swinging whistle behind Red | "JUST KEEP WALKING." |
| 6 | 7.0–8.6 | 3-frame glitch, then the **RULE 01** card over a blurred hallway, plus a like/subscribe pill | "IN THE HALLWAY... NEVER LOOK UP." |
| 7 | 8.6–10 | Running POV, red wash, flying paper, **RUN** / **NOW** slams, fade out | "RUN." |

## How it's made
- **3D set:** three.js (`www/main.js`) with Lambert toon-flat shading, 2 px edge lines (LineSegments2), and canvas textures for lockers, floor, ceiling tiles and signs. Rendered headless in Chromium by `render.mjs`.
- **Characters:** flat inked 2D drawings (`www/chars.js`). They are billboards in the wide shots and drawn over a blurred background in the close-ups (DOF).
- **Graphics:** `www/overlay.js` (subtitles, callout stamp, rule card, slam text, paper scraps, glitch), composited *after* the grade.
- **Look:** `../../fx/whatify3d_look.sh` (barrel lens, edge blur, vignette, matte grade, grain, case-file HUD).
- **Audio:** `audio.py` synthesizes everything: room-tone drone, fluorescent buzz, footsteps, tile scrape, eye sting, stamp thumps, heartbeat, distant whistle, glitch, typewriter ticks, riser and slam hits. Normalised to −15.6 LUFS. There is no voice-over.

`build.sh` rebuilds the video. `check_look.py` result: luma 0.49, saturation 0.25, vignette 0.56, black floor 0.30, white ceiling 0.75. Everything is in range except luma, which is just under the 0.50 whole-video target and matches the reference's hallway shots (0.47–0.53).
