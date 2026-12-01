# Model Brief: whatify3d (for Toon Story Studio)

Copy this file to `style/MODEL_BRIEF.md` in a Toon Story Studio project. It overrides the plugin's default style bible (A3) wherever the two differ. The full reasoning and measurements are in `STYLE_GUIDE.md`.

## Look in one line
Cheerful **daylight horror**: inked cartoon people inside bright 3D toon school sets, filmed through a wide, barrel-distorted found-camera lens with soft edges, a heavy vignette and a matte lifted-black grade.

## Overrides vs. the default style bible

| A3 section | Default | **whatify3d** |
|---|---|---|
| Big idea | Warm, cozy, friendly | Same cozy surface, but **one wrong thing per scene**. Horror without darkness. |
| A3.1 Outline colour | `#141414` | `#1a1412` (warm near-black). Character lines are hand-drawn-looking with varied weight. Set edges are thinner and lighter (`#3a3833`, 1–2 px at 1080p). |
| A3.1 Character outline | 2.5–3% of head radius | ~3.5% of head radius on close-ups (6 px at 1080p) |
| A3.1 Shading | 3-step toon (0.62 / 0.85 / 1.0) | Keep 3-step on sets. On characters use 2 steps (0.80 / 1.0) plus a soft blush and chin shadow. |
| A3.2 Palette | Warm default palette | Use the `build` values from `style.json`: teal wainscot `#66aaac`, butter wall `#e8d3b2`, locker blue `#2d5baa`, accent red `#bd2e2e`, scrubs lavender `#8a7cb0`, ceiling `#f2f7f9`. Keep red rare (~1.5% of pixels). |
| A3.3 Lighting | Warm key 1.6 plus a hemisphere light | **Flatter and brighter**: key `#FFF4E6` at 1.0, hemisphere (sky `#F4F6F2`, ground `#C9C2B0`) at 1.4, no rim light, very soft shadows (radius ≥ 8). The horror is never lit darker. |
| A3.4 DOF | On for character shots | On for **all** close-ups and inserts, and stronger (backgrounds reduced to soft shapes). Off for wides. |
| A3.4 Vignette | 0.35 | **Heavy**: corners at ~57% of centre brightness. Applied in post by `fx/whatify3d_look.sh`. |
| A3.4 New effects | — | **Barrel lens** (k1 −0.22), **radial edge blur**, **matte grade** (blacks lifted to RGB 44/58/47, whites capped at 223/216/211), very light animated grain, **case-file HUD**. All done in post by `fx/whatify3d_look.sh`. |
| A3.6 Lens | FOV 28–35 for characters | **Wide everywhere**: FOV 70–90 for interiors and over-the-shoulder shots, 55–65 for face close-ups (keep a slight fisheye feel). |
| A3.6 Movement | Slow push-in or drift | The same, plus **POV shots** (hands, feet) and **worm's-eye looks up at ceiling tiles**. No shake. |
| A3.6 Shot length | 2.5–5 s long-form | **1.0–2.0 s** (mean 1.46 s, never over 4 s). One narration phrase per shot. |
| Captions | Lower band, one word | **None.** No captions at the bottom of the screen (house rule). Key words go in red callout stamps. |
| Extra graphics | — | Red callout stamps, kinetic "RUN NOW" title, red **RULE 0X** cards with 7 progress pips (see STYLE_GUIDE §11) |

## Locked tokens (paste into `style/LOCKED.md` once a style test is approved)
```
Outline #1a1412, 3.5% head radius on close-ups; set edges #3a3833 1-2px
Character shading: 2-step (0.80/1.0) + blush
FOV: interiors 70-90, face close-ups 55-65
Post: pre-exposure eq=gamma=1.42:brightness=0.02, then fx/whatify3d_look.sh PRESET=vivid (barrel -0.22, edge blur 9, vignette 0.75 at top and sides fading out toward the bottom edge, saturation 1.50, contrast 0.96, floor 0.055/0.075/0.065, cap 0.975/0.965/0.95)
Shot length: mean 1.46s, max 4s; 86% moving, 58% slow push-in
Captions: NONE at the bottom of the screen (house rule); key words as red callout stamps
Callouts: #1f1d1d box, red border, #e04a4f Montserrat Black caps, 3-frame red-flash pop
Rule card: red frame + crosses, RULE tab, 3D red numerals, typed caps, red pill punchline, 7 pips
```

## Style test (4 s) acceptance
1. A hallway with lockers and a drop ceiling, an over-the-shoulder shot of the kid hero, and a slow 4% push-in.
2. Run `fx/whatify3d_look.sh` (vivid) on it. Ceiling lines should bend, the corners should be soft and dark, and the colours should be clear and vibrant with only a light tape haze.
3. Check the numbers with `fx/check_look.py` (vivid targets: luma 0.44–0.54, saturation 0.29–0.38, vignette 0.50–0.72).
