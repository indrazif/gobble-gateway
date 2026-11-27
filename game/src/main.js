// Boot and the game loop: input every frame, the world in fixed 1/60 s steps, sounds and
// screen-reader messages from the world's events, then the renderer.
// ?seed=N fixes the hazards; ?shot=... stages a screenshot scene and sets window.__shotReady;
// ?demo lets the autopilot play.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createInput, ACTION_CONFIRM, ACTION_DECOY, ACTION_HIDE, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE } from './input.js';
import { sound } from './audio.js';
import { readBest, saveBest } from './storage.js';
import { STAGES } from './stages.js';
import {
  createWorld, EVENT_CAUGHT, EVENT_CORN, EVENT_CORNER, EVENT_ESCAPED, EVENT_FLAP, EVENT_GIVEUP, EVENT_HIDE, EVENT_HIT,
  EVENT_DECOY, EVENT_JUMP, EVENT_NEAR, EVENT_POWER, EVENT_SNIFF, EVENT_SPOTTED, EVENT_STAGE, EVENT_STUMBLE,
} from './world.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './draw/renderer.js';
import { stageShot } from './shots.js';
import { autopilot } from './autopilot.js';

const MAX_FRAME = 0.25;
/** Seconds an ending shows before a press restarts, so a held jump does not skip it. */
const ENDING_LOCK = 0.6;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const demo = params.has('demo');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, { best: scene.best, muted: false, clock: scene.clock ?? world.state.time, newBest: scene.newBest, cover: scene.cover, still: true });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toStage);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let newBest = false;
  let accumulator = 0;
  let last = performance.now();
  let clock = 0;
  let endedAt = 0;

  const announce = (message) => {
    status.textContent = message;
  };

  function startRun() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    newBest = false;
    sound.start();
    announce('Stage 1, the farmyard. Run! The farmer is right behind you. 3 feathers left.');
  }

  function endRun() {
    screen = SCREEN_OVER;
    endedAt = clock;
    const score = Math.floor(world.state.score);
    if (score > best) {
      best = score;
      newBest = true;
      saveBest(best);
    }
  }

  /** One-shot presses for this frame: screen changes here, and the run's presses returned. */
  function handleActions() {
    const actions = input.takeActions();
    const click = input.takeClick();
    if (actions) sound.unlock();
    if (actions & ACTION_MUTE) sound.toggleMute();
    if (screen === SCREEN_TITLE && actions & ACTION_CONFIRM) startRun();
    else if (screen === SCREEN_OVER && actions & ACTION_CONFIRM && clock - endedAt > ENDING_LOCK) startRun();
    else if (screen === SCREEN_PLAY && actions & ACTION_PAUSE) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (screen === SCREEN_PAUSED && actions & (ACTION_PAUSE | ACTION_CONFIRM)) {
      screen = SCREEN_PLAY;
      announce('Running.');
    } else return { jump: (actions & ACTION_JUMP) !== 0, hide: (actions & ACTION_HIDE) !== 0, decoy: (actions & ACTION_DECOY) !== 0, click };
    return { jump: false, hide: false, decoy: false, click: null };
  }

  function step(presses) {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, { jump: false, jumpHeld: false, duck: false, hide: false, decoy: false, click: null }, true);
      return;
    }
    let controls = { jump: presses.jump, jumpHeld: input.isJumpHeld(), duck: input.isDucking(), hide: presses.hide, decoy: presses.decoy, click: presses.click };
    if (demo && screen === SCREEN_PLAY) controls = { click: null, ...autopilot(world.state, {}) };
    const events = world.step(STEP, controls, false);
    if (screen !== SCREEN_PLAY) return;
    const s = world.state;
    if (events & EVENT_JUMP) sound.jump();
    if (events & EVENT_FLAP) sound.flap();
    if (events & EVENT_CORN) sound.corn();
    if (events & EVENT_NEAR) sound.nearMiss();
    if (events & EVENT_POWER) sound.power();
    if (events & EVENT_STUMBLE) sound.stumble();
    if (events & EVENT_HIDE) {
      sound.hide();
      announce('Hidden! The farmer is searching. Jump to burst out, or wait for him to give up.');
    }
    if (events & EVENT_SPOTTED) {
      sound.spotted();
      announce('Spotted! The farmer is cornering you. Run!');
    } else if (events & EVENT_CORNER) {
      sound.corner();
      announce('Cornered! Survive his lunge.');
    }
    if (events & EVENT_SNIFF) {
      sound.sniff();
      announce('Biscuit the hound has your scent! Press C to toss him corn.');
    }
    if (events & EVENT_DECOY) {
      sound.decoy();
      announce('Corn decoy! Biscuit runs off to eat it.');
    }
    if (events & EVENT_GIVEUP) {
      sound.sneaky();
      announce('Sneaky! The farmer gave up the search.');
    }
    if (events & EVENT_STAGE) {
      sound.stage();
      announce(`Stage ${s.stage + 1}: ${STAGES[s.stage].name.toLowerCase()}.`);
    }
    if (events & EVENT_HIT) {
      sound.hit();
      if (!(events & EVENT_CAUGHT)) announce(`Hit! ${s.lives} feather${s.lives === 1 ? '' : 's'} left.`);
    }
    if (events & EVENT_CAUGHT) {
      sound.caught();
      announce(`Caught by Farmer Bramble at ${Math.floor(s.metres)} metres. Press Space to run again.`);
      endRun();
    }
    if (events & EVENT_ESCAPED) {
      sound.escaped();
      announce('Escaped through the back door to Whisperwood! Press Space to run again.');
      endRun();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    clock += dt;
    let presses = handleActions();
    if (screen !== SCREEN_PAUSED) {
      accumulator += dt;
      while (accumulator >= STEP) {
        step(presses);
        presses = { jump: false, hide: false, decoy: false, click: null };
        accumulator -= STEP;
      }
    } else accumulator = 0;
    sound.music(dt, screen === SCREEN_PLAY && !world.state.turkey.hidden, 1 + world.state.stage * 0.15);
    renderer.draw(world.state, screen, { best, muted: sound.isMuted(), clock, newBest });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Gobble Getaway. Press Space or click to run.');
  if (demo) startRun();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
