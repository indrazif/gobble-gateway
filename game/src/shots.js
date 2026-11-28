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
  // Tom clears a thrown carving knife; the hot oven is next, the farmer right behind.
  s.hazards.push(
    { kind: 'knife', x: 352, y: G - 72, w: HAZARD.knife.width, h: HAZARD.knife.height, vx: -HAZARD.knife.speed, high: false, passed: false },
    { kind: 'oven', x: 640, y: G - HAZARD.oven.height, w: HAZARD.oven.width, h: HAZARD.oven.height, vx: 0, passed: false },
  );
  const t = s.turkey;
  t.onGround = false;
  t.y = G - 175;
  t.vy = -240;
  // The farmer's stride follows Tom's run phase: 1.9 puts his legs at full stretch, mid-sprint.
  t.runPhase = 1.9;
  const f = s.farmer;
  f.mode = MODE_CORNER;
  f.timer = 1.4;
  f.gap = 3;
  f.x = 190;
  f.alert = 1.1;
  f.alertText = 'SPOTTED!';
  // No speech bubble here: SPOTTED! says it, and the bubble sat on top of his alarm mark.
  f.speech = '';
  f.speechTime = 0;
  f.phase = 0.9;
  s.speed = Math.max(s.speed, 660);
  s.hound.x = -400;
  for (let i = 0; i < 6; i += 1) s.particles.push({ kind: 'feather', x: 330 + i * 18, y: G - 250 + (i % 3) * 30, vx: 0, vy: 0, life: 2, age: 0.5, spin: 0, angle: i * 0.9, size: 12 + (i % 3) * 3, colour: ['#8a4b22', '#e8a33d', '#c0662b'][i % 3] });
  // Dust kicked up behind his boots, so he reads as running, not standing.
  for (let i = 0; i < 7; i += 1) s.particles.push({ kind: 'dust', x: 120 + i * 11, y: G - 6 - (i % 3) * 7, vx: 0, vy: 0, life: 1, age: 0.35, size: 9 + (i % 3) * 4 });
  s.camZoom = 0.18;
  s.camFocus = 430;
  return { screen: SCREEN_PLAY, best: 0 };
}

function hide(world) {
  const s = world.state;
  runUntil(world, () => ({ hide: false }), (st) => st.metres >= 452 && st.turkey.onGround && !st.outcome);
  clearAhead(s);
  s.banner.time = 9;
  const spot = { kind: 'hay', x: 380, y: G - HAZARD.hay.height, w: HAZARD.hay.width, h: HAZARD.hay.height, vx: 0, hide: true, used: false };
  // A second hiding place ahead (a barrel) instead of a hazard, so the frame reads "hide".
  s.hazards.push(spot, { kind: 'barrel', x: 1020, y: G - HAZARD.barrel.height, w: HAZARD.barrel.width, h: HAZARD.barrel.height, vx: 0, hide: true, used: false });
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
  f.x = 730;
  f.facing = -1;
  f.timer = Math.max(f.timer, 3.2);
  f.beamX = TURKEY.x + TURKEY.width / 2;
  f.beamOn = true;
  f.suspicion = 0.74;
  f.alert = 0;
  const hound = s.hound;
  hound.x = TURKEY.x + TURKEY.width / 2 - NOSE_REACH - 10;
  hound.onScent = true;
  hound.callout = 0;
  s.farmer.speech = 'Sniff him out, Biscuit!';
  s.farmer.speechTime = 2;
  // Frame the three of them: a push-in centred between Biscuit and the farmer (shots only).
  s.camZoom = 0.26;
  s.camFocus = 575;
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
