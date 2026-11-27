// The screenshot scenes behind ?shot=cover|title|hide|caught|escaped (&seed=N). Each plays the
// real rules forward with the autopilot to the scene's stage, then lines up the moment (the
// cover's kitchen chase, the barn hide with Biscuit's nose on the hay). Same seed, same frame.

import { HAZARD, STAGE, STEP, TURKEY } from './config.js';
import { NOSE_REACH } from './hound.js';
import { autopilot } from './autopilot.js';
import { MODE_CORNER, MODE_SEARCH, startSearch } from './farmer-ai.js';
import { enterHide } from './hiding.js';
import { OUTCOME_CAUGHT, OUTCOME_ESCAPED } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './draw/renderer.js';

const LIMIT_STEPS = 60 * 400;
const G = STAGE.ground;
const IDLE = { jump: false, jumpHeld: false, duck: false, hide: false, click: null };

function runUntil(world, options, stopWhen) {
  for (let i = 0; i < LIMIT_STEPS; i += 1) {
    const s = world.state;
    world.step(STEP, { click: null, ...autopilot(s, options(s)) }, false);
    if (stopWhen(s)) return true;
  }
  return false;
}

function clearAhead(state) {
  state.hazards.length = 0;
  for (let i = state.particles.length - 1; i >= 0; i -= 1) if (state.particles[i].kind === 'text') state.particles.splice(i, 1);
}

function cover(world) {
  const s = world.state;
  runUntil(world, () => ({ hide: false }), (st) => st.metres >= 742 && st.turkey.onGround && !st.outcome);
  clearAhead(s);
  s.lives = Math.min(s.lives, 2);
  s.combo = 3;
  s.banner.time = 9;
  s.hazards.push(
    { kind: 'oven', x: 372, y: G - HAZARD.oven.height, w: HAZARD.oven.width, h: HAZARD.oven.height, vx: 0, passed: true },
    { kind: 'corn', x: 640, y: G - 250, w: HAZARD.corn.width, h: HAZARD.corn.height, vx: 0, bob: 1 },
    { kind: 'knife', x: 790, y: G - 85, w: HAZARD.knife.width, h: HAZARD.knife.height, vx: -HAZARD.knife.speed, high: true, passed: false },
    { kind: 'pot', x: 990, y: G - HAZARD.pot.height, w: HAZARD.pot.width, h: HAZARD.pot.height, vx: 0, passed: false },
  );
  const t = s.turkey;
  t.onGround = false;
  t.y = G - 150;
  t.vy = -260;
  t.runPhase = 3.2;
  const f = s.farmer;
  f.mode = MODE_CORNER;
  f.timer = 1.4;
  f.gap = 3;
  f.x = 150;
  f.alert = 1.1;
  f.alertText = 'SPOTTED!';
  f.speech = 'The oven is HOT, Tom!';
  f.speechTime = 2;
  // Biscuit mid-gallop between the farmer and Tom, feathers flying off Tom's tail.
  const hound = s.hound;
  hound.mode = 'run';
  hound.x = 262;
  hound.phase = 1.4;
  for (let i = 0; i < 7; i += 1) s.particles.push({ kind: 'feather', x: 300 + i * 22, y: G - 230 + (i % 3) * 40, vx: 0, vy: 0, life: 2, age: 0.5, spin: 0, angle: i * 0.9, size: 12 + (i % 3) * 3, colour: ['#8a4b22', '#e8a33d', '#c0662b'][i % 3] });
  for (let i = 0; i < 8; i += 1) s.particles.push({ kind: 'dust', x: 330 + i * 9, y: G - 4 - (i % 3) * 6, vx: 0, vy: 0, life: 1, age: 0.4, size: 8 + (i % 3) * 3 });
  return { screen: SCREEN_PLAY, best: 0 };
}

function hide(world) {
  const s = world.state;
  runUntil(world, () => ({ hide: false }), (st) => st.metres >= 452 && st.turkey.onGround && !st.outcome);
  clearAhead(s);
  s.banner.time = 9;
  const spot = { kind: 'hay', x: 380, y: G - HAZARD.hay.height, w: HAZARD.hay.width, h: HAZARD.hay.height, vx: 0, hide: true, used: false };
  s.hazards.push(spot, { kind: 'oven', x: 980, y: G - HAZARD.oven.height, w: HAZARD.oven.width, h: HAZARD.oven.height, vx: 0, passed: false });
  s.farmer.gap = 9;
  enterHide(s, spot);
  startSearch(s.farmer);
  for (let i = 0; i < 60 * 4; i += 1) {
    world.step(STEP, IDLE, false);
    const f = s.farmer;
    if (f.mode !== MODE_SEARCH) break;
    f.suspicion = Math.min(f.suspicion, 0.58);
    if (f.timer > 3 && f.beamOn && f.facing === -1 && f.x > 600 && f.x < 760) break;
  }
  // The farmer on his way back, lantern right on the hay; Biscuit's nose on it from the other side.
  const f = s.farmer;
  f.x = 720;
  f.facing = -1;
  f.timer = Math.max(f.timer, 3.2);
  f.beamX = TURKEY.x + TURKEY.width / 2;
  f.beamOn = true;
  const hound = s.hound;
  hound.x = TURKEY.x + TURKEY.width / 2 - NOSE_REACH - 10;
  hound.onScent = true;
  hound.callout = 0;
  s.farmer.speech = 'Sniff him out, Biscuit!';
  s.farmer.speechTime = 2;
  return { screen: SCREEN_PLAY, best: 0 };
}

/** Stage `name` on `world`; returns the screen to draw and the best score to show. */
export function stageShot(name, world) {
  world.reset();
  if (name === 'cover' || name === 'play') return cover(world);
  if (name === 'hide') return hide(world);
  if (name === 'caught') {
    runUntil(world, (st) => ({ hideAlways: st.metres < 780, careless: st.metres > 790 }), (st) => st.outcome === OUTCOME_CAUGHT && st.outcomeTime > 0.5);
    return { screen: SCREEN_OVER, best: 24310, newBest: true };
  }
  if (name === 'escaped') {
    runUntil(world, (st) => ({ hideAlways: st.metres < 600 }), (st) => st.outcome === OUTCOME_ESCAPED && st.outcomeTime > 1.2);
    return { screen: SCREEN_OVER, best: 0, newBest: true };
  }
  for (let i = 0; i < 60 * 3; i += 1) world.step(STEP, { ...IDLE, jump: i === 120, jumpHeld: i < 150 }, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
