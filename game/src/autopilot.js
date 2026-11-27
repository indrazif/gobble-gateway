// An autopilot that plays the real rules, for the screenshot scenes, ?demo and the fairness
// tests: it jumps or ducks the nearest danger, hops for pickups, hides when cornered and tosses
// a decoy when Biscuit has the scent. Options: careless, hide, stayHidden, decoy.

import { TURKEY } from './config.js';
import { hideSpotInReach } from './hiding.js';
import { PICKUPS } from './powerups.js';
import { canDecoy } from './hound.js';

const LOW = new Set(['oven', 'pot', 'pumpkin']);
const IDLE = { jump: false, jumpHeld: false, duck: false, hide: false };

export function autopilot(state, options = {}) {
  const t = state.turkey;
  if (t.hidden) return { ...IDLE, decoy: options.decoy !== false && canDecoy(state) && state.hound.onScent };
  const front = TURKEY.x + TURKEY.width;
  if (options.hide !== false && (state.farmer.mode === 'corner' || options.hideAlways) && hideSpotInReach(state)) {
    return { ...IDLE, hide: true };
  }
  let next = null;
  let treat = null;
  for (const h of state.hazards) {
    if (h.hide || h.passed || h.smashed) continue;
    if (h.x + h.w < TURKEY.x) continue;
    if (PICKUPS.has(h.kind)) {
      if (h.kind !== 'corn' && (treat === null || h.x < treat.x)) treat = h;
      continue;
    }
    if (next === null || h.x < next.x) next = h;
  }
  if (options.careless) return IDLE;
  if (next !== null) {
    const closing = state.speed - next.vx;
    const eta = (next.x - front) / closing;
    if (!LOW.has(next.kind) && next.high) return { ...IDLE, duck: eta < 0.35 };
    const lead = next.kind === 'oven' || next.kind === 'pot' ? 0.2 : 0.16;
    if (eta < lead + 0.25 || treat === null) {
      const jump = t.onGround && eta < lead && eta > -0.1;
      return { ...IDLE, jump, jumpHeld: !t.onGround && t.vy < 0 && next.kind !== 'knife' };
    }
  }
  if (treat !== null) {
    const eta = (treat.x - front) / state.speed;
    return { ...IDLE, jump: t.onGround && eta < 0.22 && eta > 0, jumpHeld: !t.onGround && t.vy < 0 };
  }
  return IDLE;
}
