// The scenery: each stage in view is drawn clipped to its own strip (its edge sits at a known
// metre mark), with a doorway framing each boundary.

import { GOAL_METRES, STAGE } from '../config.js';
import { STAGES, forEachStageStrip, stageEdgeX, stageLength } from '../stages.js';
import { drawBarnBackdrop } from './barn.js';
import { drawFarmBackdrop } from './farm.js';
import { drawBackDoor, drawKitchenBackdrop } from './kitchen.js';

const W = STAGE.width;
const G = STAGE.ground;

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
  ctx.fillStyle = '#f2e3cf';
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
  forEachStageStrip(state.metres, 1, (i, id, left, right) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, 0, right - left, STAGE.height);
    ctx.clip();
    paintStage(ctx, i, state);
    ctx.restore();
  });
  for (let i = 1; i < STAGES.length; i += 1) {
    const x = stageEdgeX(i, state.metres);
    if (x > -60 && x < W + 120) doorway(ctx, i, x);
  }
  if (state.stage === STAGES.length - 1) drawBackDoor(ctx, state.metres, state.time);
}
