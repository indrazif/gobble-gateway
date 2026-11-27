# Gobble Getaway

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/indrazif/gobble-gateway/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/indrazif/gobble-gateway/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Tom the turkey is not becoming Thanksgiving dinner. Run him 1000 m through three stages, the
**farmyard** at sunset, the lantern-lit **barn** and Farmer Bramble's **kitchen**, and out the back
door to Whisperwood Forest. Jump hot ovens and boiling pots, duck carving knives and cleavers, grab
corn for combos, and use a golden feather (+1 life) or a hot pepper (turbo gobble). The farmer
chases, then **corners** you (SPOTTED!). Dive into a hay pile, barrel or cupboard to **hide**: he
sweeps his lantern and fills a suspicion meter. Stay unseen and he gives up; get found and he
pounces. Each stage is faster and nastier. Lose all three tail feathers and you are **CAUGHT**
(served on a platter); reach the door and you have **ESCAPED**. Medals and a saved best score
give you a reason to run again.

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Start / run again | Space, Enter | click |
| Jump (press again in the air to flap) | Space, W, Up | left click |
| Duck | S, Down | hold right button |
| Hide (next to hay, barrel or cupboard) | E, H, Shift | |
| Pause | P, Escape | |
| Mute | M | |

## Run it

- Play: `node serve.ts` and open http://localhost:8080 (desktop Chrome). No build step, no
  libraries, no network requests.
- Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.
- Screenshot scenes: `?shot=cover|title|hide|caught|escaped&seed=1` (see `shots.json`) play the
  real rules forward with an autopilot, stage the scene, paint, and set `window.__shotReady`.

## Layout

- `game/src/config.js` tuning numbers; `stages.js` the three stages; `random.js` seeded RNG;
  `input.js` keyboard and mouse
- `game/src/world.js` run rules; `farmer-ai.js` chase / corner / search / give-up; `hiding.js`
  hide spots; `powerups.js` corn, feather, pepper; `scoring.js` combos and medals;
  `spawner.js` per-stage hazard patterns; `collide.js` hitboxes; `particles.js` effects state;
  `autopilot.js` + `shots.js` screenshot staging; `audio.js` WebAudio-synthesised sound and
  music; `storage.js` best score; `main.js` loop
- `game/src/draw/` canvas art: `farm.js`, `barn.js`, `kitchen.js` stage backdrops and
  `backdrop.js` to join them; `actors.js` turkey, farmer, oven, knife, corn; `props.js` hide
  spots, pots, cleavers, pickups; `farmer-fx.js` lantern beam and speech; `banners.js`;
  `hud.js`; `screens.js` title/pause/endings; `effects.js`; `renderer.js` frame composition
- `vendor/makefun-game.ts` is make.fun's library, unchanged.

All art is drawn in code and all sound is synthesised; there are no asset files.

## License

MIT, see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
