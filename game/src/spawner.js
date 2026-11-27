// Decides what comes at the turkey next. Hazards arrive in short patterns (a lone oven, a knife
// thrown low to jump or high to duck, an oven with corn above it, a double knife), spaced closer
// as the run speeds up, and stop just before Whisperwood so the finish is a clear dash.
// Knives fly faster than the ground scrolls, so every hazard is scheduled by when it will reach
// the turkey: no two arrive closer together than a fair reaction time (and an oven's jump).

import { GOAL_METRES, HAZARD, STAGE, TURKEY } from './config.js';

const G = STAGE.ground;
const TURKEY_FRONT = TURKEY.x + TURKEY.width;

/** Seconds of clear air each hazard needs after it, before the next may arrive. */
const SPACING = { oven: 0.95, knife: 0.62 };

function oven(x) {
  return { kind: 'oven', x, y: G - HAZARD.oven.height, w: HAZARD.oven.width, h: HAZARD.oven.height, vx: 0, passed: false };
}

/** A carving knife thrown along the ground (jump it) or at head height (duck it). */
function knife(x, high) {
  const h = HAZARD.knife.height;
  const y = high ? G - 72 - h / 2 : G - 24 - h / 2;
  return { kind: 'knife', x, y, w: HAZARD.knife.width, h, vx: -HAZARD.knife.speed, high, passed: false };
}

function corn(x, y) {
  return { kind: 'corn', x, y, w: HAZARD.corn.width, h: HAZARD.corn.height, vx: 0, taken: false, bob: x * 0.01 };
}

const PATTERNS = [
  (x) => [oven(x)],
  (x) => [knife(x, false)],
  (x) => [knife(x, true)],
  (x) => [oven(x), corn(x + 40, G - 250)],
  (x) => [corn(x, G - 70), corn(x + 70, G - 120), corn(x + 140, G - 70)],
  (x) => [knife(x, true), knife(x + 520, false)],
  (x) => [oven(x), knife(x + 620, true)],
];

export function createSpawner(random) {
  let timer = 1.2;
  let clock = 0;
  /** The earliest time the next hazard may reach the turkey. */
  let nextFree = 0;

  /** Push a hazard right, if needed, so it reaches the turkey no sooner than nextFree. */
  function schedule(h, speed, ease) {
    if (h.kind === 'corn') return 0;
    const closing = speed - h.vx;
    let arrival = clock + (h.x - TURKEY_FRONT) / closing;
    let shift = 0;
    if (arrival < nextFree) {
      shift = (nextFree - arrival) * closing;
      h.x += shift;
      arrival = nextFree;
    }
    nextFree = arrival + SPACING[h.kind] * ease;
    return shift;
  }

  return {
    reset() {
      timer = 1.2;
      clock = 0;
      nextFree = 0;
    },
    /** Hazards to add this step, given progress (0..1 of top speed), metres run and speed. */
    step(dt, progress, metres, speed) {
      clock += dt;
      timer -= dt;
      if (timer > 0 || metres > GOAL_METRES - 70) return [];
      const gap = HAZARD.gapStart + (HAZARD.gapEnd - HAZARD.gapStart) * progress;
      timer = gap * random.range(0.85, 1.35);
      const choices = metres < 60 ? PATTERNS.slice(0, 2) : PATTERNS;
      const made = random.pick(choices)(STAGE.width + 40);
      if (made.length > 1) timer += 0.45;
      const ease = 1.15 - progress * 0.2;
      // Corn keeps its place relative to the hazard it rides with.
      let shift = 0;
      for (const h of made) {
        if (h.kind === 'corn') h.x += shift;
        else shift = schedule(h, speed, ease);
      }
      return made;
    },
  };
}
