// Farmer Bramble's brain, a small state machine:
//   chase   - runs after Tom; a clean run pulls away, every hit lets him gain.
//   corner  - once he is close he lunges to corner Tom: he closes fast, and if he reaches Tom
//             he grabs a tail feather. Survive the lunge (or turbo out of it) and he trips.
//   search  - Tom has hidden. He stops, raises his lantern and walks the stage sweeping its
//             beam. Suspicion rises while Tom is hidden, fast when the beam is on the hiding
//             place: at 100% he FINDS Tom (and corners him); if time runs out he gives up.
//   giveup  - scratches his head and wanders back, far behind.
// Each step returns EVENT_* flags for the world to pass on.

import { FARMER, HIDE, STAGE, TURKEY } from './config.js';

export const MODE_CHASE = 'chase';
export const MODE_CORNER = 'corner';
export const MODE_SEARCH = 'search';
export const MODE_GIVEUP = 'giveup';

export const FARMER_CORNER = 1;
export const FARMER_GRAB = 2;
export const FARMER_STUMBLE = 4;
export const FARMER_FOUND = 8;
export const FARMER_GIVEUP = 16;

/** Where he stands on screen for a gap (feet x). */
export function chaseX(gap) {
  return TURKEY.x - gap * FARMER.drawScale - 30;
}

export function createFarmer() {
  return {
    mode: MODE_CHASE,
    gap: FARMER.startGap,
    x: chaseX(FARMER.startGap),
    timer: 0,
    cooldown: 3,
    alert: 0,
    alertText: '',
    suspicion: 0,
    beamX: 0,
    beamOn: false,
    facing: 1,
    phase: 0,
    speech: '',
    speechTime: 0,
    shoutTimer: 3,
  };
}

function say(farmer, text, seconds = 2.2) {
  farmer.speech = text;
  farmer.speechTime = seconds;
}

function alert(farmer, text) {
  farmer.alert = 1.4;
  farmer.alertText = text;
}

/** Tom dived into a hiding place: the chase turns into a search. */
export function startSearch(farmer) {
  const closeness = 1 - Math.min(1, farmer.gap / FARMER.maxGap);
  farmer.mode = MODE_SEARCH;
  farmer.timer = 0;
  farmer.suspicion = HIDE.closeStart * closeness * closeness;
  farmer.searchFrom = Math.min(farmer.x, TURKEY.x - 160);
  say(farmer, 'Where did that bird go?', 2.4);
}

/** Tom left his hiding place. If the farmer is near, he sees it: SPOTTED, and he corners. */
export function endSearch(farmer) {
  if (farmer.mode !== MODE_SEARCH) return false;
  const dx = Math.abs(farmer.x - TURKEY.x);
  if (dx < 520) {
    farmer.mode = MODE_CORNER;
    farmer.gap = Math.max(FARMER.cornerGap - 0.4, Math.min(FARMER.cornerGap, (TURKEY.x - 30 - farmer.x) / FARMER.drawScale));
    farmer.timer = FARMER.cornerTime;
    alert(farmer, 'SPOTTED!');
    say(farmer, 'THERE you are!', 1.6);
    return true;
  }
  farmer.mode = MODE_CHASE;
  farmer.gap = Math.max(farmer.gap, Math.min(FARMER.maxGap, (TURKEY.x - 30 - farmer.x) / FARMER.drawScale));
  return false;
}

/**
 * One step of the farmer. `ctx` is { hidden, safe, shouts, random }: safe means Tom cannot be
 * grabbed right now (flickering after a hit, or in turbo).
 */
export function stepFarmer(farmer, dt, ctx) {
  let events = 0;
  farmer.alert = Math.max(0, farmer.alert - dt);
  farmer.speechTime = Math.max(0, farmer.speechTime - dt);
  farmer.cooldown = Math.max(0, farmer.cooldown - dt);

  if (farmer.mode === MODE_SEARCH) {
    farmer.timer += dt;
    const t = farmer.timer / HIDE.searchTime;
    // He walks in past the hiding place, then turns back, lantern sweeping.
    const turn = 0.58;
    const far = TURKEY.x + 220;
    const from = farmer.searchFrom;
    if (t < turn) {
      farmer.x = from + (far - from) * (t / turn);
      farmer.facing = 1;
    } else {
      farmer.x = far - (far - from) * ((t - turn) / (1 - turn));
      farmer.facing = -1;
    }
    farmer.phase += dt * 6;
    farmer.beamX = farmer.x + farmer.facing * (130 + Math.sin(farmer.timer * 2.6) * 110);
    const hideCentre = TURKEY.x + TURKEY.width / 2;
    farmer.beamOn = Math.abs(farmer.beamX - hideCentre) < HIDE.beamHalf;
    farmer.suspicion += dt * (HIDE.baseRise + (farmer.beamOn ? HIDE.beamRise : 0));
    if (farmer.suspicion >= 1) {
      farmer.suspicion = 1;
      farmer.mode = MODE_CORNER;
      farmer.gap = HIDE.foundGap;
      farmer.timer = FARMER.cornerTime;
      alert(farmer, 'FOUND YOU!');
      say(farmer, 'Gotcha now, gobbler!', 1.8);
      return FARMER_FOUND | FARMER_CORNER;
    }
    if (farmer.timer >= HIDE.searchTime) {
      farmer.mode = MODE_GIVEUP;
      farmer.timer = 0;
      farmer.gap = HIDE.giveUpGap;
      say(farmer, 'Must have flown the coop...', 2.4);
      return FARMER_GIVEUP;
    }
    return 0;
  }

  farmer.beamOn = false;
  if (farmer.mode === MODE_GIVEUP) {
    farmer.timer += dt;
    if (farmer.timer > 1.2) farmer.mode = MODE_CHASE;
  }

  if (farmer.mode === MODE_CORNER) {
    farmer.timer -= dt;
    farmer.gap -= FARMER.cornerClose * dt;
    if (farmer.gap <= FARMER.grabGap) {
      farmer.mode = MODE_CHASE;
      farmer.cooldown = FARMER.cornerCooldown;
      if (ctx.safe) {
        farmer.gap = FARMER.cornerGap + 1;
      } else {
        farmer.gap = FARMER.grabReset;
        say(farmer, 'Got a feather!', 1.6);
        events |= FARMER_GRAB;
      }
    } else if (farmer.timer <= 0 || farmer.gap > FARMER.cornerGap + 1.8) {
      farmer.mode = MODE_CHASE;
      farmer.cooldown = FARMER.cornerCooldown;
      farmer.gap = Math.min(FARMER.maxGap, farmer.gap + FARMER.stumble);
      say(farmer, 'Whoa-oof!', 1.2);
      events |= FARMER_STUMBLE;
    }
  } else if (farmer.mode === MODE_CHASE && !ctx.attract) {
    farmer.gap = Math.min(FARMER.maxGap, farmer.gap + FARMER.recover * dt);
    if (farmer.gap < FARMER.cornerGap && farmer.cooldown === 0) {
      farmer.mode = MODE_CORNER;
      farmer.timer = FARMER.cornerTime;
      alert(farmer, 'CORNERED!');
      say(farmer, 'Nowhere to run!', 1.6);
      events |= FARMER_CORNER;
    }
  }

  farmer.shoutTimer -= dt;
  if (farmer.shoutTimer <= 0 && farmer.speechTime === 0 && !ctx.attract) {
    farmer.shoutTimer = ctx.random.range(4.5, 7);
    say(farmer, ctx.random.pick(ctx.shouts));
  }
  farmer.facing = 1;
  const target = chaseX(Math.max(0, farmer.gap));
  farmer.x += (target - farmer.x) * Math.min(1, dt * 5);
  farmer.x = Math.max(-140, Math.min(STAGE.width, farmer.x));
  return events;
}
