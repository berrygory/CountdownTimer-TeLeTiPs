# whatify3d — Style Guide

Reference: *"If Your School Nurse Won't Let You Go Back Home... RUN NOW"* (Final Sight, analog-horror "survival guide", 11:53, 16:9, 30 fps).
Analysed frame by frame: all 21,384 frames measured (brightness, colour, grain, blur, motion, cuts), every one of the 489 shots viewed, and key moments stepped through one frame at a time.

This guide describes the **look and the filmmaking grammar** so we can make our own videos in the same genre. Use our own characters, school or location, story, channel name and branding. Do not copy the reference's characters (Nurse Bonnie and the rest), its scripts or its "FILE / Department" naming word for word.

> **House look (our version):** we use the reference's art and filmmaking grammar with our own **"vivid" grade** (§8b): the same matte found-camera look, but less foggy and with more vibrant, saturated colour. **House rule: no captions or subtitles at the bottom of the screen.** Characters: Red and the Hall Monitor (`CHARACTERS.md`). Pipeline: `SKILL.md`.

---

## 0. The big idea in one paragraph

**Cheerful daylight horror.** Flat, inked, hand-drawn-looking cartoon people live inside simple **3D toon-rendered sets** (a school, a parking lot), seen through a **wide, barrel-distorted "found camera" lens** with soft edges, a heavy vignette and a **faded, matte VHS-style grade**. The world is bright, pastel and friendly: teal wainscot, butter walls, blue lockers, red first-aid crosses. The horror comes from **one ordinary thing behaving wrongly** (a neck that keeps going, a phone cord that ends in nothing), never from darkness. Second-person narration ("you"), a cut every ~1.4 s, punchy red callout words, and a red-framed **"RULE 0X" card** for each rule.

---

## 1. Format

| Item | Value |
|---|---|
| Aspect / fps | 16:9, 30 fps (constant) |
| Length | 10–13 min |
| Structure | Cold-open hook (~75 s) → 7 rules (~65–125 s each) → twist ending (rule 7 is the longest) |
| Narration | Second person, present tense, short declarative lines. "You", "she", "don't". |
| Framing device | A case-file HUD (file number + chapter in the top-left, running timecode in the top-right) |

---

## 2. Rendering: 2D characters in 3D rooms

- **Sets and vehicles are real 3D**, low-to-mid poly, rendered with **flat toon shading plus line edges**. Parallax and perspective are strong because the lens is wide.
- **Characters read as 2D vector cut-outs**: flat fills, soft airbrushed shading, thick hand-drawn outlines. They can be 3D toon meshes with an outline shader (inverted hull), but the result must look drawn, not CG.
- **Props that tell the story are drawn like paper**: clipboards, index cards, sign-in books, name stickers, posters. These get full-screen inserts.
- The result is "a cartoon that's being filmed": clean art, then a dirty camera on top.

## 3. Line and shading

| Element | Rule |
|---|---|
| Character outline | Warm near-black (`#1a1412` build, reads ~`#2b2820` after grade). Thick, about 6 px at 1080p on a close-up head, about 3 px on a full body. **Varies in weight with a slight hand-drawn wobble.** |
| Interior lines | Thinner (about 50–60% of the outline): nose line, eyelids, mouth, fabric folds, hair swirls |
| Set and prop edges | Thinner and lighter than the characters (dark grey, about 1–2 px at 1080p), on all silhouette and crease edges (ceiling-tile grid, lockers, bricks, desk drawers) |
| Shading | 2–3 flat steps or a soft airbrushed gradient. Never black shadows. Rosy blush on cheeks, a soft cool shadow under the chin. |
| Specular | None on people. Tiny soft highlights on glass, phones, metal. |
| Hair | Built from **clusters of round shapes** (curls as balls with a spiral line inside each), or a solid flat shape with a few strand lines |

## 4. Characters

**Proportions:** close to normal adult and kid proportions (about 5.5–6 heads tall) with a **slightly oversized, smooth oval head**. Not chibi.

**Face kit (it's the whole charm, so keep it consistent):**
- **Eyes:** white almond or oval sclera with a dark outline, a medium brown iris, a black pupil and **one small white catch-light**. Adults get short eyelash strokes and a lower-lid crease line.
- **Brows:** thick, slightly tapered brown strokes. Most of the acting is done with brow angle.
- **Nose:** a single "C" curve, or two nostril loops (the nostril version reads older and creepier).
- **Mouth:** a filled dark shape with an outline. Shown open: top teeth strip plus a pink tongue. Lips are a two-tone fill on adult women.
- **Skin:** flat fill, a soft blush patch on the cheeks and a light shadow gradient toward the jaw.
- **Ears:** a simple C shape with one inner line (often visible on kids in profile).

**Bodies:** simple tube arms with outlined 4–5-finger hands (rounded fingertips, knuckle lines). Clothing is flat colour: hoodies, scrubs, denim jackets, sweaters with simple stripe or zig-zag patterns. Lanyards, ID badges and other small readable props sell realism.

**Acting:** subtle idle head-bob, 2–5 px drift per second, blinks, mouth flaps to the VO. Big moments are a single strong pose held while the camera pushes in. The animation is smooth on 1s with occasional 2–3-frame holds.

**The "wrong" version of a character (horror reveal):** keep the **same friendly design** and break one thing:
- an impossibly long neck (pale, ribbed like a dryer hose) coming out of a ceiling tile
- the face **upside down**
- **red glowing irises** with dark under-eye bags
- the mouth stretched into a tall gaping oval ringed with small teeth
- still smiling

The smile stays. Never switch to a "scary art style".

## 5. Sets and props

- **Location archetypes:** school hallway (endless blue lockers with a red stripe, a green-and-white floor runner, drop ceiling), nurse's office (teal wainscot, butter-yellow upper wall, checker floor, privacy curtain, a red cross on every wall), classroom, front office, cafeteria, coat room, brick exterior with a parking lot, school buses, minivan interior.
- **Drop ceilings matter:** grid tiles show in almost every interior shot, and a tile shifting is a recurring threat beat.
- **Readable signage everywhere:** "NURSE", "STAFF ONLY", "EXIT", posters ("REST · RELAX · FEEL BETTER", "MY PLATE", eye chart), bunting flags, clocks. Text is clean, bold and kid-poster style.
- **Documents as story beats:** sign-in sheets, emergency contact cards, binders and visitor stickers, shown as tight full-screen inserts with **handwriting fonts in blue ink** and a red marker for crosses and circles.
- **Exteriors:** a flat-colour sky, big simple cartoon clouds, **lollipop trees made of clustered spheres** (two greens), boxy outlined cars in muted red, orange, blue and cream, and a strongly patterned brick wall.

## 6. Palette

The **on-screen** colour is what you see in the final video (after the grade). The **build** colour is what to paint the assets *before* running `fx/whatify3d_look.sh`. All values were measured from the reference.

| Role | On-screen | Build (pre-grade) |
|---|---|---|
| Ink / outline | `#2b2820` | `#1a1412` |
| Deep shadow | `#363736` | `#242221` |
| Ceiling / white | `#e5e5e1` | `#f2f7f9` |
| Paper white | `#d8d5ce` | `#e2e2e0` |
| Warm grey | `#cec8b9` | `#d5d0c4` |
| Mid grey | `#afaea5` | `#afada9` |
| Shadow grey | `#8f9290` | `#88878d` |
| Butter wall | `#ddcaac` | `#e8d3b2` |
| Cream wall | `#d0bb9a` | `#d8bf9a` |
| **Teal wainscot** | `#74aca7` | `#66aaac` |
| Teal shade | `#659b90` | `#54938d` |
| **Locker blue** | `#4671a6` | `#2d5baa` |
| Navy shade | `#39567b` | `#1d3671` |
| Sky / curtain blue | `#99b3cb` | `#94b4dc` |
| Wood light / mid / dark | `#c1ac90` / `#b08b69` / `#a17c50` | `#c5aa8d` / `#b07e59` / `#9e6a38` |
| Skin pale / light / tan | `#e5d0ba` / `#c49e7c` / `#937e6a` | `#f2dbc5` / `#c99772` / `#8d6c5a` |
| Hair brown / dark | `#7f634d` / `#614837` | `#744834` / `#4f2316` |
| Grass, trim green / tree dark | `#5c8c6c` / `#417553` | `#497f5d` / `#27603c` |
| **Accent red** (crosses, stripes, callouts) | `#ba5049` | `#bd2e2e` |
| Bus yellow | `#d0af4f` | `#d8ae36` |
| Scrubs lavender (hero costume) | `#9088a9` | `#8a7cb0` |

**Measured screen mix:** 45% neutrals (ceiling, paper, warm greys), then teal (~11%), wood and cream (~25% combined), locker blue (~7%), greens (~5%). Red is only about 1.5% of pixels but carries every warning. **Keep red rare so it stays loud.**
Hue share across the video: orange/yellow 33%, red 17%, blue 16%, cyan/teal 15%, azure 8%. That's a complementary **warm cream/orange vs teal/blue** scheme.

## 7. Lighting

- Flat, even and bright. It feels like fluorescent school light or overcast daylight. **The mean frame brightness is 53%, and even the climax stays bright** (the darkest 10% of frames still average 47% brightness).
- One soft key with very soft or absent cast shadows. A bright ambient fill. No dramatic rim light.
- Exteriors: a bright sunny day with blue sky.
- Horror is **not** lit darker. The only "lighting effects" are red glowing eyes and an occasional **red-tinted frame border** on reveal shots.

## 8. Lens and post FX (the "found camera")

All of this is reproduced by **`fx/whatify3d_look.sh`** (tested). Measured values from the reference:

| Effect | Measured / setting |
|---|---|
| **Barrel distortion** | Strong; ceiling-tile lines bend visibly. ffmpeg `lenscorrection k1=-0.22 k2=-0.03`, crop 7%, then rescale |
| **Wide FOV** | Feels like 80–100° horizontal (a GoPro / security-cam feel), even on close-ups |
| **Edge softness** | Detail energy falls to **70% at mid-radius, 30% near the edges and 21% in the corners** compared with the centre. Radial blur (gblur σ≈9 at 1080p through a radial mask). |
| **Depth of field** | Close-ups have a **heavily blurred background** (one-shot inserts are blurred almost to colour blobs) |
| **Vignette** | Heavy: corners at **~57% of centre brightness** |
| **Grade** | Matte and faded: **blacks lifted to about RGB (44, 58, 47)**, a greenish-grey "tape black". **Whites capped at about (223, 216, 211)**, slightly warm. Contrast is low (luma std 0.16), saturation moderate (0.25 mean). There is a slight green-yellow cast: average RGB is 0.53 / 0.54 / 0.50. |
| **Grain** | Very light. Temporal noise is tiny (the median frame-to-frame change on static shots is under 1/255). Use subtle animated grain, never visible "film dirt". |
| **Chromatic aberration** | None measurable. Don't add RGB fringing except in glitch transitions. |
| **HUD overlay** | Tiny letter-spaced caps at about 45% white. Top-left: `FILE ### · NAME // RULE 3 OF 7`. Top-right: running timecode `00:00:00:00`. It updates per chapter. |

### 8b. House grade: "vivid" (our default)

`fx/whatify3d_look.sh` (default `PRESET=vivid`), with a pre-exposure `eq=gamma=1.42:brightness=0.02` on three.js renders. The lens, edge blur, vignette, grain and HUD are identical to the reference grade. Three things change: **less fog**, **more colour**, and **no vignette shadow along the bottom of the screen**.

| Setting | Reference | **Vivid** |
|---|---|---|
| Saturation | `eq saturation=1.15` | `eq saturation=1.50` |
| Contrast | 0.95 | 0.96 |
| Black floor (R/G/B) | 0.13 / 0.18 / 0.15 | **0.055 / 0.075 / 0.065** (still a slight green tape tint, much less haze) |
| White cap (R/G/B) | 0.94 / 0.92 / 0.90 | **0.975 / 0.965 / 0.95** |
| Vignette | round, darkens every edge (bottom centre 0.84, bottom corners 0.51) | same falloff at the top and sides, **fades out toward the bottom edge** (bottom centre 1.00, bottom corners 0.92) |
| Lens, edge blur, grain | as §8 | as §8 |
| Targets (`check_look.py`) | luma 0.50–0.57 · saturation 0.22–0.30 | luma 0.44–0.54 · saturation 0.29–0.38 · vignette 0.50–0.72 · black floor 0.19–0.30 · white ceiling 0.70–0.82 |

## 9. Camera language

- **The camera is "you".** Many shots are first-person: your hand holding a thermometer or phone, your sneakers on the floor, your sleeve, looking down at a card. Over-the-shoulder shots of the kid hero walking in the hallway are the second most common setup.
- **Everything moves, slowly.** 86% of shots have camera motion. **58% are slow push-ins** (1–6%+ closer over a ~1.4 s shot), 17% are slow pull-outs, and the rest are gentle pans or tilts (median drift ≈1% of frame width per shot, top 10% ≈10%). Movement is smooth and eased, with **no handheld shake**.
- **Angles:** eye-level medium close-ups of faces talking straight to camera; one-point-perspective hallway shots down endless lockers; worm's-eye shots looking **up at the ceiling tiles**; top-down shots onto documents and a kid lying on the cot; Dutch tilts on reveals.
- **Close-up inserts** of objects hold one key word or number (104, 3:15, 1993).
- **Repeat shots:** the same set-up comes back with a changed detail (the nurse is "still at her desk", then the tile has moved). This builds dread cheaply.

## 10. Editing rhythm

| Metric | Value |
|---|---|
| Shots | 489 in 11:53 |
| Average shot | **1.46 s** (median 1.33 s, shortest 0.2 s, longest 4.0 s) |
| Distribution | 21% under 1 s · 78% 1–3 s · 2% 3–4 s · none longer |
| Cold open | Faster: 1.17 s average for the first 75 s |
| Cut rule | **One narration phrase ≈ one shot.** Cut on clause boundaries. Repeated words get their own beat ("Squeak… then they stop.") |
| Transitions | Hard cuts (≈99%). The rule card enters with a **3-frame glitch** (RGB split plus horizontal slice offset). A "you blink" beat uses a **black eyelid wipe**. The final shot ends on 3 s of black. |

## 11. On-screen graphics

**Subtitles: reference only. The whatify3d house style has none.**
We never show captions or subtitles at the bottom of the screen. If a word or number must be read, put it in a red callout stamp or on a rule card. The reference burned in subtitles like this:
- Bottom centre, baseline at about 89% of the frame height. **White, bold, all-caps geometric sans** (Montserrat Bold or similar), small (cap height ≈3% of frame height).
- Sit on a **dark translucent rounded pill** (black at ~55%, small padding).
- Short phrases of 2–8 words, swapped instantly, ending with "." or "…".

**Callout labels** (the red keyword stamps)
- Upper-centre, over the action: a **dark charcoal rounded rectangle (`#1f1d1d`) with a thin red border and red text** (`#e04a4f`). Heavy geometric sans in all caps (Montserrat ExtraBold or Black).
- Used for numbers and orders: `104`, `12 FEET`, `QUIET`, `NOT YET`, `SIDE DOOR`, `DON'T LOOK UP`, `DON'T.`, `1993`, `3:15`, `DRIVE.`, `YOU'RE THE BAIT`.
- **Pop-in over 3 frames:** frame 1 at 40% opacity, slightly large; frames 2–3 **flash solid red**, then settle to the dark box. Hold for the length of the shot, about once every 15–25 s.

**Kinetic title words** (the hook, "RUN" / "RUN NOW")
- Huge **red letters with a dark 3D extrusion and a thin light outline**, slammed in over 2–3 frames with motion blur and a scale-down overshoot.
- Paper scraps fly past, and the frame gets a **pink-red wash**. The words stack: "RUN", then "NOW" slams in beside it.

**Rule cards** (the series signature)
- Background: the previous scene, **heavily blurred**.
- Card: a white panel in a **thick red frame**, with medical crosses in the top corners and a white pill tab reading "RULE".
- **Large red 3D-extruded numerals** (`01` to `07`) with a red underline.
- Rule text: dark grey heavy caps that **type on word by word** with the VO, with the key word in red. The punchline sits in **white caps on a solid red pill**: "DON'T LIE DOWN."
- **Progress pips:** 7 small crosses along the bottom. Completed and current ones are red, the rest are outlined.
- Animation: a 3-frame glitch-in, then the card zooms in with a slight overshoot and settles in about 8 frames. It holds 3–4 s.
- On rule 1 only, a **LIKE / SUBSCRIBE pill** (dark, with a red subscribe button) slides in at the lower left and the cursor clicks it.

**Red alert frame:** on the biggest reveal (the twist), a thin red border and vignette pulse around the whole frame.

## 12. Horror grammar ("daylight horror")

1. **Establish a cosy, ordinary place** with lots of friendly detail.
2. **One rule-breaking detail**, stated flatly by the narrator ("The curly cord hangs from the handset… and ends in nothing.").
3. **Show it in an insert**, then cut back to the smiling face.
4. **Escalate by repetition**, with the same shot slightly wrong each time.
5. **The reveal stays in the house style**: same lighting, same colours, the same smile on an impossible body.
6. **Imperative rules** give the viewer agency: "Don't lie down. Don't look up. Don't step over it."
7. **Twist ending** that recontextualises the whole video, plus a final sting (it starts again at a new school).

## 13. Audio and narration

- **Loudness:** −15.6 LUFS integrated, **loudness range only 4 LU** (heavily compressed). Only 36 pauses longer than 0.2 s in 12 minutes, so a **continuous soft music or ambience bed** runs under the VO at all times.
- **VO:** a calm, measured storyteller in second person. Short sentences. Character lines are quoted inline ("Oh, honey." "Not yet, sweetie.").
- **SFX vocabulary:** humming, a thermometer beep, shoe squeaks, a tile scraping, a soft dragging sound, a classroom-speaker crackle, bus engines, door clicks. Each gets its own shot.

## 14. Episode template

| Block | Time | Content |
|---|---|---|
| Cold open | 0:00–1:15 | Hook line, then a 4–6-shot montage of the scariest beats, then **"RUN." / "RUN NOW."** kinetic title, then the "normal day" set-up, the first wrong detail, and "There are seven rules. Pay attention to rule six…" |
| Rules 1–6 | ~65–105 s each | Rule card → situation → wrong detail → escalation → why the rule exists → exit beat |
| Rule 7 | ~2 min | Card with the title redacted until the payoff → the full twist → escape → epilogue sting |

## 15. Thumbnail (a different treatment from the video)

- **Split layout:** the left 50% is solid **red `#fc1d2d`** with giant **"RUN" in white (soft white glow) over "NOW" in black**, in heavy geometric sans. A **thick white curved arrow with a black outline** points right.
- The right 50% is a **white-bordered frame (with a black outline)** around the monster close-up: gaping mouth, red eyes, angry brows, holding a story prop. Screaming kids are in the background, with motion lines.
- **Fully saturated and clean**: thumbnail saturation is about 0.57, versus 0.25 in the video. No lens effects, grade, vignette or HUD.

## 16. Checklist

**Do:** bright pastel sets, a red-cross accent, hand-drawn character lines, a wide barrel lens, soft edges, a heavy vignette, lifted greenish blacks, cuts every ~1.4 s, a push-in on every shot, red callout words, rule cards with progress pips, second-person VO, readable props, one wrong thing at a time, and no bottom captions.

**Don't:** dark or low-key horror lighting, gore, black crushed shadows, a realistic CG look, handheld shake, chromatic-aberration fringes, shots longer than 4 s, any captions or subtitles at the bottom of the screen, neon colours, a different art style for the monster, or copying the reference's characters, names or script.

---

### Appendix: raw measurements (all 21,384 frames)

| Metric | mean | p10 | p50 | p90 |
|---|---|---|---|---|
| Luma | 0.535 | 0.467 | 0.539 | 0.603 |
| Luma std (contrast) | 0.160 | 0.127 | 0.156 | 0.200 |
| Saturation | 0.251 | 0.167 | 0.254 | 0.337 |
| 5th-percentile luma (black floor) | 0.283 | 0.202 | 0.289 | 0.357 |
| 95th-percentile luma (white ceiling) | 0.795 | 0.715 | 0.799 | 0.880 |
| Corner ÷ centre brightness (vignette) | 0.586 | 0.468 | 0.570 | 0.711 |
| Fine-detail residual (grain/texture) | 0.035 | 0.026 | 0.034 | 0.045 |

Frame-to-frame: 12% of frames are exact holds (mostly 1–3-frame holds), 44% change only slightly (slow camera moves), and the rest are animation or cuts.
Per-shot timings for the whole video: `analysis/shot_timings.csv`.
