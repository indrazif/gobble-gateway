// Stage 3, the farmhouse kitchen on Thanksgiving: autumn wallpaper, a window onto the night,
// a "HAPPY THANKSGIVING" garland, cabinets and counters, a wall of big ovens, hanging pans,
// a feast table with pie, and a checker tile floor. drawBackDoor paints the open back door at
// the end of the run with Whisperwood Forest outside.

import { GOAL_METRES, PX_PER_METRE, STAGE, TURKEY } from '../config.js';

const W = STAGE.width;
const G = STAGE.ground;

function wrap(scroll, factor, period) {
  return -(((scroll * factor) % period) + period) % period;
}

function wallpaper(ctx, scroll) {
  ctx.fillStyle = '#e8c48a';
  ctx.fillRect(0, 0, W, G);
  const off = wrap(scroll, 0.3, 80);
  for (let x = off; x < W + 80; x += 80) {
    ctx.fillStyle = 'rgba(190, 90, 40, 0.18)';
    ctx.fillRect(x, 0, 26, G);
    // Little maple leaves in the pattern.
    for (let y = 40; y < 360; y += 90) {
      ctx.fillStyle = 'rgba(200, 80, 30, 0.35)';
      ctx.beginPath();
      ctx.moveTo(x + 52, y);
      ctx.lineTo(x + 62, y + 14);
      ctx.lineTo(x + 52, y + 26);
      ctx.lineTo(x + 42, y + 14);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#8a3e22';
  ctx.fillRect(0, 372, W, 12);
}

function windowView(ctx, x) {
  ctx.fillStyle = '#5a2c18';
  ctx.fillRect(x - 10, 110, 220, 190);
  const sky = ctx.createLinearGradient(0, 120, 0, 290);
  sky.addColorStop(0, '#1b1640');
  sky.addColorStop(1, '#5a3a6a');
  ctx.fillStyle = sky;
  ctx.fillRect(x, 120, 200, 170);
  ctx.fillStyle = '#fff2c0';
  ctx.beginPath();
  ctx.arc(x + 150, 165, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d3a28';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 44 - 10, 290);
    ctx.lineTo(x + i * 44 + 14, 220);
    ctx.lineTo(x + i * 44 + 38, 290);
    ctx.fill();
  }
  ctx.fillStyle = '#5a2c18';
  ctx.fillRect(x + 96, 120, 8, 170);
  ctx.fillRect(x, 200, 200, 8);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x - 20, 104, 240, 20);
}

function garland(ctx, scroll) {
  const off = wrap(scroll, 0.3, 1400);
  for (let x0 = off; x0 < W + 1400; x0 += 1400) {
    const letters = 'HAPPY THANKSGIVING';
    ctx.strokeStyle = '#6a3a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 + 480, 262);
    ctx.quadraticCurveTo(x0 + 880, 316, x0 + 1280, 262);
    ctx.stroke();
    const colours = ['#c0392b', '#e67e22', '#f1c40f', '#8e5a2a'];
    for (let i = 0; i < letters.length; i += 1) {
      const u = (i + 0.5) / letters.length;
      const px = x0 + 480 + u * 800;
      const py = 262 + Math.sin(u * Math.PI) * 26;
      if (letters[i] === ' ') continue;
      ctx.fillStyle = colours[i % 4];
      ctx.beginPath();
      ctx.moveTo(px - 18, py);
      ctx.lineTo(px + 18, py);
      ctx.lineTo(px, py + 40);
      ctx.fill();
      ctx.fillStyle = '#fff7e6';
      ctx.font = '900 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(letters[i], px, py + 19);
    }
  }
}

function pans(ctx, x, time) {
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(x, 140, 260, 8);
  for (let i = 0; i < 4; i += 1) {
    const sway = Math.sin(time * 2 + i) * 0.05;
    ctx.save();
    ctx.translate(x + 30 + i * 64, 148);
    ctx.rotate(sway);
    ctx.fillStyle = '#9aa3b0';
    ctx.fillRect(-3, 0, 6, 40);
    ctx.fillStyle = i % 2 ? '#c8783a' : '#3a3a44';
    ctx.beginPath();
    ctx.arc(0, 62, 24 - (i % 2) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function counters(ctx, scroll, time) {
  const off = wrap(scroll, 0.6, 1300);
  for (let x = off; x < W + 1300; x += 1300) {
    windowView(ctx, x + 60);
    pans(ctx, x + 380, time);
    // Upper cabinets.
    ctx.fillStyle = '#7a4a2a';
    ctx.fillRect(x + 700, 120, 300, 130);
    ctx.strokeStyle = '#4a2a14';
    ctx.lineWidth = 4;
    for (let k = 0; k < 3; k += 1) ctx.strokeRect(x + 712 + k * 96, 132, 84, 106);
    // Base counter with the big wall ovens.
    ctx.fillStyle = '#8a5432';
    ctx.fillRect(x, 410, 1300, 180);
    ctx.fillStyle = '#e9e2d4';
    ctx.fillRect(x, 400, 1300, 16);
    for (let k = 0; k < 2; k += 1) {
      const ox = x + 720 + k * 160;
      ctx.fillStyle = '#c9ccd4';
      ctx.fillRect(ox, 424, 140, 150);
      ctx.fillStyle = '#2a2d36';
      ctx.fillRect(ox + 14, 452, 112, 96);
      const glow = ctx.createRadialGradient(ox + 70, 500, 4, ox + 70, 500, 60);
      glow.addColorStop(0, `rgba(255, 220, 120, ${0.85 + Math.sin(time * 10 + k) * 0.1})`);
      glow.addColorStop(1, 'rgba(255, 90, 20, 0.6)');
      ctx.fillStyle = glow;
      ctx.fillRect(ox + 22, 460, 96, 80);
      ctx.fillStyle = '#e9e2d4';
      ctx.fillRect(ox + 30, 436, 80, 6);
    }
    // A pie and a gravy boat cooling on the counter.
    ctx.fillStyle = '#c8823a';
    ctx.beginPath();
    ctx.ellipse(x + 300, 394, 54, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.ellipse(x + 300, 390, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7ead2';
    ctx.beginPath();
    ctx.ellipse(x + 470, 392, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a3e1a';
    ctx.beginPath();
    ctx.ellipse(x + 470, 388, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function tiles(ctx, scroll) {
  const off = wrap(scroll, 1, 80);
  for (let row = 0; row < 3; row += 1) {
    for (let x = off - 80; x < W + 80; x += 40) {
      const k = Math.round((x - off) / 40) + row;
      ctx.fillStyle = k % 2 ? '#f4ecd8' : '#b8432f';
      ctx.fillRect(x, G + row * 40, 40, 40);
    }
  }
  ctx.fillStyle = '#5a2c18';
  ctx.fillRect(0, G - 4, W, 8);
}

export function drawKitchenBackdrop(ctx, scroll, time) {
  wallpaper(ctx, scroll);
  garland(ctx, scroll);
  counters(ctx, scroll, time);
  tiles(ctx, scroll);
}

/** The kitchen's open back door, Whisperwood Forest glowing beyond. Drawn once it is in sight. */
export function drawBackDoor(ctx, metres, time) {
  const left = TURKEY.x + (GOAL_METRES - metres) * PX_PER_METRE + 40;
  if (left > W + 40) return;
  const outside = ctx.createLinearGradient(0, 0, 0, G);
  outside.addColorStop(0, '#16243a');
  outside.addColorStop(1, '#2f5a3e');
  ctx.fillStyle = '#5a2c18';
  ctx.fillRect(left - 30, 80, 300, G - 80);
  ctx.fillStyle = outside;
  ctx.fillRect(left, 110, 240, G - 110);
  ctx.fillStyle = '#173626';
  for (let i = 0; i < 6; i += 1) {
    const x = left + i * 44;
    ctx.beginPath();
    ctx.moveTo(x - 30, G);
    ctx.lineTo(x + 10, G - 260 - (i % 2) * 60);
    ctx.lineTo(x + 50, G);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(230, 255, 140, 0.9)';
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.arc(left + 20 + ((i * 53) % 220), 200 + ((i * 97) % 300) + Math.sin(time * 2 + i) * 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The door swung open, and the sign.
  ctx.fillStyle = '#8a4a26';
  ctx.beginPath();
  ctx.moveTo(left + 240, 110);
  ctx.lineTo(left + 330, 80);
  ctx.lineTo(left + 330, G + 10);
  ctx.lineTo(left + 240, G);
  ctx.fill();
  ctx.fillStyle = '#f2d16b';
  ctx.fillRect(left + 20, 120, 200, 56);
  ctx.strokeStyle = '#5c3a22';
  ctx.lineWidth = 5;
  ctx.strokeRect(left + 20, 120, 200, 56);
  ctx.fillStyle = '#3d2412';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', left + 120, 158);
}
