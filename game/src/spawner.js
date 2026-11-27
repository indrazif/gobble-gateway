// Decides what comes at the turkey next, stage by stage. Hazards arrive in short patterns
// (a lone oven, a knife thrown low to jump or high to duck, a rolling pumpkin, a boiling pot,
// a spinning cleaver, pairs of them later on), spaced closer as the stage speeds up. Every so
// often a hiding place comes by (hay, a barrel, a kitchen cupboard), and now and then a
// power-up: corn, a golden feather (a life) or a hot pepper (turbo). Every thing is scheduled
// by when it reaches the turkey, so no two arrive closer together than a fair reaction time.

import { GOAL_METRES, HAZARD, STAGE, TURKEY } from './config.js';

const G = STAGE.ground;
const TURKEY_FRONT = TURKEY.x + TURKEY.width;

/** Seconds of clear air each thing needs after it, before the next may arrive. */
const SPACING = { oven: 0.95, pot: 0.88, knife: 0.62, cleaver: 0.72, pumpkin: 0.74, hide: 1.25, feather: 0.4, pepper: 0.4 };
/** Seconds between hiding places, at least. */
const HIDE_EVERY = [9, 13];
/** Metres between rare power-ups, at least. */
const RARE_EVERY = 170;

function make(kind, x, y, extra = {}) {
  const size = HAZARD[kind];
  return { kind, x, y, w: size.width, h: size.height, vx: 0, passed: false, taken: false, ...extra };
}

const oven = (x) => make('oven', x, G - HAZARD.oven.height);
const pot = (x) => make('pot', x, G - HAZARD.pot.height);
const pumpkin = (x) => make('pumpkin', x, G - HAZARD.pumpkin.height, { vx: -HAZARD.pumpkin.speed, spin: 0 });
/** A carving knife thrown along the ground (jump it) or at head height (duck it). */
const knife = (x, high) => make('knife', x, high ? G - 72 - HAZARD.knife.height / 2 : G - 24 - HAZARD.knife.height / 2, { vx: -HAZARD.knife.speed, high });
/** A meat cleaver spun at head height: duck. */
const cleaver = (x) => make('cleaver', x, G - 78 - HAZARD.cleaver.height / 2, { vx: -HAZARD.cleaver.speed, high: true, spin: 0 });
const corn = (x, y) => make('corn', x, y, { bob: x * 0.01 });

const PATTERNS = {
  oven: (x) => [oven(x), corn(x + 40, G - 250)],
  pot: (x) => [pot(x)],
  pumpkin: (x) => [pumpkin(x)],
  knifeLow: (x) => [knife(x, false)],
  knifeHigh: (x) => [knife(x, true)],
  cleaver: (x) => [cleaver(x)],
  cornRow: (x) => [corn(x, G - 70), corn(x + 70, G - 120), corn(x + 140, G - 70)],
  knifePair: (x) => [knife(x, true), knife(x + 520, false)],
  ovenKnife: (x) => [oven(x), knife(x + 620, true)],
  potCleaver: (x) => [pot(x), cleaver(x + 640)],
};

const HIDES = { farm: ['hay'], barn: ['hay', 'barrel'], kitchen: ['cupboard'] };

export function createSpawner(random) {
  let timer = 1.2;
  let clock = 0;
  let hideTimer = 6;
  let rareAt = 120;
  /** The earliest time the next hazard may reach the turkey. */
  let nextFree = 0;

  /** Push a thing right, if needed, so it reaches the turkey no sooner than nextFree. */
  function schedule(h, speed, ease) {
    const closing = speed - h.vx;
    let arrival = clock + (h.x - TURKEY_FRONT) / closing;
    let shift = 0;
    if (arrival < nextFree) {
      shift = (nextFree - arrival) * closing;
      h.x += shift;
      arrival = nextFree;
    }
    const key = h.kind === 'hay' || h.kind === 'barrel' || h.kind === 'cupboard' ? 'hide' : h.kind;
    nextFree = arrival + (SPACING[key] ?? 0.5) * ease;
    return shift;
  }

  function hideSpot(stage, x) {
    const kind = random.pick(HIDES[stage.id]);
    return make(kind, x, G - HAZARD[kind].height, { hide: true, used: false });
  }

  return {
    reset() {
      timer = 1.2;
      clock = 0;
      hideTimer = 6;
      rareAt = 120;
      nextFree = 0;
    },
    /** Push the schedule back after a hide, so nothing is waiting on the doorstep. */
    delay(seconds) {
      nextFree = Math.max(nextFree, clock) + seconds;
      timer = Math.max(timer, seconds * 0.5);
    },
    /** Things to add this step, given the stage, progress through it (0..1), metres and speed. */
    step(dt, stage, progress, metres, speed) {
      clock += dt;
      timer -= dt;
      hideTimer -= dt;
      if (metres > GOAL_METRES - 60) return [];
      const ease = 1.15 - progress * 0.2;
      const x = STAGE.width + 60;
      if (hideTimer <= 0 && timer <= 0.4) {
        hideTimer = random.range(HIDE_EVERY[0], HIDE_EVERY[1]);
        const spot = hideSpot(stage, x);
        nextFree = Math.max(nextFree, clock + (x - TURKEY_FRONT) / speed - 0.2);
        schedule(spot, speed, 1);
        return [spot];
      }
      if (timer > 0) return [];
      const [gapStart, gapEnd] = stage.spawnGap;
      timer = (gapStart + (gapEnd - gapStart) * progress) * random.range(0.85, 1.3);
      if (metres >= rareAt) {
        rareAt = metres + RARE_EVERY + random.range(0, 60);
        const kind = random.chance(0.5) ? 'feather' : 'pepper';
        const item = make(kind, x, G - 150, { bob: x * 0.02 });
        schedule(item, speed, 1);
        return [item];
      }
      const pool = metres < 50 ? ['oven', 'knifeLow'] : stage.hazards;
      const made = PATTERNS[random.pick(pool)](x);
      if (made.length > 1) timer += 0.45;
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
