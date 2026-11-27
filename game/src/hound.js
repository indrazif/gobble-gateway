// Biscuit, Farmer Bramble's bloodhound, from the barn on. He gallops at the farmer's heels;
// when Tom hides he sniffs his way to the hiding place, and while his nose is on it suspicion
// climbs fast. A corn decoy (C/Q while hidden, 5 corn) sends him off to eat for a few seconds.

import { HOUND, TURKEY } from './config.js';
import { MODE_SEARCH } from './farmer-ai.js';

export const HOUND_SNIFF = 1;
export const HOUND_DECOY = 2;

export const HOUND_OFF = 'off';
export const HOUND_RUN = 'run';
export const HOUND_SNIFFING = 'sniff';
export const HOUND_EATING = 'eat';

export function createHound() {
  return { mode: HOUND_OFF, x: -260, phase: 0, timer: 0, decoy: 0, decoyX: 0, onScent: false, scentTime: 0, callout: 0 };
}

/** Screen pixels from his middle to the tip of his nose (draw/hound.js paints him to match). */
export const NOSE_REACH = 105;

/** Where his nose is: in front of his head, the way he faces. */
export function noseX(hound) {
  return hound.x + (hound.mode === HOUND_EATING ? -NOSE_REACH : NOSE_REACH);
}

/** Can Tom flick a decoy right now? */
export function canDecoy(state) {
  const h = state.hound;
  return state.turkey.hidden && h.mode !== HOUND_OFF && h.decoy <= 0 && state.corn >= HOUND.decoyCost;
}

function approach(hound, target, speed, dt) {
  const d = target - hound.x;
  const move = Math.sign(d) * Math.min(Math.abs(d), speed * dt);
  hound.x += move;
  return Math.abs(d) < 2;
}

/**
 * One step of Biscuit. `wantDecoy` is Tom's C/Q press this step. He only hunts from the barn
 * on (state.stage >= 1), though he trots along on the title screen; returns HOUND_* flags.
 */
export function stepHound(state, dt, wantDecoy, attract = false) {
  const h = state.hound;
  const f = state.farmer;
  let events = 0;
  h.callout = Math.max(0, h.callout - dt);
  h.decoy = Math.max(0, h.decoy - dt);
  if (state.stage < 1 && !attract) {
    h.mode = HOUND_OFF;
    h.x = Math.min(h.x, f.x - 200);
    h.onScent = false;
    return 0;
  }
  if (h.mode === HOUND_OFF) h.x = f.x - 120;

  if (f.mode === MODE_SEARCH && state.turkey.hidden) {
    if (wantDecoy && canDecoy(state)) {
      state.corn -= HOUND.decoyCost;
      h.decoy = HOUND.decoyTime;
      h.decoyX = TURKEY.x - 330;
      h.onScent = false;
      events |= HOUND_DECOY;
    }
    if (h.decoy > 0) {
      h.mode = HOUND_EATING;
      h.phase += dt * (Math.abs(h.decoyX - h.x) > 4 ? 16 : 5);
      approach(h, h.decoyX, HOUND.dashSpeed, dt);
      h.onScent = false;
    } else {
      // Nose down, zig-zagging along the floor towards the hiding place.
      h.mode = HOUND_SNIFFING;
      h.timer += dt;
      const hideCentre = TURKEY.x + TURKEY.width / 2;
      const target = hideCentre - NOSE_REACH + Math.sin(h.timer * HOUND.weave) * HOUND.weaveWidth;
      approach(h, target, HOUND.sniffSpeed, dt);
      h.phase += dt * 7;
      const was = h.onScent;
      h.onScent = Math.abs(noseX(h) - hideCentre) < HOUND.scentRange;
      if (h.onScent) {
        f.suspicion += dt * HOUND.sniffRise;
        h.scentTime += dt;
        if (!was) {
          h.callout = 1.3;
          events |= HOUND_SNIFF;
        }
      }
    }
    return events;
  }

  // Chasing: gallop at the farmer's heels, a little ahead of him but never on Tom's tail.
  h.mode = HOUND_RUN;
  h.timer = 0;
  h.onScent = false;
  const target = Math.min(f.x + 140, TURKEY.x - 150);
  h.x += (target - h.x) * Math.min(1, dt * 4);
  h.phase += dt * 15;
  return events;
}
