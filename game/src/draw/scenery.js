// The farm at sunset, in parallax layers: sky and sun, drifting clouds, far hills, the red barn
// and windmill, hay bales and pumpkins, the fence, and the dirt track. Near 1000 m the dark edge
// of Whisperwood Forest rolls in with its FREEDOM sign. Layers scroll at their own speeds.

import { GOAL_METRES, PX_PER_METRE, STAGE, TURKEY } from '../config.js';

const W = STAGE.width;
const G = STAGE.ground;

/** A wrapped offset for a layer that repeats every `period` pixels. */
function wrap(scroll, factor, period) {
  return -(((scroll * factor) % period) + period) % period;
}

function hash(n) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

export function drawSky(ctx, progress, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, G);
  sky.addColorStop(0, '#2b1e5c');
  sky.addColorStop(0.45, '#c2456b');
  sky.addColorStop(0.8, '#ff9a4a');
  sky.addColorStop(1, '#ffd27a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, G);
  // The sun sinks as the run goes on.
  const sunY = 330 + progress * 120;
  const halo = ctx.createRadialGradient(930, sunY, 20, 930, sunY, 230);
  halo.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
  halo.addColorStop(0.25, 'rgba(255, 200, 110, 0.55)');
  halo.addColorStop(1, 'rgba(255, 140, 80, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(700, sunY - 230, 460, 460);
  ctx.fillStyle = '#fff1c4';
  ctx.beginPath();
  ctx.arc(930, sunY, 70, 0, Math.PI * 2);
  ctx.fill();
  // A few early stars at the top.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  for (let i = 0; i < 26; i += 1) {
    const tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
    ctx.globalAlpha = 0.3 + tw * 0.5;
    ctx.fillRect(hash(i) * W, hash(i + 50) * 120, 2, 2);
  }
  ctx.globalAlpha = 1;
}

export function drawClouds(ctx, scroll) {
  ctx.fillStyle = 'rgba(255, 214, 196, 0.55)';
  const off = wrap(scroll, 0.05, 1600);
  for (let i = 0; i < 5; i += 1) {
    const x = off + i * 400 + hash(i) * 120;
    const y = 90 + hash(i + 9) * 120;
    for (const [dx, dy, r] of [[0, 0, 36], [40, -14, 44], [86, 0, 34], [40, 10, 40]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + dx + 1600, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function hills(ctx, scroll, factor, baseY, amp, colour, seed) {
  const off = wrap(scroll, factor, 1280);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, G);
  for (let x = 0; x <= W + 20; x += 20) {
    const wx = x - off;
    const y = baseY - Math.sin(wx * 0.0049 + seed) * amp - Math.sin(wx * 0.0098 + seed * 2) * amp * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, G);
  ctx.closePath();
  ctx.fill();
}

function barn(ctx, x, y) {
  ctx.fillStyle = '#7d1f26';
  ctx.fillRect(x, y - 110, 150, 110);
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 108);
  ctx.lineTo(x + 75, y - 172);
  ctx.lineTo(x + 162, y - 108);
  ctx.fill();
  ctx.fillStyle = '#f2e3cf';
  ctx.fillRect(x + 50, y - 70, 50, 70);
  ctx.fillStyle = '#7d1f26';
  ctx.fillRect(x + 56, y - 64, 38, 64);
  ctx.strokeStyle = '#f2e3cf';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 56, y - 64);
  ctx.lineTo(x + 94, y);
  ctx.moveTo(x + 94, y - 64);
  ctx.lineTo(x + 56, y);
  ctx.stroke();
  ctx.fillStyle = '#ffcf6b';
  ctx.fillRect(x + 64, y - 140, 22, 18);
  // Silo.
  ctx.fillStyle = '#8f94a3';
  ctx.fillRect(x + 165, y - 150, 44, 150);
  ctx.beginPath();
  ctx.arc(x + 187, y - 150, 22, Math.PI, 0);
  ctx.fill();
}

function windmill(ctx, x, y, time) {
  ctx.strokeStyle = '#4b3550';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x, y - 140);
  ctx.lineTo(x + 20, y);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y - 140);
  ctx.rotate(time * 1.5);
  ctx.fillStyle = '#5a4060';
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(0, -4, 46, 8);
  }
  ctx.restore();
}

export function drawFarm(ctx, scroll, time) {
  hills(ctx, scroll, 0.1, 470, 34, '#7b3d6e', 1.3);
  hills(ctx, scroll, 0.2, 520, 26, '#5b3a63', 4.1);
  const off = wrap(scroll, 0.32, 1400);
  for (let k = 0; k < 2; k += 1) {
    barn(ctx, off + 180 + k * 1400, 540);
    windmill(ctx, off + 760 + k * 1400, 548, time);
  }
  hills(ctx, scroll, 0.45, 568, 14, '#3c5a3a', 2.7);
}

function bale(ctx, x, y) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y - 44, 70, 44, 10) : ctx.rect(x, y - 44, 70, 44);
  ctx.fill();
  ctx.strokeStyle = '#a8792a';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 44 + i * 11);
    ctx.lineTo(x + 66, y - 44 + i * 11);
    ctx.stroke();
  }
}

function pumpkin(ctx, x, y) {
  ctx.fillStyle = '#ff8a1e';
  for (const dx of [-12, 12, 0]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, y - 16, 15, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3f7a2c';
  ctx.fillRect(x - 3, y - 38, 6, 9);
}

export function drawFence(ctx, scroll) {
  const off = wrap(scroll, 0.75, 600);
  for (let k = 0; k < 3; k += 1) {
    const base = off + k * 600;
    bale(ctx, base + 80, G - 6);
    pumpkin(ctx, base + 300, G - 6);
    pumpkin(ctx, base + 336, G - 6);
  }
  const posts = wrap(scroll, 0.9, 120);
  ctx.fillStyle = '#5c3a22';
  for (let x = posts; x < W + 120; x += 120) ctx.fillRect(x, G - 58, 10, 58);
  ctx.fillRect(0, G - 50, W, 7);
  ctx.fillRect(0, G - 28, W, 7);
}

export function drawGround(ctx, scroll) {
  const soil = ctx.createLinearGradient(0, G, 0, STAGE.height);
  soil.addColorStop(0, '#8a5a32');
  soil.addColorStop(1, '#4f311b');
  ctx.fillStyle = soil;
  ctx.fillRect(0, G, W, STAGE.height - G);
  ctx.fillStyle = '#5fa84a';
  ctx.fillRect(0, G - 4, W, 10);
  const off = wrap(scroll, 1, 64);
  ctx.fillStyle = 'rgba(40, 20, 8, 0.35)';
  for (let x = off; x < W + 64; x += 64) {
    ctx.fillRect(x, G + 34, 26, 5);
    ctx.fillRect(x + 32, G + 66, 18, 4);
  }
  ctx.fillStyle = '#7cc85c';
  for (let x = off; x < W + 64; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, G + 4);
    ctx.lineTo(x + 4, G - 8);
    ctx.lineTo(x + 8, G + 4);
    ctx.fill();
  }
}

/** Whisperwood Forest: where the run ends free. Drawn only once it is within sight. */
export function drawForest(ctx, metres) {
  const left = TURKEY.x + (GOAL_METRES - metres) * PX_PER_METRE + 60;
  if (left > W + 40) return;
  // Two rows of pines, the back row darker, thick enough to hide a turkey.
  for (const [row, colour, base, count] of [[0, '#173626', 250, 30], [1, '#21503a', 180, 30]]) {
    for (let i = 0; i < count; i += 1) {
      const x = left + 40 + i * 46 + hash(i + row * 40) * 26 - row * 20;
      if (x > W + 60) break;
      const h = base + hash(i + 3 + row * 40) * 140;
      ctx.fillStyle = colour;
      for (let tier = 0; tier < 3; tier += 1) {
        const ty = G - h * (0.35 + tier * 0.3);
        const half = 46 - tier * 11;
        ctx.beginPath();
        ctx.moveTo(x - half, ty + h * 0.38);
        ctx.lineTo(x, ty - h * 0.12);
        ctx.lineTo(x + half, ty + h * 0.38);
        ctx.fill();
      }
      ctx.fillStyle = '#3a2414';
      ctx.fillRect(x - 5, G - 20, 10, 20);
    }
  }
  // Fireflies: the forest is friendly.
  ctx.fillStyle = 'rgba(230, 255, 140, 0.9)';
  for (let i = 0; i < 18; i += 1) {
    const fx = left + 120 + hash(i + 90) * 700;
    const fy = 330 + hash(i + 120) * 220;
    if (fx < W) {
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The FREEDOM sign on its post.
  ctx.fillStyle = '#5c3a22';
  ctx.fillRect(left - 6, G - 130, 12, 130);
  ctx.fillStyle = '#f2d16b';
  ctx.fillRect(left - 80, G - 170, 160, 56);
  ctx.strokeStyle = '#5c3a22';
  ctx.lineWidth = 5;
  ctx.strokeRect(left - 80, G - 170, 160, 56);
  ctx.fillStyle = '#3d2412';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', left, G - 133);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Whisperwood · no ovens', left, G - 119);
}
