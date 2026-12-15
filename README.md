# Twin Orchard

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Net396/twin-orchard-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Net396/twin-orchard-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entered in the make.fun bounty [Make the best spot-the-difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

A complete, original spot-the-difference game in plain canvas JavaScript —
no build step, no assets, no network. Two near-identical orchard pictures
sit side by side: a cottage, apple and pear trees, a picnic, a cat,
balloons, laundry, lanterns and a kite, all drawn with vector shapes.
The right-hand picture has been quietly altered. Find every change
before the light fades.

## Play

Open `game/index.html` in a browser, or serve it locally:

```
node serve.ts
```

Then visit the printed port on localhost.

## How it plays

- **Click either picture** on a spot that differs. A ring and a green
  check mark the find on **both** panels, the big counter ticks down,
  and the found-pips along the bottom fill in.
- **Three times of day**: Morning hides 5 changes, Noon Picnic 7, and
  Golden Hour 9 — each with its own palette (fresh morning, bright
  noon, amber dusk) and its own set of planted differences: recolored
  doors and blankets, vanished pears and baskets, a turned weather
  vane, a dropped mailbox flag, a cat that changed colour…
- **Score and combo**: each find pays 100 points plus a combo bonus
  that grows while you chain finds without a miss. Clearing a level
  converts leftover time into bonus points.
- **Mistakes sting**: a wrong click shakes the pictures, stamps a red
  X, breaks your combo, and costs 5 seconds and 25 points.
- **Hints** (H or the Hint button, limited per level) draw a pulsing
  golden ring around one unfound difference for 50 points.
- **Keyboard play**: arrow keys move a crosshair (Tab switches panel,
  Shift moves faster), Space guesses. `R` restarts the level, `P`
  pauses, `M` mutes, `Enter` advances screens.
- **Sound** is fully synthesised with WebAudio — find chimes that rise
  with your combo, mistake buzzes, level-clear and win fanfares.
- Level-clear screens list every difference you found by name; the win
  screen crowns you Orchard Master with your final score, mistakes and
  best combo.

## Structure

`game/src/` holds one module per job: `levels` (palettes, difference
catalogue, level definitions), `scene` (the whole orchard drawn with
canvas vector shapes, parameterised by which differences are applied),
`audio` (synthesised WebAudio effects) and `main` (screen state
machine, HUD, markers, particles, mouse + keyboard input, and
deterministic screenshot scenes).

Screenshot scenes: append `?shot=play|title|level2|win` to the page.
