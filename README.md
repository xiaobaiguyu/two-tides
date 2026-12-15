# two-tides

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xiaobaiguyu/two-tides/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xiaobaiguyu/two-tides/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Two pictures. Thirty-nine quiet lies. Find them before the tide turns.**

Two Tides is a complete spot-the-difference game that runs offline in a
desktop browser from static files — no build step, no network, no image
assets: every scene is painted in code on canvas. A tiny cobalt paper boat
threads four illustrated places along one coast, and in each place the
right-hand picture — the impostor — has quietly changed.

## The journey

1. **Harbor Dawn** — 7 differences among lighthouse stripes, gulls and a
   pier cat, in 2:30.
2. **Night Market** — 9 differences hiding in lantern light: MOON TEA
   becomes NOON TEA, a dumpling sneaks into the steamer.
3. **Winter Observatory** — 11 differences among stars, pines and snow;
   the telescope itself cannot be trusted.
4. **Rainy Bookshop Lane** — 12 differences in wet lamplight, puddle
   reflections and a window full of books.

Each scene owns a pool of designed differences and deals a seeded subset
per round, so replays reshuffle the hunt while a seed (`?seed=42`)
reproduces the same round for shared challenges.

## How to play

- **Click** a difference in either picture — markers ring it on both, the
  counter drops, and chained finds build a combo multiplier up to ×2
  (10-second chain window, chime pitch climbs with it).
- **Wrong clicks cost 4 seconds** and 25 points, reset the combo, and
  shake the panel you accused.
- **Hints (H)** glimmer on both pictures at once, three per scene.
- **The twin lens (M)** magnifies both pictures at the same spot, 2.2×,
  so you compare detail against detail instead of memory.
- **Keyboard** fully works: arrows/WASD move a mirrored reticle, Tab
  switches panel, Enter marks, 1–4 jump scenes, P pauses, R restarts.
- Beat the clock for a time bonus and up to three stars per scene; run
  out and the missed differences are circled in coral for study.
- All sound is synthesized with WebAudio — found chimes, wrong-click
  thuds, hint shimmers, last-ten-seconds ticks.

## Run it

```sh
npx serve game        # then open the printed URL
# or hand the entry in exactly as the grader does:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source map

- `game/index.html` — shell, canvas, screen-reader status line
- `game/src/main.js` — boot, state, input, combo/timer rules, game loop
- `game/src/render.js` — HUD, twin panels, markers, twin lens, overlays
- `game/src/scenes.js` — the four-scene journey and seeded round dealing
- `game/src/scene-harbor.js` / `scene-market.js` / `scene-observatory.js` /
  `scene-bookshop.js` — one illustrated scene each, with its difference pool
- `game/src/paint.js` — shared flat-illustration primitives
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — deterministic screenshot staging (`?shot=cover`…)
- `main.ts` — hands `game/` + `screenshots/` to the grader with a dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=xiaobaiguyu&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
