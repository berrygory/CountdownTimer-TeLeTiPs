# whatify3d characters

The drawing code is in `examples/red_hoodie_teaser/www/chars.js` (`drawBust`, `drawFigure`, `drawFingers`, `drawPeekEyes`). Use it as is. Don't redraw these characters from scratch.

## Red: the main mascot (the "you" of every video)

Reference: [the red hoodie teaser](examples/red_hoodie_teaser/whatify3d_red_hoodie_teaser.mp4).

| Trait | Spec (never changes) |
|---|---|
| Who | A kid of about 10. The viewer's stand-in, since the narration says "you". |
| Proportions | About 5.2 heads tall. Egg-oval head (0.84 wide × 1.0 tall). |
| **Hoodie** | **Red pullover hoodie** `#c8302c` (shade `#962019`, hood interior `#5e1411`). The hood bunches behind the neck, so it shows as a dark-red mass behind the head in close-ups. It has a crescent hood collar, **two white drawstrings** `#f6f2ea` with grey aglets, a kangaroo pocket and a hem band. |
| Hair | Dark brown `#3b2418` with lighter strand lines `#6e4a34`. **Spiky 12-point fringe** in front; the back of the head is all hair, with a spiky nape. |
| Face | Skin `#eab38a`, soft shading `#c98a62`, blush `rgba(238,112,104,.4)`. Almond eyes with a brown iris `#6b4226`, black pupil and **one white catch-light**. Thick brows. "C" nose. Small smile, or an "o" mouth when scared. |
| Legs | Jeans `#34507e`, white sneakers `#f3f1ec` with a red stripe and a grey sole |
| Backpack | **Mustard** `#d8ae36` (shade `#b08a21`), with straps over the shoulders and a front pocket. Seen in back views. |
| Lines | Ink `#1a1412`, outline about 0.024 head units (about 6 px at 1080p on a close-up head) |

**Views:**
- `drawBust(ctx, st)`: close-ups. Draw it over a blurred background (canvas blur 10–12 px).
- `drawFigure(ctx, 'front'|'back', phase, st)`: wide shots, as a billboard in 3D, with a soft contact shadow under the feet. `phase` is the walk-cycle angle: normal walk 2π·1.0·t, cautious walk 2π·0.7·t.

**Expression state `st`** (`gx`, `gy` = gaze −1…1, `blink` 0…1, `worry` 0…1, `mouth` 0…1, `sway`):

| Preset | Values |
|---|---|
| Neutral / uneasy | `{ worry: 0.3 }` |
| Nervous dart | gaze `gx` −0.7, then +0.7, then 0.1, over ~1.3 s. Blink over 4 frames: 0.5, 1, 1, 0.5. |
| Scared, looking up | `{ gy: -1, worry: 0.9, mouth: 0.55 }`, eased in over 4 frames, plus a 2 px tremble |
| Walking, tense | `{ gy: 0.15, worry: 0.75 }` |

## The Hall Monitor: recurring monster

It is never fully seen. It lives above the ceiling tiles.

- **Eyes:** a pale strip of face peeking down from a ceiling gap, with **red glowing eyes** and **slit pupils**. They fade in over 5 frames.
- **Fingers:** 4 long pale fingers (`#dcd3c6`) with grey nails, curled over the front edge of the gap and slowly flexing.
- **Whistle:** a silver whistle on a **red cord**, about 0.95 m long, swinging like a pendulum below the gap.
- **Sound:** a faint, distant whistle blow and a soft tile scrape.
- **Rule:** the scene stays in house style. It is never gory, never fully revealed, and never an upside-down long-neck figure (that design belongs to the reference channel).

## Adding new characters

Use the same face kit (almond eyes with one catch-light, thick brows, a "C" nose, blush, 6 px warm-black ink) and flat clothing in colours from `style.json` → `palette.build`. Make every new monster a normal thing with **one wrong detail**.
