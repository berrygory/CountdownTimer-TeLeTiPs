# Red Hoodie teaser (whatify3d, 10 s)

`whatify3d_red_hoodie_teaser.mp4`: 1920×1080, 30 fps, 10 s, stereo AAC. An original mascot, **Red** (a kid in a red hoodie with a mustard backpack), in a whatify3d hallway with an original monster, **the Hall Monitor** (red eyes in a ceiling gap, long pale fingers, a whistle on a red cord).

No captions at the bottom of the screen (house rule). The narration lines below are the VO script and are not drawn.

| # | Time | Shot | Narration line (not on screen) | On-screen graphic |
|---|---|---|---|---|
| 1 | 0.0–1.5 | Over-the-shoulder walk down the locker hallway, slow push-in | "School ended an hour ago." | — |
| 2 | 1.5–2.9 | Face close-up, blurred background, eyes dart, blink | "But you're still here." | — |
| 3 | 2.9–4.2 | Looking up: a ceiling tile slides open, red eyes in the dark | "A ceiling tile slides open..." | — |
| 4 | 4.2–5.4 | Close-up, eyes flick up, mouth opens | "Don't look up." | red stamp **DON'T LOOK UP** |
| 5 | 5.4–7.0 | Medium-wide: the Hall Monitor's fingers, eyes and swinging whistle behind Red | "Just keep walking." | — |
| 6 | 7.0–8.6 | 3-frame glitch, then the rule card over a blurred hallway | "In the hallway... never look up." | **RULE 01** card + like/subscribe pill |
| 7 | 8.6–10 | Running POV, red wash, flying paper, fade out | "Run." | **RUN** / **NOW** slams |

## How it's made
- **3D set:** three.js (`www/main.js`) with Lambert toon-flat shading, 2 px edge lines (LineSegments2), and canvas textures for lockers, floor, ceiling tiles and signs. Rendered headless in Chromium by `render.mjs`.
- **Characters:** flat inked 2D drawings (`www/chars.js`). They are billboards in the wide shots and drawn over a blurred background in the close-ups (DOF).
- **Graphics:** `www/overlay.js` (callout stamp, rule card, slam text, paper scraps, glitch), composited *after* the grade. No bottom captions.
- **Look:** `../../fx/whatify3d_look.sh` (barrel lens, edge blur, vignette, matte grade, grain, case-file HUD).
- **Audio:** `audio.py` synthesizes everything: room-tone drone, fluorescent buzz, footsteps, tile scrape, eye sting, stamp thumps, heartbeat, distant whistle, glitch, typewriter ticks, riser and slam hits. Normalised to −15.6 LUFS. There is no voice-over.

`build.sh` rebuilds the video (house grade `PRESET=vivid`). `check_look.py` result: luma 0.491, saturation 0.344, vignette 0.636, black floor 0.262, white ceiling 0.767. All five are within the vivid targets.
