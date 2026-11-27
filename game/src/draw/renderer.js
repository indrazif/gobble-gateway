// Draws one frame: fits the 1280x720 stage into the window (letterboxed, sharp on high-DPI
// screens), then paints scenery back to front, the hazards, the farmer, Tom, the effects, the
// HUD and whichever card the current screen needs.

import { FARMER, GOAL_METRES, STAGE, TURKEY } from '../config.js';
import { OUTCOME_CAUGHT, OUTCOME_ESCAPED } from '../world.js';
import { drawCorn, drawFarmer, drawKnife, drawOven, drawTurkey } from './actors.js';
import { drawParticles } from './effects.js';
import { drawHud } from './hud.js';
import { drawClouds, drawFarm, drawFence, drawForest, drawGround, drawSky } from './scenery.js';
import { drawCaught, drawEscaped, drawPaused, drawTitle } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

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
    drawSky(ctx, Math.min(1, state.metres / GOAL_METRES), time);
    drawClouds(ctx, state.scroll);
    drawFarm(ctx, state.scroll, time);
    drawFence(ctx, state.scroll);
    drawForest(ctx, state.metres);
    drawGround(ctx, state.scroll);

    // Shadows.
    ctx.fillStyle = 'rgba(30, 14, 6, 0.35)';
    const lift = Math.min(1, (STAGE.ground - t.y) / 260);
    ctx.beginPath();
    ctx.ellipse(TURKEY.x + 34, STAGE.ground + 6, 40 * (1 - lift * 0.5), 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const ending = screen === SCREEN_OVER;
    for (const h of state.hazards) {
      if (ending && h.x < TURKEY.x + 200) continue;
      if (h.kind === 'oven') drawOven(ctx, h, time);
      else if (h.kind === 'knife') drawKnife(ctx, h, time);
      else drawCorn(ctx, h, time);
    }

    const caught = state.outcome === OUTCOME_CAUGHT;
    const escaped = state.outcome === OUTCOME_ESCAPED;
    if (!escaped) {
      const fx = caught ? (ending ? 150 : TURKEY.x - 46) : TURKEY.x - state.gap * FARMER.drawScale - 30;
      ctx.fillStyle = 'rgba(30, 14, 6, 0.35)';
      ctx.beginPath();
      ctx.ellipse(fx + 6, STAGE.ground + 6, 50, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      drawFarmer(ctx, fx, STAGE.ground, caught ? 0.4 : t.runPhase * 0.82, caught ? 1 : Math.max(0, 1 - state.gap / 8));
    }
    const flicker = t.invulnerable > 0 && Math.floor(time * 20) % 2 === 0;
    if (!flicker && !ending) {
      drawTurkey(ctx, TURKEY.x, t.y, { runPhase: t.runPhase, ducking: t.ducking, airborne: !t.onGround, panic: state.gap < 7, squash: t.squash }, time);
    }
    drawParticles(ctx, state.particles);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 80, 60, ${state.flash * 1.2})`;
      ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    }
    ctx.restore();

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state, info.muted);
    if (screen === SCREEN_TITLE) drawTitle(ctx, info.clock, info.best);
    else if (screen === SCREEN_PAUSED) drawPaused(ctx);
    else if (screen === SCREEN_OVER) {
      if (escaped) drawEscaped(ctx, state, info.best, info.clock);
      else drawCaught(ctx, state, info.best, info.clock);
    }
  }

  return { draw, toStage };
}
