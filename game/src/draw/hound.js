// Biscuit the bloodhound in canvas paths: tan with a dark saddle, floppy ears and a red
// collar. He gallops, walks nose-down while sniffing (SNIFF SNIFF!), and wolfs down a decoy.

import { STAGE } from '../config.js';
import { HOUND_EATING, HOUND_OFF, HOUND_SNIFFING } from '../hound.js';
import { ellipse } from './paint.js';

const TAU = Math.PI * 2;
const G = STAGE.ground;

function leg(ctx, x, y, swing, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const fx = x + Math.sin(swing) * 16;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo((x + fx) / 2 + 3, y + 20);
  ctx.lineTo(fx, -6);
  ctx.stroke();
  ellipse(ctx, fx + 4, -5, 9, 5, '#f3e4c8');
}

/** The hound with his feet on the floor at screen x (his middle). */
export function drawHoundBody(ctx, x, pose, time) {
  const sniffing = pose.mode === HOUND_SNIFFING;
  const eating = pose.mode === HOUND_EATING && !pose.dashing;
  const running = !sniffing && !eating;
  const p = pose.phase;
  const bounce = running ? Math.abs(Math.sin(p)) * 7 : sniffing ? Math.abs(Math.sin(p * 0.5)) * 2 : 0;
  ctx.save();
  ctx.translate(x, G - bounce);
  ctx.scale(pose.facing * 1.08, 1.08);
  const stride = running ? 1 : 0.45;

  // Tail, wagging hard.
  ctx.strokeStyle = '#a8652f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const wag = Math.sin(time * (eating ? 22 : 14)) * 0.5;
  ctx.beginPath();
  ctx.moveTo(-46, -58);
  ctx.quadraticCurveTo(-70, -78 + wag * 12, -64 + wag * 14, -104);
  ctx.stroke();
  ellipse(ctx, -64 + wag * 14, -104, 6, 6, '#f3e4c8');

  // Far legs (darker), then the body, then near legs.
  leg(ctx, -30, -42, p * stride + Math.PI, '#7d4a24');
  leg(ctx, 30, -42, -p * stride, '#7d4a24');
  ellipse(ctx, 0, -54, 52, 25, '#b8733a');
  ellipse(ctx, -6, -66, 36, 14, '#5e3519', -0.05);
  ellipse(ctx, 32, -48, 17, 19, '#f3e4c8');
  leg(ctx, -24, -40, p * stride, '#b8733a');
  leg(ctx, 36, -40, -p * stride + Math.PI, '#b8733a');

  // Head: up when running, down to the floor when sniffing or eating.
  const down = sniffing || eating;
  const hx = down ? 66 : 54;
  const hy = down ? -26 + Math.sin(p * 2) * 2 : -84;
  // Collar and tag.
  ctx.strokeStyle = '#d23a2f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(38, down ? -58 : -70);
  ctx.lineTo(48, down ? -40 : -60);
  ctx.stroke();
  ellipse(ctx, 47, down ? -36 : -55, 5, 5, '#ffd35c');
  // Neck.
  ctx.strokeStyle = '#b8733a';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(34, -62);
  ctx.lineTo(hx - 6, hy + 4);
  ctx.stroke();
  ellipse(ctx, hx, hy, 23, 18, '#b8733a');
  ellipse(ctx, hx + 20, hy + 6, 17, 11, '#e8c49a');
  ellipse(ctx, hx + 35, hy + 3, 7, 6, '#1d1416');
  ellipse(ctx, hx + 33, hy + 1, 2.4, 2, 'rgba(255, 255, 255, 0.7)');
  // Eye with a sad droopy lid.
  ellipse(ctx, hx + 6, hy - 6, 4.5, 4.5, '#1d1416');
  ellipse(ctx, hx + 7.5, hy - 7.5, 1.6, 1.6, '#ffffff');
  ctx.strokeStyle = '#5e3519';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - 2, hy - 11);
  ctx.lineTo(hx + 12, hy - 9);
  ctx.stroke();
  // Long ear flapping with the gallop.
  const flap = running ? Math.sin(p) * 0.5 - 0.3 : 0.1 + Math.sin(time * 3) * 0.08;
  ctx.save();
  ctx.translate(hx - 10, hy - 8);
  ctx.rotate(flap);
  ellipse(ctx, -4, 22, 10, 26, '#5e3519', 0.2);
  ctx.restore();
  if (eating) {
    // Munching corn.
    ellipse(ctx, hx + 30, hy + 20, 5, 4, '#ffd35c');
    ellipse(ctx, hx + 40, hy + 22, 4, 3, '#ffd35c');
  }
  ctx.restore();

  if (sniffing) {
    // Little scent lines at the nose.
    const nx = x + pose.facing * 108;
    ctx.strokeStyle = pose.onScent ? 'rgba(255, 120, 80, 0.95)' : 'rgba(255, 240, 200, 0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const k = (time * 2 + i / 3) % 1;
      ctx.beginPath();
      ctx.arc(nx + pose.facing * (8 + k * 26), G - 30 - k * 18, 6 + k * 8, -1.1, 1.1);
      ctx.stroke();
    }
  }
}

function calloutText(ctx, text, x, y, size, fill, outline) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size / 5;
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** SNIFF SNIFF! over Biscuit while he has the scent, CHOMP! while he eats the decoy. */
export function drawHoundCallout(ctx, hound, time) {
  if (hound.mode === HOUND_OFF) return;
  const x = Math.max(150, Math.min(STAGE.width - 150, hound.x + 20));
  if (hound.onScent) {
    const pop = 1 + Math.max(0, hound.callout - 1.0) * 1.6;
    ctx.save();
    ctx.translate(x, G - 215 + Math.sin(time * 14) * 4);
    ctx.rotate(-0.08 + Math.sin(time * 9) * 0.04);
    ctx.scale(pop, pop);
    calloutText(ctx, 'SNIFF SNIFF!', 0, 0, 52, '#ffb03a', '#3a1206');
    ctx.restore();
  } else if (hound.mode === HOUND_EATING && hound.decoy > 0 && Math.abs(hound.x - hound.decoyX) < 30) {
    ctx.save();
    ctx.translate(x - 20, G - 170 + Math.sin(time * 16) * 3);
    calloutText(ctx, 'CHOMP CHOMP', 0, 0, 34, '#ffe27a', '#3a1206');
    ctx.restore();
  }
}

/** Biscuit as the world has him. */
export function drawHound(ctx, hound, time) {
  if (hound.mode === HOUND_OFF) return;
  const dashing = hound.mode === HOUND_EATING && Math.abs(hound.x - hound.decoyX) > 4;
  const facing = hound.mode === HOUND_EATING ? -1 : 1;
  // Soft shadow on the floor.
  ctx.fillStyle = 'rgba(30, 14, 6, 0.35)';
  ctx.beginPath();
  ctx.ellipse(hound.x + facing * 6, G + 5, 58, 8, 0, 0, TAU);
  ctx.fill();
  drawHoundBody(ctx, hound.x, { mode: hound.mode, phase: hound.phase, facing, dashing, onScent: hound.onScent }, time);
}
