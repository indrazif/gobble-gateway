// Paints the scenery for wherever Tom is. Each stage starts at a fixed metre mark, so its left
// edge sits at a known screen x: every stage in view is drawn clipped to its own strip, and a
// doorway (the barn's big sliding door, the farmhouse kitchen door) frames each boundary.

import { GOAL_METRES, PX_PER_METRE, STAGE, TURKEY } from '../config.js';
import { STAGES, stageLength } from '../stages.js';
import { drawBarnBackdrop } from './barn.js';
import { drawFarmBackdrop } from './farm.js';
import { drawBackDoor, drawKitchenBackdrop } from './kitchen.js';

const W = STAGE.width;
const G = STAGE.ground;

function edgeX(stageIndex, metres) {
  return TURKEY.x + (STAGES[stageIndex].from - metres) * PX_PER_METRE;
}

function paintStage(ctx, index, state) {
  const id = STAGES[index].id;
  if (id === 'farm') drawFarmBackdrop(ctx, state.scroll, state.time, Math.min(1, state.metres / stageLength(0, GOAL_METRES)));
  else if (id === 'barn') drawBarnBackdrop(ctx, state.scroll, state.time);
  else drawKitchenBackdrop(ctx, state.scroll, state.time);
}

/** The frame of the door into stage `index`, at screen x. */
function doorway(ctx, index, x) {
  const kitchen = STAGES[index].id === 'kitchen';
  ctx.fillStyle = kitchen ? '#6a3a20' : '#7d1f26';
  ctx.fillRect(x - 34, 0, 34, G);
  ctx.fillStyle = kitchen ? '#8a5432' : '#a8322a';
  ctx.fillRect(x - 46, 0, 12, G);
  ctx.fillStyle = kitchen ? '#f2e3cf' : '#f2e3cf';
  ctx.fillRect(x - 40, 0, 4, G);
  // The sign over the door.
  const label = STAGES[index].short;
  ctx.fillStyle = '#2a1408';
  ctx.beginPath();
  ctx.roundRect(x - 110, 150, 150, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd35c';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x - 35, 182);
}

export function drawBackdrop(ctx, state) {
  for (let i = 0; i < STAGES.length; i += 1) {
    const left = i === 0 ? 0 : Math.max(0, edgeX(i, state.metres));
    const right = i + 1 < STAGES.length ? Math.min(W, edgeX(i + 1, state.metres)) : W;
    if (right <= left || left >= W) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, 0, right - left, STAGE.height);
    ctx.clip();
    paintStage(ctx, i, state);
    ctx.restore();
  }
  for (let i = 1; i < STAGES.length; i += 1) {
    const x = edgeX(i, state.metres);
    if (x > -60 && x < W + 120) doorway(ctx, i, x);
  }
  if (state.stage === STAGES.length - 1) drawBackDoor(ctx, state.metres, state.time);
}
