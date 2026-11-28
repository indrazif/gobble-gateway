// The HUD, kept thin so the chase owns the frame: score and combo, the three-stage route bar,
// tail-feather lives; while Tom hides, the suspicion meter with Biscuit's scent warning.

import { GOAL_METRES, HOUND, STAGE, TURKEY } from '../config.js';
import { MODE_SEARCH } from '../farmer-ai.js';
import { STAGES } from '../stages.js';

const W = STAGE.width;

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(22, 14, 38, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
}

/** One tail feather: a full life, or a faint outline once lost. */
function feather(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 19, 0, 0, Math.PI * 2);
  if (full) {
    const g = ctx.createLinearGradient(0, -19, 0, 19);
    g.addColorStop(0, '#f7ead2');
    g.addColorStop(0.3, '#e8a33d');
    g.addColorStop(1, '#6b3a1c');
    ctx.fillStyle = g;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function text(ctx, s, x, y, size, colour, align = 'left') {
  ctx.textAlign = align;
  ctx.fillStyle = colour;
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.fillText(s, x, y);
}

function scorePanel(ctx, state) {
  panel(ctx, 16, 12, 220, 56);
  text(ctx, String(Math.floor(state.score)).padStart(5, '0'), 32, 54, 36, '#ffffff');
  if (state.combo > 1) text(ctx, `x${state.combo}`, 222, 54, 28, '#7ee0ff', 'right');
}

function routePanel(ctx, state) {
  const bx = 300;
  const bw = 600;
  panel(ctx, bx - 18, 12, bw + 50, 56);
  text(ctx, `${state.stage + 1}/3 ${STAGES[state.stage].short}`, bx, 40, 22, '#ffffff');
  text(ctx, `${Math.floor(state.metres)} m`, bx + bw, 40, 22, '#9fe0a8', 'right');
  // Three coloured segments, one per stage, and Tom's head where he is.
  const colours = ['#7cc85c', '#d9a441', '#e05a3a'];
  for (let i = 0; i < STAGES.length; i += 1) {
    const a = bx + (STAGES[i].from / GOAL_METRES) * bw;
    const b = bx + ((STAGES[i + 1]?.from ?? GOAL_METRES) / GOAL_METRES) * bw;
    ctx.fillStyle = i <= state.stage ? colours[i] : 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.roundRect(a + 2, 50, b - a - 4, 10, 5);
    ctx.fill();
  }
  const p = bx + bw * Math.min(1, state.metres / GOAL_METRES);
  ctx.fillStyle = '#b9d6f0';
  ctx.beginPath();
  ctx.arc(p, 55, 9, 0, Math.PI * 2);
  ctx.fill();
  // The door at the end.
  ctx.fillStyle = '#2f6b45';
  ctx.fillRect(bx + bw + 10, 22, 18, 40);
}

function livesPanel(ctx, state) {
  const slots = Math.max(TURKEY.lives, state.lives);
  const w = 30 + slots * 36;
  panel(ctx, W - 16 - w, 12, w, 56);
  for (let i = 0; i < slots; i += 1) feather(ctx, W - w + 16 + i * 36, 40, i < state.lives);
}

function suspicionMeter(ctx, state) {
  const f = state.farmer;
  const x = W / 2 - 230;
  const y = 80;
  panel(ctx, x, y, 460, 48);
  text(ctx, f.mode === MODE_SEARCH ? 'HIDDEN' : 'HIDDEN?', x + 16, y + 32, 20, '#9fe8ff');
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.roundRect(x + 112, y + 16, 330, 16, 8);
  ctx.fill();
  const g = ctx.createLinearGradient(x + 112, 0, x + 442, 0);
  g.addColorStop(0, '#7ee081');
  g.addColorStop(0.6, '#ffd35c');
  g.addColorStop(1, '#ff3b2f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x + 112, y + 16, Math.max(16, 330 * Math.min(1, f.suspicion)), 16, 8);
  ctx.fill();
  const h = state.hound;
  if (h.onScent) text(ctx, state.corn >= HOUND.decoyCost ? 'C: CORN FOR BISCUIT!' : `DECOY NEEDS ${HOUND.decoyCost} CORN`, W / 2, y + 76, 26, '#ffb03a', 'center');
  else if (h.decoy > 0) text(ctx, 'Biscuit is eating... stay still!', W / 2, y + 74, 20, '#9fe8a8', 'center');
  else text(ctx, 'Hold still... or JUMP out!', W / 2, y + 74, 20, '#fff6e0', 'center');
}

export function drawHud(ctx, state) {
  ctx.textBaseline = 'alphabetic';
  scorePanel(ctx, state);
  routePanel(ctx, state);
  livesPanel(ctx, state);
  if (state.turkey.hidden) suspicionMeter(ctx, state);
  if (state.turkey.turbo > 0) text(ctx, `TURBO ${state.turkey.turbo.toFixed(1)}s`, W - 24, 100, 22, '#ff9a4a', 'right');
}
