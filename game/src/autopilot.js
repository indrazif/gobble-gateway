// A simple autopilot that plays the real rules, used to stage the screenshot scenes. It reads
// the nearest hazard ahead and jumps ovens and low knives, ducks high knives. `careless` makes
// it ignore hazards, so it gets hit (for the CAUGHT ending and the play scene's lost feather).

import { TURKEY } from './config.js';

export function autopilot(state, careless) {
  const t = state.turkey;
  const front = TURKEY.x + TURKEY.width;
  let next = null;
  for (const h of state.hazards) {
    if (h.kind === 'corn' || h.passed) continue;
    if (h.x + h.w < TURKEY.x) continue;
    if (next === null || h.x < next.x) next = h;
  }
  if (careless || next === null) return { jump: false, jumpHeld: false, duck: false };
  const closing = state.speed - next.vx;
  const eta = (next.x - front) / closing;
  if (next.kind === 'knife' && next.high) return { jump: false, jumpHeld: false, duck: eta < 0.35 };
  const lead = next.kind === 'oven' ? 0.2 : 0.16;
  const jump = t.onGround && eta < lead && eta > -0.1;
  return { jump, jumpHeld: !t.onGround && t.vy < 0 && next.kind === 'oven', duck: false };
}
