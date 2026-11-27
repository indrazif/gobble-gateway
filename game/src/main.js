// Boot and the game loop for Gobble Getaway. Input is read every frame, the world advances in
// fixed 1/60 s steps, sounds follow the world's events, and the renderer paints the current
// screen: title, play, paused or the ending (caught or escaped).
//
// ?seed=N fixes the hazard pattern. ?shot=title|play|caught|escaped stages that scene for a
// screenshot instead of running the loop, paints it and sets window.__shotReady.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createInput, ACTION_CONFIRM, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE } from './input.js';
import { sound } from './audio.js';
import { readBest, saveBest } from './storage.js';
import { createWorld, EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_FLAP, EVENT_HIT, EVENT_JUMP, EVENT_NEAR } from './world.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './draw/renderer.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
/** Seconds an ending shows before a press restarts, so a held jump does not skip it. */
const ENDING_LOCK = 0.6;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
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
    renderer.draw(world.state, scene.screen, { best: scene.best, muted: false, clock: world.state.time });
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
    sound.start();
    announce('Run! The farmer is right behind you. 3 feathers left.');
  }

  function endRun() {
    screen = SCREEN_OVER;
    endedAt = clock;
    const score = Math.floor(world.state.score);
    if (score > best) {
      best = score;
      saveBest(best);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    input.takeClick();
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
    } else return actions & ACTION_JUMP;
    return 0;
  }

  function step(jumpPressed) {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, { jump: false, jumpHeld: false, duck: false }, true);
      return;
    }
    const controls = { jump: jumpPressed, jumpHeld: input.isJumpHeld(), duck: input.isDucking() };
    const events = world.step(STEP, controls, false);
    if (screen !== SCREEN_PLAY) return;
    if (events & EVENT_JUMP) sound.jump();
    if (events & EVENT_FLAP) sound.flap();
    if (events & EVENT_CORN) sound.corn();
    if (events & EVENT_NEAR) sound.nearMiss();
    if (events & EVENT_HIT) {
      sound.hit();
      if (!(events & EVENT_CAUGHT)) announce(`Hit! ${world.state.lives} feather${world.state.lives === 1 ? '' : 's'} left.`);
    }
    if (events & EVENT_CAUGHT) {
      sound.caught();
      announce(`Caught by Farmer Bramble at ${Math.floor(world.state.metres)} metres. Press Space to run again.`);
      endRun();
    }
    if (events & EVENT_ESCAPED) {
      sound.escaped();
      announce('Escaped to Whisperwood Forest! Press Space to run again.');
      endRun();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    clock += dt;
    let jumpPressed = handleActions() !== 0;
    if (screen !== SCREEN_PAUSED) {
      accumulator += dt;
      while (accumulator >= STEP) {
        step(jumpPressed);
        jumpPressed = false;
        accumulator -= STEP;
      }
    } else accumulator = 0;
    sound.music(dt, screen === SCREEN_PLAY);
    renderer.draw(world.state, screen, { best, muted: sound.isMuted(), clock });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Gobble Getaway. Press Space or click to run.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
