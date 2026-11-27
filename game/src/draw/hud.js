// The heads-up display during a run: score and corn on the left, the run to Whisperwood as a
// progress bar in the middle, tail-feather lives on the right, and the farmer's distance as a
// warning meter that turns red as he closes in.

import { FARMER, GOAL_METRES, STAGE, TURKEY } from '../config.js';

const W = STAGE.width;

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(22, 14, 38, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** One tail feather: a full life, or a grey outline once lost. */
function feather(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 20, 0, 0, Math.PI * 2);
  if (full) {
    const g = ctx.createLinearGradient(0, -20, 0, 20);
    g.addColorStop(0, '#f7ead2');
    g.addColorStop(0.25, '#e8a33d');
    g.addColorStop(0.7, '#c0662b');
    g.addColorStop(1, '#6b3a1c');
    ctx.fillStyle = g;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.strokeStyle = full ? '#4a2512' : 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 24);
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, state, muted) {
  ctx.textBaseline = 'alphabetic';
  // Score.
  panel(ctx, 20, 18, 250, 86);
  ctx.fillStyle = '#ffd35c';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 38, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 38px system-ui, sans-serif';
  ctx.fillText(String(Math.floor(state.score)).padStart(5, '0'), 38, 86);
  ctx.fillStyle = '#ffe27a';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`corn ${state.corn}`, 254, 44);

  // Distance to freedom.
  const bx = 330;
  const bw = 600;
  panel(ctx, bx - 20, 18, bw + 40, 86);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(state.metres)} m`, bx, 52);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fe0a8';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(`FREEDOM at ${GOAL_METRES} m`, bx + bw, 50);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.roundRect(bx, 66, bw, 18, 9);
  ctx.fill();
  const p = Math.min(1, state.metres / GOAL_METRES);
  const fill = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  fill.addColorStop(0, '#ff9a4a');
  fill.addColorStop(1, '#7ee081');
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(bx, 66, Math.max(18, bw * p), 18, 9);
  ctx.fill();
  // Little turkey head on the bar, a tree at the end.
  ctx.fillStyle = '#b9d6f0';
  ctx.beginPath();
  ctx.arc(bx + bw * p, 75, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0303a';
  ctx.beginPath();
  ctx.arc(bx + bw * p + 6, 80, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f6b45';
  ctx.beginPath();
  ctx.moveTo(bx + bw + 4, 92);
  ctx.lineTo(bx + bw + 16, 58);
  ctx.lineTo(bx + bw + 28, 92);
  ctx.fill();

  // Lives as tail feathers.
  panel(ctx, W - 290, 18, 270, 86);
  ctx.fillStyle = '#ffd35c';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', W - 272, 44);
  for (let i = 0; i < TURKEY.lives; i += 1) feather(ctx, W - 250 + i * 40, 76, i < state.lives);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'M: sound off' : 'M: mute', W - 36, 44);

  // The farmer's distance.
  const danger = 1 - Math.min(1, state.gap / FARMER.maxGap);
  panel(ctx, 20, 118, 330, 46);
  ctx.textAlign = 'left';
  ctx.fillStyle = danger > 0.6 ? '#ff6a5a' : danger > 0.3 ? '#ffb35c' : '#ffe27a';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(`FARMER ${state.gap.toFixed(1)} m BEHIND`, 38, 148);
  if (danger > 0.55 && Math.floor(state.time * 6) % 2 === 0) {
    ctx.fillStyle = '#ff4f4f';
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillText('!!', 318, 148);
  }
}
