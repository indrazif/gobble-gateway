// What shows the farmer's mind: the lantern and its sweeping beam while he searches, the red
// "!" over his head when he spots or corners Tom (with a big SPOTTED! / CORNERED! / FOUND YOU!
// call-out), and his speech bubble.

import { STAGE } from '../config.js';

const G = STAGE.ground;
const HEAD = 222;

export function lanternPoint(farmer) {
  return { x: farmer.x + farmer.facing * 54, y: G - 150 };
}

/** The lantern beam from his hand to the floor, brighter when it falls on the hiding place. */
export function drawBeam(ctx, farmer) {
  const from = lanternPoint(farmer);
  const half = 78;
  const g = ctx.createLinearGradient(from.x, from.y, farmer.beamX, G);
  const hot = farmer.beamOn;
  g.addColorStop(0, hot ? 'rgba(255, 120, 90, 0.75)' : 'rgba(255, 236, 150, 0.7)');
  g.addColorStop(1, hot ? 'rgba(255, 90, 70, 0.28)' : 'rgba(255, 230, 140, 0.18)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(farmer.beamX - half, G + 6);
  ctx.lineTo(farmer.beamX + half, G + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hot ? 'rgba(255, 110, 90, 0.4)' : 'rgba(255, 240, 170, 0.35)';
  ctx.beginPath();
  ctx.ellipse(farmer.beamX, G + 2, half, 14, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLantern(ctx, farmer, time) {
  const p = lanternPoint(farmer);
  const halo = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 70);
  halo.addColorStop(0, 'rgba(255, 230, 150, 0.8)');
  halo.addColorStop(1, 'rgba(255, 200, 100, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(p.x - 70, p.y - 70, 140, 140);
  ctx.fillStyle = '#2b2b30';
  ctx.fillRect(p.x - 13, p.y - 22, 26, 6);
  ctx.fillStyle = `rgba(255, 220, 120, ${0.9 + Math.sin(time * 20) * 0.08})`;
  ctx.beginPath();
  ctx.roundRect(p.x - 11, p.y - 16, 22, 28, 5);
  ctx.fill();
  ctx.fillStyle = '#2b2b30';
  ctx.fillRect(p.x - 13, p.y + 12, 26, 6);
}

/** The red exclamation mark over his hat. */
export function drawAlertMark(ctx, x, time, big) {
  const y = G - HEAD - 30 + Math.sin(time * 18) * 3;
  const s = big ? 1.25 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#fff3c4';
  ctx.strokeStyle = '#7a0e0e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(24, 4);
  ctx.lineTo(-24, 4);
  ctx.closePath();
  ctx.fillStyle = '#ff3b2f';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 0);
  ctx.restore();
}

/** A speech bubble anchored over the farmer, kept on screen. */
export function drawSpeech(ctx, x, text) {
  ctx.font = '800 21px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 32;
  const bx = Math.max(12, Math.min(STAGE.width - w - 12, x - 40));
  const by = G - HEAD - 96;
  ctx.fillStyle = 'rgba(255, 252, 240, 0.96)';
  ctx.strokeStyle = '#3a1a0a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, 42, 14);
  ctx.fill();
  ctx.stroke();
  const tx = Math.max(bx + 16, Math.min(bx + w - 16, x));
  ctx.beginPath();
  ctx.moveTo(tx - 10, by + 40);
  ctx.lineTo(tx, by + 58);
  ctx.lineTo(tx + 10, by + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 252, 240, 0.96)';
  ctx.fillRect(tx - 9, by + 36, 18, 6);
  ctx.fillStyle = '#3a1a0a';
  ctx.textAlign = 'left';
  ctx.fillText(text, bx + 16, by + 28);
}
