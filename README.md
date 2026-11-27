# Gobble Getaway

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/indrazif/gobble-gateway/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/indrazif/gobble-gateway/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Tom the turkey is not becoming Thanksgiving dinner. Run him 1000 m across the farm at sunset to
Whisperwood Forest while Farmer Bramble chases you with a carving fork. Jump the hot ovens, jump
or duck the thrown carving knives, grab corn to pull ahead. Every hit costs a tail feather and
lets the farmer gain: lose all three and you are **CAUGHT**; reach the trees and you have
**ESCAPED**.

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Start / run again | Space, Enter | click |
| Jump (press again in the air to flap) | Space, W, Up | left click |
| Duck | S, Down | hold right button |
| Pause | P, Escape | |
| Mute | M | |

## Run it

- Play: `node serve.ts` and open http://localhost:8080 (desktop Chrome). No build step, no
  libraries, no network requests.
- Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.
- Screenshot scenes: `?shot=title|play|caught|escaped&seed=1` (see `shots.json`) play the real
  rules forward with an autopilot, paint, and set `window.__shotReady`.

## Layout

- `game/src/config.js` tuning numbers; `random.js` seeded RNG; `input.js` keyboard and mouse
- `game/src/world.js` run rules; `spawner.js` hazard patterns; `collide.js` hitboxes;
  `particles.js` effects state; `autopilot.js` + `shots.js` screenshot staging;
  `audio.js` WebAudio-synthesised sound and music; `storage.js` best score; `main.js` loop
- `game/src/draw/` canvas art: `scenery.js` parallax farm and forest, `actors.js` turkey,
  farmer, oven, knife, corn; `hud.js`; `screens.js` title/pause/endings; `effects.js`;
  `renderer.js` frame composition
- `vendor/makefun-game.ts` is make.fun's library, unchanged.

All art is drawn in code and all sound is synthesised; there are no asset files.

## License

MIT, see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
