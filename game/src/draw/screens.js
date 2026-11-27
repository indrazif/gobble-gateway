// The full-screen cards: the title (logo, controls, start button), the pause card, and the two
// endings, CAUGHT (Farmer Bramble got Tom) and ESCAPED (Tom reached Whisperwood), each with the
// run's stats and a RUN AGAIN button. Button rectangles are exported so clicks can hit them.

import { GOAL_METRES, STAGE } from '../config.js';
import { drawTurkey } from './actors.js';

const W = STAGE.width;
const H = STAGE.height;

export const START_BUTTON = { x: 700, y: 524, w: 460, h: 74 };
export const AGAIN_BUTTON = { x: W / 2 - 200, y: 560, w: 400, h: 70 };

function button(ctx, rect, label, sub, pulse) {
  const grow = 1 + Math.sin(pulse * 5) * 0.025;
  ctx.save();
  ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.scale(grow, grow);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.roundRect(-rect.w / 2 + 4, -rect.h / 2 + 8, rect.w, rect.h, 22);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -rect.h / 2, 0, rect.h / 2);
  g.addColorStop(0, '#ffd35c');
  g.addColorStop(1, '#ff8a2a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-rect.w / 2, -rect.h / 2, rect.w, rect.h, 22);
  ctx.fill();
  ctx.strokeStyle = '#7a2e10';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#4a1a06';
  ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText(label, 0, sub ? 2 : 11);
  if (sub) {
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(sub, 0, 24);
  }
  ctx.restore();
}

function bigText(ctx, text, x, y, size, top, bottom, outline) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size / 7;
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  const g = ctx.createLinearGradient(0, y - size, 0, y);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillText(text, x, y);
}

function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24, 14, 40, 0.8)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, time, best) {
  ctx.fillStyle = 'rgba(20, 8, 30, 0.28)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, 150);
  ctx.rotate(Math.sin(time * 1.6) * 0.015);
  bigText(ctx, 'GOBBLE', 0, 0, 104, '#fff3b0', '#ff9a2a', '#4a1606');
  bigText(ctx, 'GETAWAY!', 0, 100, 104, '#ffd0a0', '#ff4f3a', '#4a1606');
  ctx.restore();
  ctx.fillStyle = '#fff6e0';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Tom the turkey is NOT becoming Thanksgiving dinner.', W / 2, 300);

  card(ctx, 620, 326, 620, 176);
  const rows = [
    ['SPACE · W · ↑ · CLICK', 'jump, again in the air to flap'],
    ['S · ↓ · RIGHT-CLICK', 'duck the high carving knives'],
    ['HOT OVENS', 'leap them · corn outruns the farmer'],
    ['P · M', 'pause · mute'],
  ];
  rows.forEach(([key, what], i) => {
    const y = 366 + i * 36;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd35c';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(key, 850, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2e9ff';
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillText(what, 866, y);
  });
  // Name tags for the two runners in the attract scene.
  ctx.font = '800 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const [label, x, y, colour] of [['TOM', 412, 470, '#ffd35c'], ['FARMER BRAMBLE', 110, 360, '#ff8a7a']]) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(30, 10, 20, 0.85)';
    ctx.strokeText(label, x, y);
    ctx.fillStyle = colour;
    ctx.fillText(label, x, y);
  }
  button(ctx, START_BUTTON, 'RUN, TOM, RUN!', 'press Space or click', time);
  if (best > 0) {
    ctx.fillStyle = '#fff6e0';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Best escape score: ${best}`, 930, 632);
  }
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10, 6, 20, 0.55)';
  ctx.fillRect(0, 0, W, H);
  bigText(ctx, 'PAUSED', W / 2, 330, 90, '#ffffff', '#c9b8ff', '#2a1a4a');
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('P or click to keep running', W / 2, 390);
}

function stats(ctx, state, best, y) {
  card(ctx, W / 2 - 360, y, 720, 104);
  const items = [
    ['DISTANCE', `${Math.floor(state.metres)} / ${GOAL_METRES} m`],
    ['SCORE', String(Math.floor(state.score))],
    ['CORN', String(state.corn)],
    ['BEST', String(Math.max(best, Math.floor(state.score)))],
  ];
  items.forEach(([label, value], i) => {
    const x = W / 2 - 270 + i * 180;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd35c';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(label, x, y + 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText(value, x, y + 78);
  });
}

/** Tom on a serving platter, garnished: the price of getting caught. */
function platter(ctx, x, y, time) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 170, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y - 20, 0, y + 20);
  g.addColorStop(0, '#f4f6fb');
  g.addColorStop(1, '#a7afbf');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, 160, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  drawTurkey(ctx, x - 37, y - 4, { runPhase: 0, ducking: true, airborne: false, panic: true, squash: 0 }, time);
  ctx.fillStyle = '#4f9a3c';
  for (const dx of [-120, -96, 96, 120]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y - 6, 16, 8, dx > 0 ? -0.4 : 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff8a1e';
  for (const dx of [-140, 140]) {
    ctx.beginPath();
    ctx.arc(x + dx, y - 6, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawCaught(ctx, state, best, time) {
  const v = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 760);
  v.addColorStop(0, 'rgba(80, 10, 10, 0.45)');
  v.addColorStop(1, 'rgba(30, 0, 0, 0.85)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, 140);
  ctx.rotate(-0.03);
  bigText(ctx, 'CAUGHT!', 0, 0, 120, '#ffd0c0', '#ff3a2a', '#3a0606');
  ctx.restore();
  ctx.fillStyle = '#ffe6dc';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Farmer Bramble grabbed Tom. Dinner is served at six...', W / 2, 192);
  platter(ctx, W / 2, 330, time);
  stats(ctx, state, best, 410);
  button(ctx, AGAIN_BUTTON, 'RUN AGAIN', 'Space or click — Tom deserves another chance', time);
}

export function drawEscaped(ctx, state, best, time) {
  const v = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 760);
  v.addColorStop(0, 'rgba(20, 60, 30, 0.25)');
  v.addColorStop(1, 'rgba(6, 26, 14, 0.82)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, 140);
  ctx.rotate(Math.sin(time * 3) * 0.03);
  bigText(ctx, 'ESCAPED!', 0, 0, 120, '#f6ffb0', '#5fd36a', '#0e3018');
  ctx.restore();
  ctx.fillStyle = '#eaffea';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Tom reached Whisperwood with ${state.lives} feather${state.lives === 1 ? '' : 's'} to spare. Tofu for dinner!`, W / 2, 192);
  const hop = Math.abs(Math.sin(time * 6)) * 26;
  drawTurkey(ctx, W / 2 - 37, 360 - hop, { runPhase: time * 8, ducking: false, airborne: hop > 4, panic: false, squash: 0 }, time);
  ctx.fillStyle = '#ffd35c';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(`+${state.lives * 500} feather bonus`, W / 2, 392);
  stats(ctx, state, best, 410);
  button(ctx, AGAIN_BUTTON, 'RUN AGAIN', 'Space or click — beat your best', time);
}
