// The full-screen cards: the title (logo, controls, start button), the pause card, and the two
// endings, CAUGHT (Farmer Bramble got Tom) and ESCAPED (Tom reached Whisperwood), each with the
// run's stats, the medal earned and a RUN AGAIN button. Button rectangles are exported so clicks can hit them.

import { GOAL_METRES, STAGE } from '../config.js';
import { medalFor } from '../scoring.js';
import { STAGES } from '../stages.js';
import { drawTurkey } from './actors.js';

const W = STAGE.width;
const H = STAGE.height;

export const START_BUTTON = { x: 690, y: 560, w: 480, h: 74 };
export const AGAIN_BUTTON = { x: W / 2 - 220, y: 610, w: 440, h: 72 };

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
  ctx.fillStyle = 'rgba(24, 14, 40, 0.97)';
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

  card(ctx, 620, 318, 630, 226);
  const rows = [
    ['SPACE · W · ↑ · CLICK', 'jump, again in the air to flap'],
    ['S · ↓ · RIGHT-CLICK', 'duck knives and cleavers'],
    ['E · H · SHIFT', 'HIDE in hay, barrels, cupboards'],
    ['OVENS · POTS', 'leap them · corn outruns him'],
    ['PEPPER · FEATHER', 'turbo gobble · +1 life'],
    ['P · M', 'pause · mute'],
  ];
  rows.forEach(([key, what], i) => {
    const y = 352 + i * 33;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd35c';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(key, 870, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2e9ff';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(what, 886, y);
  });
  // The route: three stages to the back door.
  const route = ['1 FARMYARD', '2 BARN', '3 KITCHEN', 'FREEDOM!'];
  const colours = ['#7cc85c', '#d9a441', '#e05a3a', '#5fd36a'];
  route.forEach((label, i) => {
    const x = 70 + i * 140;
    ctx.fillStyle = 'rgba(24, 14, 40, 0.82)';
    ctx.beginPath();
    ctx.roundRect(x, 636, 124, 40, 12);
    ctx.fill();
    ctx.strokeStyle = colours[i];
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = colours[i];
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 62, 662);
    if (i < 3) {
      ctx.fillStyle = '#fff6e0';
      ctx.fillText('>', x + 132, 662);
    }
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
    ctx.fillText(`Best escape score: ${best}`, 930, 670);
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

/** One star per medal tier on the medal's face (none for a farmyard flop). */
function medalStars(ctx, tier) {
  ctx.fillStyle = '#4a2a10';
  if (tier === 0) {
    ctx.fillRect(-12, -3, 24, 6);
    return;
  }
  const size = tier === 1 ? 15 : 10;
  for (let i = 0; i < tier; i += 1) {
    const cx = (i - (tier - 1) / 2) * 20;
    ctx.beginPath();
    for (let k = 0; k < 10; k += 1) {
      const r = k % 2 === 0 ? size : size * 0.45;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      ctx.lineTo(cx + Math.cos(a) * r, Math.sin(a) * r + 2);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function medal(ctx, x, y, tier, title, time) {
  const colours = ['#9a7a5a', '#d08a4a', '#cfd6e0', '#ffd35c'];
  const c = colours[tier];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 2) * 0.05);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(-22, -60);
  ctx.lineTo(-6, -20);
  ctx.lineTo(6, -20);
  ctx.lineTo(22, -60);
  ctx.fill();
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 30, 10, 0.7)';
  ctx.lineWidth = 4;
  ctx.stroke();
  medalStars(ctx, tier);
  ctx.restore();
  ctx.fillStyle = c;
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x, y + 62);
}

function stats(ctx, state, best, y, time, newBest) {
  card(ctx, W / 2 - 440, y, 880, 176);
  const reached = STAGES[state.stage].short;
  const items = [
    ['DISTANCE', `${Math.floor(state.metres)} m`],
    ['REACHED', reached],
    ['SCORE', String(Math.floor(state.score))],
    ['BEST', String(Math.max(best, Math.floor(state.score)))],
    ['HIDES', `${state.sneaky}/${state.hides} sneaky`],
    ['BEST COMBO', `x${state.bestCombo}`],
  ];
  items.forEach(([label, value], i) => {
    const x = W / 2 - 330 + (i % 3) * 200;
    const yy = y + 40 + Math.floor(i / 3) * 74;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd35c';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(label, x, yy);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText(value, x, yy + 34);
  });
  const m = medalFor(state);
  medal(ctx, W / 2 + 330, y + 82, m.tier, m.title, time);
  if (newBest) {
    ctx.save();
    ctx.translate(W / 2 + 400, y - 6);
    ctx.rotate(0.12);
    ctx.fillStyle = '#ff3b6b';
    ctx.beginPath();
    ctx.roundRect(-74, -20, 148, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEW BEST!', 0, 8);
    ctx.restore();
  }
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

export function drawCaught(ctx, state, best, time, newBest) {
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
  ctx.fillText(`Farmer Bramble grabbed Tom in the ${STAGES[state.stage].short.toLowerCase()}. Dinner is served at six...`, W / 2, 196);
  platter(ctx, W / 2, 330, time);
  stats(ctx, state, best, 412, time, newBest);
  button(ctx, AGAIN_BUTTON, 'RUN AGAIN', 'Space or click — Tom deserves another chance', time);
}

export function drawEscaped(ctx, state, best, time, newBest) {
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
  ctx.fillText(`Out the back door to Whisperwood with ${state.lives} feather${state.lives === 1 ? '' : 's'} to spare. Tofu for dinner!`, W / 2, 196);
  const hop = Math.abs(Math.sin(time * 6)) * 26;
  drawTurkey(ctx, W / 2 - 37, 360 - hop, { runPhase: time * 8, ducking: false, airborne: hop > 4, panic: false, squash: 0 }, time);
  ctx.fillStyle = '#ffd35c';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(`+${state.lives * 500} feather bonus`, W / 2, 392);
  stats(ctx, state, best, 412, time, newBest);
  button(ctx, AGAIN_BUTTON, 'RUN AGAIN', 'Space or click — beat your best', time);
}
