// Hiding places: hay piles in the farmyard and barn, barrels in the barn, cupboards in the
// kitchen. When Tom is level with one and on the ground he can dive in (E, H or Shift, or a
// click on it). The run stops, the farmer starts searching, and Tom picks his moment: stay
// hidden until the farmer gives up (big lead, SNEAKY bonus), or burst out early and risk being
// SPOTTED if the farmer is still close. Each hiding place works once.

import { TURKEY } from './config.js';

const REACH_BACK = 30;
const REACH_FRONT = 46;

/** The hiding place Tom could dive into right now, or null. */
export function hideSpotInReach(state) {
  const t = state.turkey;
  if (!t.onGround || t.hidden) return null;
  const mid = TURKEY.x + TURKEY.width / 2;
  for (const h of state.hazards) {
    if (!h.hide || h.used) continue;
    if (h.x - REACH_FRONT < mid && h.x + h.w + REACH_BACK > mid) return h;
  }
  return null;
}

/** Is a stage point (a click) on this hiding place? */
export function isOnSpot(spot, point) {
  return point.x >= spot.x - 20 && point.x <= spot.x + spot.w + 20 && point.y >= spot.y - 40 && point.y <= spot.y + spot.h + 10;
}

export function enterHide(state, spot) {
  const t = state.turkey;
  spot.used = true;
  spot.x = TURKEY.x + TURKEY.width / 2 - spot.w / 2;
  t.hidden = true;
  t.hideSpot = spot;
  t.ducking = false;
  t.vy = 0;
  state.runSpeed = state.speed;
  state.speed = 0;
  state.hides += 1;
}

export function leaveHide(state) {
  const t = state.turkey;
  t.hidden = false;
  t.hideSpot = null;
  t.invulnerable = Math.max(t.invulnerable, 0.5);
}
