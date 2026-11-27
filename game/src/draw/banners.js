// Stage cards (STAGE 2 - THE BARN) and the farmer's SPOTTED! / CORNERED! / FOUND YOU! alarm.

import { STAGE } from '../config.js';
import { STAGES } from '../stages.js';

const W = STAGE.width;

function outlined(ctx, text, x, y, size, fill, outline) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size / 6;
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** The stage card, sliding in and out over its first 2.6 seconds, after a flash through the door. */
export function drawStageBanner(ctx, banner) {
  const t = banner.time;
  if (t > 2.6) return;
  const stage = STAGES[banner.stage];
  const slide = t < 0.3 ? 1 - t / 0.3 : t > 2.2 ? (t - 2.2) / 0.4 : 0;
  if (banner.stage > 0 && t < 0.5) {
    // Bursting through the door: a quick flash and a light sweep across the screen.
    ctx.fillStyle = `rgba(255, 244, 220, ${0.55 * (1 - t / 0.5) ** 2})`;
    ctx.fillRect(0, 0, W, STAGE.height);
    const sweep = -300 + (t / 0.5) * (W + 600);
    const g = ctx.createLinearGradient(sweep - 160, 0, sweep + 160, 0);
    g.addColorStop(0, 'rgba(255, 220, 150, 0)');
    g.addColorStop(0.5, 'rgba(255, 220, 150, 0.35)');
    g.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(sweep - 160, 0, 320, STAGE.height);
  }
  ctx.save();
  ctx.translate(-slide * W, 0);
  ctx.fillStyle = 'rgba(30, 12, 6, 0.78)';
  ctx.fillRect(0, 250, W, 150);
  ctx.fillStyle = '#ffb04a';
  ctx.fillRect(0, 250, W, 5);
  ctx.fillRect(0, 395, W, 5);
  outlined(ctx, `STAGE ${banner.stage + 1} - ${stage.name}`, W / 2, 330, 58, '#fff1c4', '#5a1a06');
  ctx.fillStyle = '#ffe9c8';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(stage.tagline, W / 2, 372);
  ctx.restore();
}

/** SPOTTED! / CORNERED! / FOUND YOU! while the farmer's alert lasts. */
export function drawAlertCallout(ctx, farmer) {
  if (farmer.alert <= 0) return;
  const t = 1.4 - farmer.alert;
  const pop = t < 0.15 ? 0.6 + (t / 0.15) * 0.5 : 1.1 - Math.min(0.1, (t - 0.15) * 0.4);
  ctx.save();
  ctx.translate(W / 2, 236);
  ctx.rotate(-0.04);
  ctx.scale(pop, pop);
  outlined(ctx, farmer.alertText, 0, 0, 92, '#ff3b2f', '#fff3c4');
  ctx.restore();
}
