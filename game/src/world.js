// The rules of a run: Tom runs right through farmyard, barn and kitchen at a rising speed,
// dodging hazards, grabbing pickups and hiding, while the farmer (farmer-ai.js) and Biscuit
// (hound.js) hunt him. Each hit or grab costs a tail feather; lose them all and he is CAUGHT,
// reach the back door at 1000 m and he has ESCAPED. step() returns EVENT_* flags.

import { FARMER, GOAL_METRES, HIDE, PX_PER_METRE, POWERUP, RUN, SCORE, STAGE, TURKEY } from './config.js';
import { gapBetween, hazardBox, overlaps, turkeyBox } from './collide.js';
import { createParticles } from './particles.js';
import { createSpawner } from './spawner.js';
import { STAGES, stageIndexAt, stageLength } from './stages.js';
import { createFarmer, endSearch, startSearch, stepFarmer, FARMER_CORNER, FARMER_FOUND, FARMER_GIVEUP, FARMER_GRAB, FARMER_STUMBLE, MODE_SEARCH } from './farmer-ai.js';
import { enterHide, hideSpotInReach, isOnSpot, leaveHide } from './hiding.js';
import { applyPickup, PICKUPS } from './powerups.js';
import { createHound, stepHound, HOUND_DECOY, HOUND_SNIFF } from './hound.js';
import { addPoints, breakCombo, bumpCombo, stepCombo } from './scoring.js';

export const EVENT_JUMP = 1;
export const EVENT_FLAP = 2;
export const EVENT_CORN = 4;
export const EVENT_HIT = 8;
export const EVENT_NEAR = 16;
export const EVENT_CAUGHT = 32;
export const EVENT_ESCAPED = 64;
export const EVENT_HIDE = 128;
export const EVENT_SPOTTED = 256;
export const EVENT_GIVEUP = 512;
export const EVENT_STAGE = 1024;
export const EVENT_POWER = 2048;
export const EVENT_CORNER = 4096;
export const EVENT_STUMBLE = 8192;
export const EVENT_SNIFF = 16384;
export const EVENT_DECOY = 32768;

export const OUTCOME_CAUGHT = 'caught';
export const OUTCOME_ESCAPED = 'escaped';

export function createWorld(random) {
  const particles = createParticles(random);
  const spawner = createSpawner(random);
  const state = { particles: particles.list };

  function reset() {
    Object.assign(state, {
      time: 0,
      speed: STAGES[0].startSpeed,
      runSpeed: STAGES[0].startSpeed,
      scroll: 0,
      metres: 0,
      score: 0,
      combo: 1,
      comboTimer: 0,
      bestCombo: 1,
      corn: 0,
      nearMisses: 0,
      hides: 0,
      sneaky: 0,
      powerups: 0,
      lives: TURKEY.lives,
      stage: 0,
      banner: { stage: 0, time: 0 },
      outcome: null,
      outcomeTime: 0,
      shake: 0,
      flash: 0,
      hazards: [],
      farmer: createFarmer(),
      hound: createHound(),
      decoys: 0,
      turkey: { y: STAGE.ground, vy: 0, onGround: true, ducking: false, height: TURKEY.height, flapsLeft: 1, invulnerable: 0, runPhase: 0, squash: 0, hidden: false, hideSpot: null, turbo: 0 },
    });
    particles.clear();
    spawner.reset();
  }

  /** Pop-up text would clutter an ending card. */
  function clearPopups() {
    for (let i = particles.list.length - 1; i >= 0; i -= 1) if (particles.list[i].kind === 'text') particles.list.splice(i, 1);
  }

  /** A tail feather lost, to a hazard or to the farmer's grab. */
  function loseFeather(text) {
    const t = state.turkey;
    state.lives -= 1;
    breakCombo(state);
    t.invulnerable = TURKEY.invulnerable;
    state.shake = 0.45;
    state.flash = 0.25;
    particles.feathers(TURKEY.x + TURKEY.width / 2, t.y - t.height / 2, 22);
    particles.popup(TURKEY.x + 10, t.y - t.height - 20, text, '#ff5a4e');
    if (state.lives <= 0) {
      state.outcome = OUTCOME_CAUGHT;
      clearPopups();
      state.farmer.gap = 0.6;
      state.farmer.mode = 'chase';
      return EVENT_HIT | EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }

  const HURT_TEXT = { oven: 'TOO HOT!', pot: 'SCALDED!', pumpkin: 'BONK!', knife: 'OUCH!', cleaver: 'YIKES!' };

  function hurt(hazard) {
    state.farmer.gap = Math.max(1.2, state.farmer.gap - FARMER.hitGain);
    return loseFeather(HURT_TEXT[hazard.kind] ?? 'OUCH!');
  }

  function tryHide(controls) {
    let spot = null;
    if (controls.hide) spot = hideSpotInReach(state);
    if (!spot && controls.click) {
      const near = hideSpotInReach(state);
      if (near && isOnSpot(near, controls.click)) spot = near;
    }
    if (!spot) return 0;
    enterHide(state, spot);
    startSearch(state.farmer);
    particles.straw(TURKEY.x + TURKEY.width / 2, STAGE.ground - 40, spot.kind === 'cupboard' ? '#c99a62' : '#e8c060');
    particles.popup(TURKEY.x - 10, STAGE.ground - 190, 'HIDDEN!', '#9fe8ff');
    spawner.delay(1.2);
    return EVENT_HIDE;
  }

  function burstOut() {
    leaveHide(state);
    const t = state.turkey;
    t.vy = -TURKEY.jumpSpeed * 0.8;
    t.onGround = false;
    particles.straw(TURKEY.x + TURKEY.width / 2, STAGE.ground - 40, '#e8c060');
    const spotted = endSearch(state.farmer);
    state.speed = Math.max(state.speed, 120);
    return spotted ? EVENT_SPOTTED : 0;
  }

  function stepHidden(dt, controls) {
    let events = 0;
    const f = state.farmer;
    // Thrown things thunk into the hiding place instead of Tom.
    const spot = state.turkey.hideSpot;
    for (let i = state.hazards.length - 1; i >= 0; i -= 1) {
      const h = state.hazards[i];
      if (h.vx === 0) continue;
      h.x += h.vx * dt;
      if (h.x < spot.x + spot.w * 0.6 && h.x + h.w > spot.x) {
        state.hazards.splice(i, 1);
        particles.straw(spot.x + spot.w * 0.7, h.y + h.h / 2, '#e8c060');
        particles.popup(spot.x + spot.w * 0.4, h.y - 30, 'THUNK!', '#fff3c4');
      }
    }
    const he = stepHound(state, dt, controls.decoy === true);
    if (he & HOUND_SNIFF) events |= EVENT_SNIFF;
    if (he & HOUND_DECOY) {
      state.decoys += 1;
      particles.cobs(spot.x - 10, STAGE.ground - 70, state.hound.decoyX + 40);
      particles.popup(state.hound.x - 60, STAGE.ground - 170, 'CORN?!', '#ffd35c');
      events |= EVENT_DECOY;
    }
    const fe = stepFarmer(f, dt, { attract: false, safe: true, shouts: [], random });
    if (fe & FARMER_FOUND) {
      leaveHide(state);
      state.speed = 140;
      state.shake = 0.3;
      particles.straw(TURKEY.x + TURKEY.width / 2, STAGE.ground - 40, '#e8c060');
      events |= EVENT_SPOTTED | EVENT_CORNER;
    } else if (fe & FARMER_GIVEUP) {
      state.sneaky += 1;
      bumpCombo(state);
      const got = addPoints(state, HIDE.sneakyScore);
      particles.popup(TURKEY.x - 10, STAGE.ground - 200, `SNEAKY! +${got}`, '#9fe8ff');
      events |= EVENT_GIVEUP;
    } else if (controls.jump || controls.hide) {
      events |= burstOut();
      if (events & EVENT_SPOTTED) events |= EVENT_CORNER;
      else events |= EVENT_JUMP;
    }
    if (f.mode !== MODE_SEARCH && state.turkey.hidden) {
      // The search is over and he has wandered off: out Tom pops, the coast is clear.
      if (f.timer > 0.9) {
        burstOut();
        particles.popup(TURKEY.x - 10, STAGE.ground - 200, 'COAST IS CLEAR!', '#9fe8a8');
        events |= EVENT_JUMP;
      }
    }
    particles.step(dt, 0);
    return events;
  }

  /**
   * Advance one fixed step. `controls` is { jump, jumpHeld, duck, hide, decoy, click } for this step.
   * In attract mode (the title screen) Tom just runs and nothing spawns.
   */
  function step(dt, controls, attract = false) {
    let events = 0;
    const t = state.turkey;
    const f = state.farmer;
    state.time += dt;
    state.shake = Math.max(0, state.shake - dt);
    state.flash = Math.max(0, state.flash - dt);
    state.banner.time += dt;

    if (state.outcome) {
      state.outcomeTime += dt;
      particles.step(dt, 0);
      return 0;
    }
    if (t.hidden) return stepHidden(dt, controls);
    if (!attract) {
      events |= tryHide(controls);
      if (t.hidden) return events;
    }

    // Stage and speed.
    const stage = STAGES[state.stage];
    const progress = Math.min(1, (state.metres - stage.from) / stageLength(state.stage, GOAL_METRES));
    const top = stage.startSpeed + (stage.topSpeed - stage.startSpeed) * progress;
    state.runSpeed = Math.min(top, Math.max(state.runSpeed, stage.startSpeed) + RUN.acceleration * dt * (attract ? 0 : 1));
    const target = state.runSpeed * (t.turbo > 0 ? POWERUP.turboSpeed : 1);
    state.speed = state.speed < target ? Math.min(target, state.speed + RUN.restart * dt) : target;
    const moved = state.speed * dt;
    state.scroll += moved;
    if (!attract) {
      state.metres += moved / PX_PER_METRE;
      addPoints(state, (moved / PX_PER_METRE) * SCORE.perMetre);
      const index = stageIndexAt(state.metres);
      if (index !== state.stage) {
        state.stage = index;
        state.banner = { stage: index, time: 0 };
        events |= EVENT_STAGE;
      }
    }
    stepCombo(state, dt);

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
    t.runPhase += dt * Math.max(state.speed, 160) / 38;
    t.invulnerable = Math.max(0, t.invulnerable - dt);
    t.turbo = Math.max(0, t.turbo - dt);
    if (t.turbo > 0) particles.flame(TURKEY.x, t.y - t.height / 2);
    if (t.onGround && Math.floor(t.runPhase) % 3 === 0 && random.chance(0.35)) particles.dust(TURKEY.x + 20, STAGE.ground, 1, state.speed);

    // The farmer, and Biscuit at his heels.
    stepHound(state, dt, false, attract);
    const fe = stepFarmer(f, dt, { attract, safe: t.invulnerable > 0 || t.turbo > 0, shouts: stage.shouts, random });
    if (fe & FARMER_CORNER) events |= EVENT_CORNER;
    if (fe & FARMER_STUMBLE) {
      particles.dust(Math.max(40, f.x), STAGE.ground, 12, 0);
      particles.popup(Math.max(60, f.x) - 20, STAGE.ground - 230, 'HE TRIPPED!', '#ffe27a');
      events |= EVENT_STUMBLE;
    }
    if (fe & FARMER_GRAB) {
      events |= loseFeather('GRABBED!');
      if (state.outcome) return events;
    }

    // Hazards, pickups and hiding places.
    if (!attract) {
      for (const made of spawner.step(dt, stage, progress, state.metres, state.speed)) state.hazards.push(made);
    }
    const body = turkeyBox(t, TURKEY.x, TURKEY.width);
    for (let i = state.hazards.length - 1; i >= 0; i -= 1) {
      const h = state.hazards[i];
      h.x += (h.vx - state.speed) * dt;
      if (h.spin !== undefined) h.spin += dt * (h.kind === 'cleaver' ? 14 : 7);
      if (h.x + h.w < -160 || h.x > STAGE.width + 600 || h.taken) {
        state.hazards.splice(i, 1);
        continue;
      }
      if (h.hide) continue;
      if ((h.kind === 'oven' || h.kind === 'pot') && random.chance(0.12)) particles.steam(h.x + h.w / 2, h.y);
      const box = hazardBox(h);
      if (PICKUPS.has(h.kind)) {
        if (overlaps(body, box)) {
          h.taken = true;
          const pop = applyPickup(state, h);
          particles.sparkle(h.x + h.w / 2, h.y + h.h / 2);
          particles.popup(h.x - 20, h.y - 10, pop.text, pop.colour);
          events |= h.kind === 'corn' ? EVENT_CORN : EVENT_POWER;
        }
        continue;
      }
      if (!h.passed && overlaps(body, box)) {
        if (t.turbo > 0) {
          h.passed = true;
          h.smashed = true;
          h.vx = 900;
          state.shake = 0.15;
          particles.popup(h.x, h.y - 20, 'BONK!', '#ff9a4a');
          continue;
        }
        if (t.invulnerable === 0) {
          h.passed = true;
          events |= hurt(h);
          if (state.outcome) return events;
          continue;
        }
      }
      if (!h.passed && h.x + h.w < body.x) {
        h.passed = true;
        if (gapBetween(body, box) < 26 && t.invulnerable === 0) {
          state.nearMisses += 1;
          bumpCombo(state);
          addPoints(state, SCORE.nearMiss);
          particles.popup(TURKEY.x - 20, t.y - t.height - 30, `CLOSE CALL! x${state.combo}`, '#7ee0ff');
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
      particles.confetti(140);
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
