// The near layer: dark silhouettes along the bottom (grass and fence posts, hay bales, chair
// backs) sliding past faster than the floor, with a rim of light. Depth, never in Tom's way.

import { STAGE } from '../config.js';
import { forEachStageStrip } from '../stages.js';
import { wrap } from './paint.js';

const W = STAGE.width;
const H = STAGE.height;
const SPEED = 1.35;
const PERIOD = 1500;
const INK = '#1a0c12';

function rim(ctx, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function grass(ctx, x, h, rimColour) {
  ctx.beginPath();
  ctx.moveTo(x, H);
  for (let i = 0; i <= 9; i += 1) {
    const bx = x + i * 14;
    ctx.lineTo(bx + 7 + (i % 2 ? 6 : -4), H - h * (0.55 + ((i * 37) % 10) / 22));
    ctx.lineTo(bx + 14, H);
  }
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.fill();
  rim(ctx, rimColour);
}

function farm(ctx, x, rimColour) {
  grass(ctx, x + 40, 70, rimColour);
  // A fence post with a rail stub.
  ctx.beginPath();
  ctx.roundRect(x + 380, H - 96, 26, 110, 4);
  ctx.fillStyle = INK;
  ctx.fill();
  rim(ctx, rimColour);
  grass(ctx, x + 760, 44, rimColour);
  grass(ctx, x + 1120, 56, rimColour);
}

/** A hay bale seen from the floor: a rounded block with a ragged straw top. */
function bale(ctx, x, w, rimColour) {
  ctx.beginPath();
  ctx.moveTo(x, H);
  ctx.lineTo(x, H - 52);
  for (let i = 0; i <= w; i += 12) ctx.lineTo(x + i, H - 60 - ((i * 7) % 13));
  ctx.lineTo(x + w, H - 52);
  ctx.lineTo(x + w, H);
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.fill();
  rim(ctx, rimColour);
  ctx.strokeStyle = 'rgba(255, 200, 120, 0.12)';
  ctx.lineWidth = 2;
  for (let i = 18; i < w; i += 26) {
    ctx.beginPath();
    ctx.moveTo(x + i, H - 46);
    ctx.lineTo(x + i + 10, H);
    ctx.stroke();
  }
}

function barn(ctx, x, rimColour) {
  bale(ctx, x + 60, 190, rimColour);
  bale(ctx, x + 1000, 230, rimColour);
}

function kitchen(ctx, x, rimColour) {
  // Two chair backs with spindles.
  for (const cx of [120, 1040]) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.roundRect(x + cx, H - 100, 150, 20, 8);
    ctx.fill();
    rim(ctx, rimColour);
    for (let k = 0; k < 5; k += 1) ctx.fillRect(x + cx + 10 + k * 30, H - 84, 10, 90);
  }
}

const RIM = { farm: 'rgba(255, 170, 90, 0.75)', barn: 'rgba(255, 200, 120, 0.3)', kitchen: 'rgba(255, 150, 70, 0.7)' };

export function drawForeground(ctx, state) {
  const off = wrap(state.scroll, SPEED, PERIOD);
  forEachStageStrip(state.metres, SPEED, (i, id, left, right) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, 0, right - left, H);
    ctx.clip();
    for (let x = off; x < W + PERIOD; x += PERIOD) {
      if (id === 'farm') farm(ctx, x, RIM.farm);
      else if (id === 'barn') barn(ctx, x, RIM.barn);
      else kitchen(ctx, x, RIM.kitchen);
    }
    ctx.restore();
  });
}
