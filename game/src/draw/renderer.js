// Draws one frame: fits the 1280x720 stage into the window (letterboxed, sharp on high-DPI
// screens), then paints the stage's scenery, hiding places, hazards and pickups, the farmer
// (with his lantern when searching), Tom, the effects, the HUD, the call-outs and whichever
// card the current screen needs.

import { STAGE, TURKEY } from '../config.js';
import { MODE_CORNER, MODE_SEARCH } from '../farmer-ai.js';
import { hideSpotInReach } from '../hiding.js';
import { OUTCOME_CAUGHT, OUTCOME_ESCAPED } from '../world.js';
import { drawCorn, drawFarmer, drawKnife, drawOven, drawTurkey } from './actors.js';
import { drawBackdrop } from './backdrop.js';
import { drawAlertCallout, drawStageBanner } from './banners.js';
import { drawParticles } from './effects.js';
import { drawAlertMark, drawBeam, drawLantern, drawSpeech } from './farmer-fx.js';
import { drawHud } from './hud.js';
import { drawCleaver, drawFeatherPickup, drawHideSpot, drawPepperPickup, drawPot, drawPumpkin } from './props.js';
import { drawCaught, drawEscaped, drawPaused, drawTitle } from './screens.js';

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

function drawFarmerFigure(ctx, state, ending, time) {
  const f = state.farmer;
  const caught = state.outcome === OUTCOME_CAUGHT;
  const x = caught ? (ending ? 150 : TURKEY.x - 46) : f.x;
  const searching = f.mode === MODE_SEARCH;
  if (searching) drawBeam(ctx, f);
  shadow(ctx, x + 6, 50);
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(searching ? f.facing : 1, 1);
  const phase = caught ? 0.4 : searching ? f.phase : state.turkey.runPhase * 0.82;
  const reach = caught ? 1 : f.mode === MODE_CORNER ? 1 : Math.max(0, 1 - f.gap / 8);
  drawFarmer(ctx, 0, G, phase, reach);
  ctx.restore();
  if (searching) drawLantern(ctx, f, time);
  if (ending) return;
  if (f.mode === MODE_CORNER || f.alert > 0) drawAlertMark(ctx, x + 6, time, f.alert > 0);
  if (f.speechTime > 0 && f.speech) drawSpeech(ctx, Math.max(60, x), f.speech);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, ox: 0, oy: 0 };

  function fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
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

    const time = state.time;
    const t = state.turkey;
    const ending = screen === SCREEN_OVER;
    const playing = screen === SCREEN_PLAY;
    drawBackdrop(ctx, state);
    if (state.farmer.mode === MODE_SEARCH && !ending) {
      ctx.fillStyle = 'rgba(8, 6, 24, 0.42)';
      ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    }

    const reach = playing ? hideSpotInReach(state) : null;
    for (const h of state.hazards) {
      if (!h.hide || h === t.hideSpot) continue;
      if (ending && h.x < TURKEY.x + 200) continue;
      drawHideSpot(ctx, h, time, false, h === reach, false);
    }
    if (!t.hidden) shadow(ctx, TURKEY.x + 34, 40 * (1 - Math.min(1, (G - t.y) / 260) * 0.5));
    for (const h of state.hazards) {
      if (h.hide) continue;
      if (ending && h.x < TURKEY.x + 200) continue;
      drawThing(ctx, h, time);
    }

    if (state.outcome !== OUTCOME_ESCAPED) drawFarmerFigure(ctx, state, ending, time);
    const flicker = t.invulnerable > 0 && Math.floor(time * 20) % 2 === 0;
    if (t.hidden && t.hideSpot) {
      drawHideSpot(ctx, t.hideSpot, time, true, false, state.farmer.beamOn);
    } else if (!flicker && !ending) {
      if (t.turbo > 0) {
        ctx.fillStyle = 'rgba(255, 120, 40, 0.25)';
        ctx.beginPath();
        ctx.arc(TURKEY.x + 37, t.y - 45, 70, 0, Math.PI * 2);
        ctx.fill();
      }
      drawTurkey(ctx, TURKEY.x, t.y, { runPhase: t.runPhase, ducking: t.ducking, airborne: !t.onGround, panic: state.farmer.gap < 7, squash: t.squash }, time);
    }
    drawParticles(ctx, state.particles);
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
