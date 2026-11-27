// Each stage's light, painted over the finished scene: a colour grade (sunset, moonlight,
// cosy kitchen), additive glows round every light source, floating motes, a vignette, and a
// red edge pulse while the farmer is on Tom's tail. Cosmetic only: driven by clock and scroll.

import { STAGE, TURKEY } from '../config.js';
import { MODE_CORNER, MODE_SEARCH } from '../farmer-ai.js';
import { forEachStageStrip } from '../stages.js';
import { lanternPoint } from './farmer-fx.js';
import { wrap } from './paint.js';

const W = STAGE.width;
const H = STAGE.height;
const G = STAGE.ground;
const TAU = Math.PI * 2;

const GRADE = {
  farm: [['rgba(255, 150, 70, 0.34)', 0], ['rgba(255, 110, 80, 0.12)', 0.55], ['rgba(90, 40, 120, 0.28)', 1]],
  barn: [['rgba(70, 90, 190, 0.34)', 0], ['rgba(40, 40, 110, 0.18)', 0.6], ['rgba(20, 10, 40, 0.34)', 1]],
  kitchen: [['rgba(255, 170, 90, 0.26)', 0], ['rgba(255, 120, 60, 0.12)', 0.6], ['rgba(110, 30, 20, 0.26)', 1]],
};

function glow(ctx, x, y, r, colour, alpha) {
  if (x < -r || x > W + r) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour.replace('A', String(alpha)));
  g.addColorStop(0.45, colour.replace('A', String(alpha * 0.4)));
  g.addColorStop(1, colour.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A cheap stable hash in [0, 1) for mote number i. */
function hash(i, salt) {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Paints each stage's strip on screen, so a doorway splits the light cleanly. */
function forEachStrip(state, paint) {
  forEachStageStrip(state.metres, 1, (i, id, left, right) => paint(id, left, right));
}

function grade(ctx, state) {
  ctx.globalCompositeOperation = 'soft-light';
  forEachStrip(state, (id, left, right) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    for (const [c, at] of GRADE[id]) g.addColorStop(at, c);
    ctx.fillStyle = g;
    ctx.fillRect(left, 0, right - left, H);
  });
  ctx.globalCompositeOperation = 'source-over';
}

function stageLights(ctx, id, state, left, right) {
  const s = state.scroll;
  const t = state.time;
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, 0, right - left, H);
  ctx.clip();
  if (id === 'barn') {
    // Moonlight shafts through gaps in the boards.
    const off = wrap(s, 0.25, 760);
    for (let x = off; x < W + 760; x += 760) {
      for (const [dx, w] of [[120, 70], [420, 46]]) {
        const g = ctx.createLinearGradient(0, 0, 0, G);
        g.addColorStop(0, 'rgba(190, 210, 255, 0.16)');
        g.addColorStop(1, 'rgba(190, 210, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x + dx, 0);
        ctx.lineTo(x + dx + w, 0);
        ctx.lineTo(x + dx + w + 260, G);
        ctx.lineTo(x + dx + 150, G);
        ctx.closePath();
        ctx.fill();
      }
    }
    const lo = wrap(s, 0.5, 430);
    for (let x = lo + 200; x < W + 430; x += 430) glow(ctx, x, 200, 300, 'rgba(255, 190, 100, A)', 0.26);
  } else if (id === 'kitchen') {
    const off = wrap(s, 0.6, 1300);
    for (let x = off; x < W + 1300; x += 1300) {
      glow(ctx, x + 210, 190, 220, 'rgba(150, 170, 255, A)', 0.14);
      for (let k = 0; k < 2; k += 1) glow(ctx, x + 790 + k * 160, 500, 210, 'rgba(255, 130, 40, A)', 0.16 + Math.sin(t * 9 + k) * 0.02);
    }
  } else {
    // The low sun warming the left of the farmyard.
    glow(ctx, 160, 300, 620, 'rgba(255, 170, 90, A)', 0.18);
  }
  ctx.restore();
}

function lights(ctx, state, ending) {
  ctx.globalCompositeOperation = 'lighter';
  forEachStrip(state, (id, left, right) => stageLights(ctx, id, state, left, right));
  for (const h of state.hazards) {
    if (h.kind === 'oven') glow(ctx, h.x + h.w / 2, h.y + h.h * 0.62, 200, 'rgba(255, 120, 40, A)', 0.4 + Math.sin(state.time * 12 + h.x) * 0.04);
    else if (h.kind === 'pot') glow(ctx, h.x + h.w / 2, h.y + h.h * 0.3, 140, 'rgba(255, 150, 70, A)', 0.22);
    else if (h.kind === 'pepper') glow(ctx, h.x + h.w / 2, h.y + h.h / 2, 70, 'rgba(255, 90, 40, A)', 0.35);
    else if (h.kind === 'feather' || h.kind === 'corn') glow(ctx, h.x + h.w / 2, h.y + h.h / 2, 60, 'rgba(255, 220, 110, A)', 0.3);
  }
  const f = state.farmer;
  if (f.mode === MODE_SEARCH && !ending) {
    const p = lanternPoint(f);
    glow(ctx, p.x, p.y, 260, 'rgba(255, 210, 120, A)', 0.32);
    glow(ctx, f.beamX, G, 170, f.beamOn ? 'rgba(255, 110, 80, A)' : 'rgba(255, 230, 150, A)', 0.26);
  }
  if (state.turkey.turbo > 0 && !ending) glow(ctx, TURKEY.x + 37, state.turkey.y - 45, 160, 'rgba(255, 120, 40, A)', 0.35);
  ctx.globalCompositeOperation = 'source-over';
}

function motes(ctx, state) {
  const t = state.time;
  const s = state.scroll;
  forEachStrip(state, (id, left, right) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, 0, right - left, H);
    ctx.clip();
    for (let i = 0; i < 26; i += 1) {
      const a = hash(i, 1);
      const b = hash(i, 2);
      const c = hash(i, 3);
      if (id === 'farm') {
        // Autumn leaves drifting down across the yard.
        const x = ((a * (W + 200) - s * (0.7 + c * 0.5) - t * 40) % (W + 200) + W + 200) % (W + 200) - 100;
        const y = ((b * H + t * (40 + c * 50)) % (H - 80));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * (1 + c * 2) + i);
        ctx.fillStyle = ['#e8742c', '#c9452a', '#f2b23d'][i % 3];
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8 + c * 4, 4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else if (id === 'barn') {
        // Dust motes glinting in the moonlight.
        const x = ((a * W - s * 0.3 + Math.sin(t * 0.7 + i) * 30) % W + W) % W;
        const y = 80 + ((b * 480 - t * (6 + c * 10)) % 480 + 480) % 480;
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i * 1.7) ** 2;
        ctx.fillStyle = '#fff2c8';
        ctx.beginPath();
        ctx.arc(x, y, 1.6 + c * 2, 0, TAU);
        ctx.fill();
      } else {
        // Embers and steam rising off the cooking.
        const x = ((a * W - s * 0.6 + Math.sin(t * 1.3 + i) * 20) % W + W) % W;
        const y = G - ((b * 520 + t * (30 + c * 40)) % 520);
        ctx.globalAlpha = 0.6 * (1 - (G - y) / 520);
        ctx.fillStyle = i % 4 === 0 ? '#ffd27a' : '#ff8a3a';
        ctx.beginPath();
        ctx.arc(x, y, 1.6 + c * 2.2, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}

function vignette(ctx, strength) {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.35, W / 2, H * 0.5, H * 1.02);
  g.addColorStop(0, 'rgba(12, 4, 20, 0)');
  g.addColorStop(1, `rgba(12, 4, 20, ${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Grade, glows, motes and vignette over the finished scene (`full` false: the vignette only). */
export function drawLighting(ctx, state, ending, full = true) {
  if (full) {
    grade(ctx, state);
    lights(ctx, state, ending);
    motes(ctx, state);
  }
  vignette(ctx, 0.62);
  if (!ending && (state.farmer.mode === MODE_CORNER || state.farmer.alert > 0)) {
    // Danger: the edges pulse red while he is on Tom's tail.
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(200, 20, 20, 0)');
    g.addColorStop(1, `rgba(200, 20, 20, ${0.36 + Math.sin(state.time * 10) * 0.08})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}
