// What each pickup does when Tom grabs it: corn is points and a sugar rush away from the
// farmer, a golden feather grows back a tail feather (a life), and a hot pepper sets off a
// TURBO GOBBLE: faster, untouchable and pulling clear of the farmer for a few seconds.

import { FARMER, POWERUP, SCORE, TURKEY } from './config.js';
import { addPoints, bumpCombo } from './scoring.js';

export const PICKUPS = new Set(['corn', 'feather', 'pepper']);

/** Apply a pickup; returns the pop-up text and its colour. */
export function applyPickup(state, item) {
  const farmer = state.farmer;
  bumpCombo(state);
  if (item.kind === 'corn') {
    state.corn += 1;
    farmer.gap = Math.min(FARMER.maxGap, farmer.gap + FARMER.cornGain);
    return { text: `+${addPoints(state, SCORE.corn)}`, colour: '#ffd35c' };
  }
  if (item.kind === 'feather') {
    state.powerups += 1;
    if (state.lives < TURKEY.maxLives) {
      state.lives += 1;
      return { text: '+1 FEATHER!', colour: '#ffe9a8' };
    }
    return { text: `+${addPoints(state, SCORE.feather)}`, colour: '#ffe9a8' };
  }
  state.powerups += 1;
  state.turkey.turbo = POWERUP.turboTime;
  farmer.gap = Math.min(FARMER.maxGap, farmer.gap + POWERUP.turboGap);
  addPoints(state, SCORE.pepper);
  return { text: 'TURBO GOBBLE!', colour: '#ff7a3d' };
}
