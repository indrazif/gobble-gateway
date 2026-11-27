// The HUD: score, combo and corn; the three-stage route bar; tail-feather lives; the farmer's
// distance and mood; and, while Tom hides, the suspicion meter with Biscuit's scent warning.

import { FARMER, GOAL_METRES, HOUND, STAGE, TURKEY } from '../config.js';
import { MODE_CORNER, MODE_GIVEUP, MODE_SEARCH } from '../farmer-ai.js';
import { STAGES } from '../stages.js';

const W = STAGE.width;

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(22, 14, 38, 0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** One tail feather: a full life, or a grey outline once lost. */
function feather(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 22, 0, 0, Math.PI * 2);
  if (full) {
    const g = ctx.createLinearGradient(0, -22, 0, 22);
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
  ctx.moveTo(0, -20);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.restore();
}

function scorePanel(ctx, state) {
  panel(ctx, 20, 16, 270, 92);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd35c';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('SCORE', 38, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText(String(Math.floor(state.score)).padStart(5, '0'), 36, 92);
  ctx.textAlign = 'right';
  if (state.combo > 1) {
    ctx.fillStyle = '#7ee0ff';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText(`x${state.combo}`, 274, 92);
  }
  ctx.fillStyle = '#ffe27a';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(`corn ${state.corn}`, 274, 42);
}

function routePanel(ctx, state) {
  const bx = 340;
  const bw = 560;
  panel(ctx, bx - 22, 16, bw + 44, 92);
  const stage = STAGES[state.stage];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(`STAGE ${state.stage + 1}/3 · ${stage.short}`, bx, 46);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fe0a8';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(state.metres)} / ${GOAL_METRES} m`, bx + bw, 46);
  // Three coloured segments, one per stage.
  const colours = ['#7cc85c', '#d9a441', '#e05a3a'];
  for (let i = 0; i < STAGES.length; i += 1) {
    const a = bx + (STAGES[i].from / GOAL_METRES) * bw;
    const b = bx + ((STAGES[i + 1]?.from ?? GOAL_METRES) / GOAL_METRES) * bw;
    ctx.fillStyle = i <= state.stage ? colours[i] : 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.roundRect(a + 2, 62, b - a - 4, 20, 8);
    ctx.fill();
  }
  const p = Math.min(1, state.metres / GOAL_METRES);
  ctx.fillStyle = 'rgba(20, 10, 30, 0.45)';
  ctx.beginPath();
  ctx.roundRect(bx + bw * p, 62, bw * (1 - p), 20, 8);
  ctx.fill();
  ctx.fillStyle = '#b9d6f0';
  ctx.beginPath();
  ctx.arc(bx + bw * p, 72, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0303a';
  ctx.beginPath();
  ctx.arc(bx + bw * p + 7, 78, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // The door at the end.
  ctx.fillStyle = '#2f6b45';
  ctx.beginPath();
  ctx.moveTo(bx + bw + 4, 96);
  ctx.lineTo(bx + bw + 16, 60);
  ctx.lineTo(bx + bw + 28, 96);
  ctx.fill();
}

function livesPanel(ctx, state, muted) {
  panel(ctx, W - 300, 16, 280, 92);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd35c';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('LIVES', W - 282, 42);
  const slots = Math.max(TURKEY.lives, state.lives);
  for (let i = 0; i < slots; i += 1) feather(ctx, W - 262 + i * 42, 78, i < state.lives);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'M: sound off' : 'M: mute', W - 36, 42);
}

function farmerPanel(ctx, state) {
  const f = state.farmer;
  const danger = 1 - Math.min(1, f.gap / FARMER.maxGap);
  let text = `FARMER ${Math.max(0, f.gap).toFixed(1)} m BEHIND`;
  let colour = danger > 0.6 ? '#ff6a5a' : danger > 0.3 ? '#ffb35c' : '#ffe27a';
  if (f.mode === MODE_CORNER) {
    text = 'FARMER: CORNERING YOU!';
    colour = '#ff4f4f';
  } else if (f.mode === MODE_SEARCH) {
    text = 'FARMER: SEARCHING...';
    colour = '#9fe8ff';
  } else if (f.mode === MODE_GIVEUP) {
    text = 'FARMER: LOST YOU!';
    colour = '#9fe8a8';
  }
  panel(ctx, 20, 118, 360, 48);
  ctx.textAlign = 'left';
  ctx.fillStyle = colour;
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(text, 38, 150);
}

function suspicionMeter(ctx, state) {
  const f = state.farmer;
  const x = W / 2 - 250;
  const y = 128;
  panel(ctx, x, y, 500, 70);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fe8ff';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('HIDDEN · SUSPICION', x + 18, y + 28);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${Math.round(f.suspicion * 100)}%`, x + 482, y + 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.roundRect(x + 18, y + 40, 464, 18, 9);
  ctx.fill();
  const g = ctx.createLinearGradient(x + 18, 0, x + 482, 0);
  g.addColorStop(0, '#7ee081');
  g.addColorStop(0.6, '#ffd35c');
  g.addColorStop(1, '#ff3b2f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x + 18, y + 40, Math.max(18, 464 * Math.min(1, f.suspicion)), 18, 9);
  ctx.fill();
  ctx.textAlign = 'center';
  const h = state.hound;
  if (h.onScent) {
    ctx.fillStyle = '#ffb03a';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillText(state.corn >= HOUND.decoyCost ? `BISCUIT HAS YOUR SCENT! Press C: toss ${HOUND.decoyCost} corn` : `BISCUIT HAS YOUR SCENT! (a decoy needs ${HOUND.decoyCost} corn)`, W / 2, y + 92);
  } else if (h.decoy > 0) {
    ctx.fillStyle = '#9fe8a8';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText('Biscuit is busy with the corn... stay still!', W / 2, y + 92);
  } else {
    ctx.fillStyle = '#fff6e0';
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText('Hold still... or JUMP to burst out!', W / 2, y + 92);
  }
}

export function drawHud(ctx, state, muted) {
  ctx.textBaseline = 'alphabetic';
  scorePanel(ctx, state);
  routePanel(ctx, state);
  livesPanel(ctx, state, muted);
  farmerPanel(ctx, state);
  if (state.turkey.hidden) suspicionMeter(ctx, state);
  if (state.turkey.turbo > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff9a4a';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillText(`TURBO ${state.turkey.turbo.toFixed(1)}s`, W - 24, 148);
  }
}
