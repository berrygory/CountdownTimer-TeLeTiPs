# whatify3d: prompt templates for AI images and video

AI generators can't reproduce the lens and grade reliably, so generate **clean, sharp, evenly lit art** and run `fx/whatify3d_look.sh` on the result. Characters and places in these prompts are placeholders: swap in your own.

## Style block (paste into every prompt)

```
2D cartoon character with thick hand-drawn dark brown-black outlines and flat colors with soft airbrushed shading and rosy cheeks, oval head, big white almond eyes with brown irises and a single white highlight, simple C-curve nose, inside a simple 3D toon-shaded environment with thin dark edge lines, bright even fluorescent daylight, pastel school palette: teal wainscot, butter-yellow upper walls, drop-ceiling grid tiles, blue lockers with a red stripe, red first-aid crosses, checker floor, clean readable kid-poster signage, wide-angle lens, 16:9
```

## Negative block

```
photorealistic, realistic skin, 3D Pixar render, glossy, anime, chibi, dark lighting, night, gore, blood, film grain, chromatic aberration, lens flare, blurry, neon, text errors, watermark, logo
```

## Shot templates

| Shot | Prompt (style block + …) |
|---|---|
| Face to camera | `medium close-up of a smiling [ROLE] looking straight at the camera, [HAIR], [OUTFIT], background of the [ROOM] softly blurred, eye-level` |
| Over the shoulder in a hallway | `over-the-shoulder view behind a kid in a blue hoodie and grey backpack walking down an endless one-point-perspective school hallway lined with blue lockers, drop ceiling, green and white floor runner` |
| POV hand insert | `first-person view of a child's hand in a blue sleeve holding [OBJECT] close to the camera, background blurred into pastel shapes` |
| Document insert | `top-down close-up of a [CARD/CLIPBOARD/SIGN-IN SHEET] on paper with blue ruled lines, names in blue handwriting, small red cross marks, fills the frame` |
| Ceiling dread | `worm's-eye view looking straight up at white drop-ceiling tiles, one tile slightly lifted showing a dark gap, fluorescent light panel` |
| Wide room | `wide establishing shot of a [ROOM] with [PROPS], seen from a high corner, strong perspective` |
| Exterior | `low-poly cartoon brick elementary school exterior, parking lot with boxy outlined cars, lollipop trees made of clustered green spheres, flat blue sky with big simple white clouds, sunny day` |
| Wrong reveal | `the same friendly [CHARACTER] but [ONE IMPOSSIBLE DETAIL: neck stretching impossibly long like a pale ribbed hose / face upside down / glowing red irises], still smiling sweetly, bright cheerful room, unsettling not gory` |

## Video (image-to-video) motion line

```
slow smooth camera push-in, subtle idle head bob and blink, no camera shake, 1.5 seconds
```
Alternatives: `slow lateral drift` / `slow pull-out` / `slow tilt up toward the ceiling`. Keep every clip 1–2 s and cut on each subtitle phrase.

## Thumbnail prompt (no grade, full saturation)

```
YouTube thumbnail, left half solid bright red (#fc1d2d) with huge bold text "RUN" in white with soft glow above "NOW" in black, thick white curved arrow with black outline pointing right into a white-bordered panel; panel shows a close-up of [MONSTER VERSION OF CHARACTER] with a huge gaping mouth full of teeth, glowing red eyes, angry eyebrows, holding [STORY PROP], screaming cartoon kids in the background, motion lines, bold black outlines, saturated colors
```
Add the text afterwards in an editor if the generator garbles it.

## After generating

```bash
PRESET=sinister fx/whatify3d_look.sh shot.mp4 shot_look.mp4 "CASE 001 · PLACE // RULE 1 OF 7"
```

```bash
python3 fx/check_look.py final_cut.mp4
```
