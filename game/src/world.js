// The rules of a run. The turkey runs right at a rising speed, jumping ovens and ducking or
// jumping thrown carving knives, while Farmer Bramble chases from behind. A clean run pulls the
// turkey away; each hit costs a tail feather (a life) and lets the farmer gain. Lose every
// feather and he catches you (CAUGHT); reach Whisperwood Forest at 1000 m and you are free
// (ESCAPED). step() returns EVENT_* flags so the loop can play sounds and announce changes.

import { FARMER, GOAL_METRES, PX_PER_METRE, RUN, SCORE, STAGE, TURKEY } from './config.js';
import { gapBetween, hazardBox, overlaps, turkeyBox } from './collide.js';
import { createParticles } from './particles.js';
import { createSpawner } from './spawner.js';

export const EVENT_JUMP = 1;
export const EVENT_FLAP = 2;
export const EVENT_CORN = 4;
export const EVENT_HIT = 8;
export const EVENT_NEAR = 16;
export const EVENT_CAUGHT = 32;
export const EVENT_ESCAPED = 64;

export const OUTCOME_CAUGHT = 'caught';
export const OUTCOME_ESCAPED = 'escaped';

export function createWorld(random) {
  const particles = createParticles(random);
  const spawner = createSpawner(random);
  const state = { particles: particles.list };

  function reset() {
    Object.assign(state, {
      time: 0,
      speed: RUN.startSpeed,
      scroll: 0,
      metres: 0,
      score: 0,
      corn: 0,
      nearMisses: 0,
      lives: TURKEY.lives,
      gap: FARMER.startGap,
      outcome: null,
      outcomeTime: 0,
      shake: 0,
      flash: 0,
      hazards: [],
      turkey: { y: STAGE.ground, vy: 0, onGround: true, ducking: false, height: TURKEY.height, flapsLeft: 1, invulnerable: 0, runPhase: 0, squash: 0 },
    });
    particles.clear();
    spawner.reset();
  }

  /** Pop-up text would clutter an ending card. */
  function clearPopups() {
    for (let i = particles.list.length - 1; i >= 0; i -= 1) if (particles.list[i].kind === 'text') particles.list.splice(i, 1);
  }

  function hurt(hazard) {
    const t = state.turkey;
    state.lives -= 1;
    state.gap = Math.max(1.2, state.gap - FARMER.hitGain);
    t.invulnerable = TURKEY.invulnerable;
    state.shake = 0.45;
    state.flash = 0.25;
    particles.feathers(TURKEY.x + TURKEY.width / 2, t.y - t.height / 2, 22);
    particles.popup(TURKEY.x + 10, t.y - t.height - 20, hazard.kind === 'oven' ? 'TOO HOT!' : 'OUCH!', '#ff5a4e');
    if (state.lives <= 0) {
      state.outcome = OUTCOME_CAUGHT;
      clearPopups();
      state.gap = 0.6;
      return EVENT_HIT | EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }

  /**
   * Advance one fixed step. `controls` is { jump, jumpHeld, duck } for this step. In attract mode
   * (the title screen) the turkey just runs and nothing spawns.
   */
  function step(dt, controls, attract = false) {
    let events = 0;
    const t = state.turkey;
    state.time += dt;
    state.shake = Math.max(0, state.shake - dt);
    state.flash = Math.max(0, state.flash - dt);

    if (state.outcome) {
      state.outcomeTime += dt;
      particles.step(dt, 0);
      return 0;
    }

    state.speed = Math.min(RUN.topSpeed, state.speed + RUN.acceleration * dt * (attract ? 0 : 1));
    const moved = state.speed * dt;
    state.scroll += moved;
    if (!attract) {
      state.metres += moved / PX_PER_METRE;
      state.score += (moved / PX_PER_METRE) * SCORE.perMetre;
    }

    // Legs and wings.
    const wasGround = t.onGround;
    t.ducking = controls.duck && t.onGround;
    t.height = t.ducking ? TURKEY.duckHeight : TURKEY.height;
    if (controls.jump) {
      if (t.onGround) {
        t.vy = -TURKEY.jumpSpeed;
        t.onGround = false;
        t.squash = -0.2;
        events |= EVENT_JUMP;
        particles.dust(TURKEY.x + 30, STAGE.ground, 6, state.speed);
      } else if (t.flapsLeft > 0) {
        t.vy = -TURKEY.flapSpeed;
        t.flapsLeft -= 1;
        events |= EVENT_FLAP;
        particles.feathers(TURKEY.x + 20, t.y - 40, 4);
      }
    }
    if (!t.onGround) {
      const g = controls.jumpHeld && t.vy < 0 ? TURKEY.floatGravity : TURKEY.gravity;
      t.vy += g * dt;
      t.y += t.vy * dt;
      if (t.y >= STAGE.ground) {
        t.y = STAGE.ground;
        t.vy = 0;
        t.onGround = true;
        t.flapsLeft = 1;
        t.squash = 0.25;
      }
    }
    if (t.onGround && !wasGround) particles.dust(TURKEY.x + 36, STAGE.ground, 8, state.speed);
    t.squash *= 1 - 10 * dt;
    t.runPhase += dt * state.speed / 38;
    t.invulnerable = Math.max(0, t.invulnerable - dt);
    if (t.onGround && Math.floor(t.runPhase) % 3 === 0 && random.chance(0.35)) particles.dust(TURKEY.x + 20, STAGE.ground, 1, state.speed);

    // The chase: a clean run pulls away.
    state.gap = Math.min(FARMER.maxGap, state.gap + FARMER.recover * dt * (attract ? 0 : 1));

    // Hazards.
    if (!attract) {
      const progress = (state.speed - RUN.startSpeed) / (RUN.topSpeed - RUN.startSpeed);
      for (const made of spawner.step(dt, progress, state.metres, state.speed)) state.hazards.push(made);
    }
    const body = turkeyBox(t, TURKEY.x, TURKEY.width);
    for (let i = state.hazards.length - 1; i >= 0; i -= 1) {
      const h = state.hazards[i];
      h.x += (h.vx - state.speed) * dt;
      if (h.x + h.w < -60 || h.taken) {
        state.hazards.splice(i, 1);
        continue;
      }
      if (h.kind === 'oven' && random.chance(0.12)) particles.steam(h.x + h.w / 2, h.y);
      const box = hazardBox(h);
      if (h.kind === 'corn') {
        if (overlaps(body, box)) {
          h.taken = true;
          state.corn += 1;
          state.score += SCORE.corn;
          state.gap = Math.min(FARMER.maxGap, state.gap + FARMER.cornGain);
          particles.sparkle(h.x + h.w / 2, h.y + h.h / 2);
          particles.popup(h.x, h.y - 10, `+${SCORE.corn}`, '#ffd35c');
          events |= EVENT_CORN;
        }
        continue;
      }
      if (!h.passed && t.invulnerable === 0 && overlaps(body, box)) {
        h.passed = true;
        events |= hurt(h);
        if (state.outcome) return events;
        continue;
      }
      if (!h.passed && h.x + h.w < body.x) {
        h.passed = true;
        if (gapBetween(body, box) < 26 && t.invulnerable === 0) {
          state.nearMisses += 1;
          state.score += SCORE.nearMiss;
          particles.popup(TURKEY.x - 20, t.y - t.height - 30, 'CLOSE CALL!', '#7ee0ff');
          events |= EVENT_NEAR;
        }
      }
    }

    particles.step(dt, state.speed);

    if (!attract && state.metres >= GOAL_METRES) {
      state.metres = GOAL_METRES;
      state.outcome = OUTCOME_ESCAPED;
      clearPopups();
      state.score += state.lives * 500;
      particles.confetti(120);
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
