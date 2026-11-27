// Draws one frame, letterboxed to the window: scenery; the cast on its own layer, stamped back
// with a dark ink outline like a cartoon cel; effects, near silhouettes and stage light (with a
// camera punch-in while the farmer corners Tom); then HUD, call-outs and the screen's card. On
// a slow machine the outlines, then the heavy light, switch off.

import { FARMER, STAGE, TURKEY } from '../config.js';
import { MODE_CORNER, MODE_SEARCH } from '../farmer-ai.js';
import { hideSpotInReach } from '../hiding.js';
import { OUTCOME_CAUGHT, OUTCOME_ESCAPED } from '../world.js';
import { drawCorn, drawFarmer, drawKnife, drawOven, drawTurkey } from './actors.js';
import { drawBackdrop } from './backdrop.js';
import { drawAlertCallout, drawStageBanner } from './banners.js';
import { drawParticles, drawSpeedLines } from './effects.js';
import { drawAlertMark, drawBeam, drawLantern, drawSpeech } from './farmer-fx.js';
import { drawHud } from './hud.js';
import { drawCleaver, drawFeatherPickup, drawHideSpot, drawPepperPickup, drawPot, drawPumpkin } from './props.js';
import { drawCaught, drawEscaped, drawPaused, drawTitle } from './screens.js';
import { drawHound, drawHoundCallout } from './hound.js';
import { HOUND_SNIFFING } from '../hound.js';
import { drawLighting } from './lighting.js';
import { drawForeground } from './foreground.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const G = STAGE.ground;

function drawThing(ctx, h, time) {
  if (h.kind === 'oven') drawOven(ctx, h, time);
  else if (h.kind === 'knife') drawKnife(ctx, h, time);
  else if (h.kind === 'corn') drawCorn(ctx, h, time);
  else if (h.kind === 'pot') drawPot(ctx, h, time);
  else if (h.kind === 'pumpkin') drawPumpkin(ctx, h);
  else if (h.kind === 'cleaver') drawCleaver(ctx, h);
  else if (h.kind === 'feather') drawFeatherPickup(ctx, h, time);
  else if (h.kind === 'pepper') drawPepperPickup(ctx, h, time);
}

function shadow(ctx, x, w) {
  ctx.fillStyle = 'rgba(30, 14, 6, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, G + 6, w, 9, 0, 0, Math.PI * 2);
  ctx.fill();
}

function farmerX(state, ending) {
  return state.outcome === OUTCOME_CAUGHT ? (ending ? 150 : TURKEY.x - 46) : state.farmer.x;
}

/** The farmer himself, on the cast layer. */
function drawFarmerFigure(ctx, state, ending) {
  const f = state.farmer;
  const caught = state.outcome === OUTCOME_CAUGHT;
  const x = farmerX(state, ending);
  const searching = f.mode === MODE_SEARCH;
  shadow(ctx, x + 6, 50);
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(searching ? f.facing : 1, 1);
  const phase = caught ? 0.4 : searching ? f.phase : state.turkey.runPhase * 0.82;
  const reach = caught ? 1 : f.mode === MODE_CORNER ? 1 : Math.max(0, 1 - f.gap / 8);
  drawFarmer(ctx, 0, G, phase, reach);
  ctx.restore();
}

/** His lantern, alarm mark and speech bubble: drawn over the outlined cast. */
function drawFarmerOverlay(ctx, state, ending, time) {
  const f = state.farmer;
  const x = farmerX(state, ending);
  if (f.mode === MODE_SEARCH) drawLantern(ctx, f, time);
  if (ending) return;
  if (f.mode === MODE_CORNER || f.alert > 0) drawAlertMark(ctx, x + 6, time, f.alert > 0);
  if (f.speechTime > 0 && f.speech) drawSpeech(ctx, Math.max(60, x), f.speech);
}

const ZOOM = 0.12;

function ease(u) {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
}

/** How far the camera punches in: up to ZOOM while the farmer corners Tom, easing in and out. */
function dangerZoom(state) {
  const f = state.farmer;
  if (f.mode !== MODE_CORNER || state.outcome) return 0;
  return ZOOM * ease((FARMER.cornerTime - f.timer) / 0.35) * ease(f.timer / 0.35);
}

/** A canvas the same size as the screen for the cast, outlined when it is stamped back. */
function createLayer() {
  const canvas = document.createElement('canvas');
  return { canvas, ctx: canvas.getContext('2d') };
}

const INK = '#22100a';

function outlineFilter(px) {
  const d = px.toFixed(1);
  return `drop-shadow(${d}px 0 0 ${INK}) drop-shadow(-${d}px 0 0 ${INK}) drop-shadow(0 ${d}px 0 ${INK}) drop-shadow(0 -${d}px 0 ${INK})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, ox: 0, oy: 0 };
  const layer = createLayer();
  // Quality steps down if this machine cannot keep up: 2 = ink outlines and full light,
  // 1 = full light without the outlines, 0 = a light vignette only. Measured on real frames.
  const quality = { level: 'filter' in ctx ? 2 : 1, last: 0, frames: 0, sum: 0, checked: false };
  const ink = { on: quality.level === 2 };

  function measure(live) {
    const now = performance.now();
    const dt = now - quality.last;
    quality.last = now;
    if (!live || dt > 1500) return;
    quality.frames += 1;
    if (quality.frames <= 5) return;
    quality.sum += dt;
    const span = quality.checked ? 30 : 10;
    if (quality.frames < 5 + span) return;
    const average = quality.sum / span;
    // Far too slow: straight to the lightest look; a little slow: one step down.
    if (average > 60) quality.level = 0;
    else if (average > 26 && quality.level > 0) quality.level -= 1;
    ink.on = quality.level === 2;
    quality.checked = true;
    quality.frames = 0;
    quality.sum = 0;
  }

  function fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    if (layer.canvas.width !== canvas.width || layer.canvas.height !== canvas.height) {
      layer.canvas.width = canvas.width;
      layer.canvas.height = canvas.height;
    }
    view.scale = Math.min(w / STAGE.width, h / STAGE.height) * dpr;
    view.ox = (canvas.width - STAGE.width * view.scale) / 2;
    view.oy = (canvas.height - STAGE.height * view.scale) / 2;
  }

  /** Window coordinates to stage coordinates, for clicks. */
  function toStage(clientX, clientY) {
    const dpr = window.devicePixelRatio || 1;
    return { x: (clientX * dpr - view.ox) / view.scale, y: (clientY * dpr - view.oy) / view.scale };
  }

  function draw(state, screen, info) {
    measure(!info.still);
    fit();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#12091c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, STAGE.width, STAGE.height);
    ctx.clip();
    if (state.shake > 0) ctx.translate((Math.sin(state.time * 90) * 10) * state.shake, (Math.cos(state.time * 70) * 8) * state.shake);
    const zoom = screen === SCREEN_PLAY || screen === SCREEN_PAUSED ? dangerZoom(state) : 0;
    if (zoom > 0) {
      // Punch in on the chase while he corners Tom.
      const fx = (Math.max(0, state.farmer.x) + TURKEY.x + 40) / 2;
      const fy = G - 120;
      ctx.translate(fx, fy);
      ctx.scale(1 + zoom, 1 + zoom);
      ctx.translate(-fx, -fy);
    }

    const time = state.time;
    const t = state.turkey;
    const ending = screen === SCREEN_OVER;
    const playing = screen === SCREEN_PLAY;
    drawBackdrop(ctx, state);
    if (state.farmer.mode === MODE_SEARCH && !ending) {
      ctx.fillStyle = 'rgba(8, 6, 24, 0.42)';
      ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    }

    if (state.farmer.mode === MODE_SEARCH && state.outcome !== OUTCOME_ESCAPED) drawBeam(ctx, state.farmer);

    // The cast, on its own layer with the same transform, then stamped back outlined.
    const L = ink.on ? layer.ctx : ctx;
    if (ink.on) {
      L.setTransform(1, 0, 0, 1, 0, 0);
      L.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      L.setTransform(ctx.getTransform());
    }
    const reach = playing ? hideSpotInReach(state) : null;
    for (const h of state.hazards) {
      if (!h.hide || h === t.hideSpot) continue;
      if (ending && h.x < TURKEY.x + 200) continue;
      drawHideSpot(L, h, time, false, false, false);
    }
    if (!t.hidden) shadow(L, TURKEY.x + 34, 40 * (1 - Math.min(1, (G - t.y) / 260) * 0.5));
    for (const h of state.hazards) {
      if (h.hide) continue;
      if (ending && h.x < TURKEY.x + 200) continue;
      drawThing(L, h, time);
    }
    if (state.outcome !== OUTCOME_ESCAPED) {
      // Biscuit runs behind the hiding places, but sniffs right up against them.
      if (state.hound.mode !== HOUND_SNIFFING && (!ending || state.outcome !== OUTCOME_CAUGHT)) drawHound(L, state.hound, time);
      drawFarmerFigure(L, state, ending);
    }
    const flicker = t.invulnerable > 0 && Math.floor(time * 20) % 2 === 0;
    if (t.hidden && t.hideSpot) {
      drawHideSpot(L, t.hideSpot, time, true, false, state.farmer.beamOn);
    } else if (!flicker && !ending) {
      if (t.turbo > 0) {
        L.fillStyle = 'rgba(255, 120, 40, 0.25)';
        L.beginPath();
        L.arc(TURKEY.x + 37, t.y - 45, 70, 0, Math.PI * 2);
        L.fill();
      }
      drawTurkey(L, TURKEY.x, t.y, { runPhase: t.runPhase, ducking: t.ducking, airborne: !t.onGround, panic: state.farmer.gap < 7, squash: t.squash }, time);
    }
    if (state.hound.mode === HOUND_SNIFFING && !ending) drawHound(L, state.hound, time);
    if (ink.on) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.filter = outlineFilter(2.6 * view.scale);
      ctx.drawImage(layer.canvas, 0, 0);
      ctx.filter = 'none';
      ctx.restore();
    }
    // Prompts and the overlay bits stay crisp, without the ink.
    if (reach) drawHideSpot(ctx, reach, time, false, true, false, true);
    if (state.outcome !== OUTCOME_ESCAPED) drawFarmerOverlay(ctx, state, ending, time);
    if (playing) drawSpeedLines(ctx, state);
    drawParticles(ctx, state.particles);
    drawForeground(ctx, state);
    drawLighting(ctx, state, ending, quality.level > 0);
    if (!ending) drawHoundCallout(ctx, state.hound, time);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 80, 60, ${state.flash * 1.2})`;
      ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    }
    ctx.restore();

    if (playing || screen === SCREEN_PAUSED) {
      drawHud(ctx, state, info.muted);
      if (screen !== SCREEN_PAUSED) drawStageBanner(ctx, state.banner);
      drawAlertCallout(ctx, state.farmer);
    }
    if (screen === SCREEN_TITLE) drawTitle(ctx, info.clock, info.best);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
    else if (ending) {
      if (state.outcome === OUTCOME_ESCAPED) drawEscaped(ctx, state, info.best, info.clock, info.newBest);
      else drawCaught(ctx, state, info.best, info.clock, info.newBest);
    }
  }

  return { draw, toStage };
}
