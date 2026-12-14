# Twinlight Atlas — The Cartographer's Two Maps

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sina22331/twinlight-atlas/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sina22331/twinlight-atlas/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about a night cartographer, Wren, whose atlas of
twelve illustrated places was copied once by a careless hand. Every page
exists twice — the original and the copy — and the copy lies. Find every
difference, ring it in brass, and stamp the page true.

**12 scenes · 114 differences · 4 chapters · 3 modes**

## How to play

- Pick a page on the atlas map and a mode: **Calm** (no clock), **Timed**
  (the lantern oil burns down; wrong marks cost 5 seconds), or **Endless
  Atlas** (the same places re-inked with fresh differences, streak scoring).
- Click or tap either map where the two pictures differ. A brass ring marks
  the find on both panels; the counter tracks how many remain.
- **Hint (H)** — Wren's lantern pulses over the quarter hiding one
  difference. Three to start, one more for every three finds.
- **Magnifier (M or hold Shift)** — twin lenses zoom both maps at once.
- **Inspect (I)** — the inspection card names every difference you have
  found and counts the ones still hiding.
- Keyboard: arrows move the brass cursor, Tab swaps panels, Enter marks,
  P pauses, R restarts, Esc goes back.

Differences are fair but hidden by design: missing gulls, re-lettered signs,
recoloured sails, moved rowboats, clock hands at the wrong hour, laundry
reshuffled, a snowman's scarf changed, stars that were not there yesterday.
Later chapters hide more of them, more subtly: 7 differences in Gullwater
Harbor, 12 at the Midnight Atlas Fair.

Finishing a page earns 1–3 stars and ink, stamps it TRUE in the inspection
ledger, and unlocks the next page. The ledger keeps a calendar of the twelve
nights, every stamp, and the recorded name of every lie you have caught.

## Running it

Static files, no build step, no network. Serve `game/` with any static
server, or from this directory:

```
node serve.ts
```

then open the printed address. `node main.ts` with `MAKEFUN_OUTPUT_DIR` set
produces the hand-in output (`game/`, `screenshots/`, `dossier.json`).

## Structure

- `game/src/scenes-data.js` — the twelve scenes as data: named objects and
  declared differences.
- `game/src/scene-objects.js` — the illustrated vocabulary: one painter per
  kind of thing that can stand in a scene.
- `game/src/scene-render.js` — backdrops, twin-panel pre-rendering with
  mutations applied, paper grain, and Wren herself.
- `game/src/game-state.js` — modes, timers, scoring, hints, stars, progress.
- `game/src/ui-panels.js` / `atlas.js` / `ui-kit.js` — play screen, atlas
  map, inspection ledger, shared furniture.
- `game/src/effects.js`, `audio.js`, `input.js`, `main.js` — juice,
  procedural plucked-string music and chimes, input, boot and actions.

All art and music are procedural and original; there are no external assets.
