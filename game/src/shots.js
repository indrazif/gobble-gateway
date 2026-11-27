// The screenshot scenes behind ?shot=title|play|caught|escaped (with &seed=N). Each one plays
// the real rules forward from a fresh world with the autopilot, so every frame is what a real
// run looks like, and the same seed always gives the same frame.

import { STEP } from './config.js';
import { autopilot } from './autopilot.js';
import { OUTCOME_CAUGHT, OUTCOME_ESCAPED } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './draw/renderer.js';

const LIMIT_STEPS = 60 * 400;

function runUntil(world, carelessWhen, stopWhen) {
  for (let i = 0; i < LIMIT_STEPS; i += 1) {
    const s = world.state;
    world.step(STEP, autopilot(s, carelessWhen(s)), false);
    if (stopWhen(s)) return true;
  }
  return false;
}

/** Stage `name` on `world`; returns the screen to draw and the best score to show. */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    // Take one hit early (a feather lost, the farmer closer), then run clean until Tom is
    // mid-leap over an oven with more trouble coming.
    runUntil(
      world,
      (s) => s.lives === 3,
      (s) => {
        if (s.metres < 80 || s.turkey.onGround || s.gap > 11.5) return false;
        const over = s.hazards.some((h) => h.kind === 'oven' && Math.abs(h.x - 360) < 70);
        const more = s.hazards.some((h) => h.x > 640 && h.x < 1180);
        return over && more && s.turkey.y < 500;
      },
    );
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'caught') {
    runUntil(world, (s) => s.metres > 430, (s) => s.outcome === OUTCOME_CAUGHT && s.outcomeTime > 0.5);
    return { screen: SCREEN_OVER, best: 18240 };
  }
  if (name === 'escaped') {
    runUntil(world, () => false, (s) => s.outcome === OUTCOME_ESCAPED && s.outcomeTime > 1.2);
    return { screen: SCREEN_OVER, best: 0 };
  }
  for (let i = 0; i < 60 * 3; i += 1) world.step(STEP, { jump: i === 120, jumpHeld: i < 150, duck: false }, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
