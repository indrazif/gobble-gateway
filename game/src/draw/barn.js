// Stage 2, inside the barn at night: plank walls in parallax, roof beams, a hay loft, hanging
// lanterns throwing warm pools of light, stalls with a lucky horseshoe, pitchforks on the wall and a straw floor.

import { STAGE } from '../config.js';

const W = STAGE.width;
const G = STAGE.ground;

function wrap(scroll, factor, period) {
  return -(((scroll * factor) % period) + period) % period;
}

function walls(ctx, scroll) {
  const wall = ctx.createLinearGradient(0, 0, 0, G);
  wall.addColorStop(0, '#2a140f');
  wall.addColorStop(1, '#5a2a1a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, G);
  const off = wrap(scroll, 0.35, 64);
  for (let x = off; x < W + 64; x += 64) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(x, 0, 4, G);
    ctx.fillStyle = 'rgba(255, 200, 150, 0.05)';
    ctx.fillRect(x + 4, 0, 30, G);
  }
}

function beams(ctx, scroll) {
  const off = wrap(scroll, 0.5, 520);
  ctx.fillStyle = '#3a1d10';
  ctx.fillRect(0, 70, W, 26);
  ctx.fillRect(0, 300, W, 18);
  for (let x = off; x < W + 520; x += 520) {
    ctx.fillRect(x, 0, 30, G);
    ctx.save();
    ctx.strokeStyle = '#3a1d10';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(x + 15, 96);
    ctx.lineTo(x + 150, 300);
    ctx.moveTo(x + 15, 96);
    ctx.lineTo(x - 120, 300);
    ctx.stroke();
    ctx.restore();
  }
}

function loft(ctx, scroll) {
  const off = wrap(scroll, 0.5, 900);
  for (let x = off; x < W + 900; x += 900) {
    ctx.fillStyle = '#4a2614';
    ctx.fillRect(x + 80, 288, 420, 14);
    ctx.fillStyle = '#d9a441';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.roundRect(x + 96 + i * 80, 240, 74, 48, 8);
      ctx.fill();
    }
    ctx.strokeStyle = '#a8792a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 100 + i * 80, 256);
      ctx.lineTo(x + 166 + i * 80, 256);
      ctx.moveTo(x + 100 + i * 80, 272);
      ctx.lineTo(x + 166 + i * 80, 272);
      ctx.stroke();
    }
    // Pitchforks hung on the wall.
    ctx.strokeStyle = '#8a6a48';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 640, 340);
    ctx.lineTo(x + 680, 540);
    ctx.stroke();
    ctx.strokeStyle = '#b9c0c8';
    ctx.lineWidth = 4;
    for (let k = -1; k <= 1; k += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 636 + k * 10, 300);
      ctx.lineTo(x + 640 + k * 4, 342);
      ctx.stroke();
    }
  }
}

function lanterns(ctx, scroll, time) {
  const off = wrap(scroll, 0.5, 430);
  for (let x = off + 200; x < W + 430; x += 430) {
    const sway = Math.sin(time * 1.8 + x * 0.01) * 0.12;
    const lx = x + Math.sin(sway) * 60;
    const ly = 96 + Math.cos(sway) * 100;
    const pool = ctx.createRadialGradient(lx, ly, 8, lx, ly + 180, 380);
    pool.addColorStop(0, 'rgba(255, 200, 110, 0.5)');
    pool.addColorStop(0.5, 'rgba(255, 160, 70, 0.14)');
    pool.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(lx - 400, 0, 800, G);
    ctx.strokeStyle = '#1e0e06';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 96);
    ctx.lineTo(lx, ly - 16);
    ctx.stroke();
    ctx.fillStyle = '#2b2b30';
    ctx.fillRect(lx - 12, ly - 18, 24, 6);
    ctx.fillStyle = '#ffd87a';
    ctx.beginPath();
    ctx.roundRect(lx - 10, ly - 12, 20, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#2b2b30';
    ctx.fillRect(lx - 12, ly + 14, 24, 5);
  }
}

function stalls(ctx, scroll) {
  const off = wrap(scroll, 0.8, 700);
  for (let x = off; x < W + 700; x += 700) {
    ctx.fillStyle = '#6b3820';
    ctx.fillRect(x, G - 110, 300, 14);
    ctx.fillRect(x, G - 60, 300, 12);
    for (let k = 0; k <= 3; k += 1) ctx.fillRect(x + k * 96, G - 120, 14, 120);
    ctx.strokeStyle = '#6b3820';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + 10, G - 104);
    ctx.lineTo(x + 100, G - 54);
    ctx.moveTo(x + 106, G - 104);
    ctx.lineTo(x + 196, G - 54);
    ctx.stroke();
    // A horseshoe nailed up for luck (Tom needs it).
    ctx.strokeStyle = '#9aa3b0';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(x + 250, G - 170, 16, 0.2, Math.PI - 0.2, true);
    ctx.stroke();
  }
}

function floor(ctx, scroll) {
  const g = ctx.createLinearGradient(0, G, 0, STAGE.height);
  g.addColorStop(0, '#9a6a34');
  g.addColorStop(1, '#4a2e16');
  ctx.fillStyle = g;
  ctx.fillRect(0, G, W, STAGE.height - G);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, G - 4, W, 8);
  const off = wrap(scroll, 1, 48);
  ctx.strokeStyle = 'rgba(240, 200, 110, 0.55)';
  ctx.lineWidth = 2;
  for (let x = off; x < W + 48; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, G + 8);
    ctx.lineTo(x + 22, G + 2);
    ctx.moveTo(x + 10, G + 30);
    ctx.lineTo(x + 34, G + 22);
    ctx.moveTo(x + 4, G + 62);
    ctx.lineTo(x + 28, G + 56);
    ctx.stroke();
  }
}

export function drawBarnBackdrop(ctx, scroll, time) {
  walls(ctx, scroll);
  beams(ctx, scroll);
  loft(ctx, scroll);
  lanterns(ctx, scroll, time);
  stalls(ctx, scroll);
  floor(ctx, scroll);
}
