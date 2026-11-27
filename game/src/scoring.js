// Points, the combo and the medal at the end. Close calls and pickups raise the combo (up to
// x5) and every point is multiplied by it; a hit or a grab breaks it, and it fades if nothing
// keeps it going. The medal names how far Tom got and how well.

import { GOAL_METRES, SCORE } from './config.js';

export function addPoints(state, base) {
  const gained = Math.round(base * state.combo);
  state.score += gained;
  return gained;
}

export function bumpCombo(state) {
  state.combo = Math.min(SCORE.maxCombo, state.combo + 1);
  state.comboTimer = SCORE.comboTime;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
}

export function breakCombo(state) {
  state.combo = 1;
  state.comboTimer = 0;
}

export function stepCombo(state, dt) {
  if (state.combo <= 1) return;
  state.comboTimer -= dt;
  if (state.comboTimer <= 0) {
    state.combo -= 1;
    state.comboTimer = state.combo > 1 ? SCORE.comboTime * 0.5 : 0;
  }
}

/** The medal for a finished run: tier 0 (none) to 3 (gold), with its title. */
export function medalFor(state) {
  const escaped = state.outcome === 'escaped';
  if (escaped && state.lives >= 3 && state.score >= 50000) return { tier: 3, title: 'GOLDEN GOBBLER' };
  if (escaped) return { tier: 2, title: 'FREE BIRD' };
  if (state.metres >= GOAL_METRES * 0.66) return { tier: 1, title: 'KITCHEN DAREDEVIL' };
  if (state.metres >= GOAL_METRES * 0.33) return { tier: 1, title: 'BARN STORMER' };
  return { tier: 0, title: 'FARMYARD FLAPPER' };
}
