// The three stages, farmyard to kitchen: speed, hazard density, which hazards and hiding
// places appear, and what the farmer shouts. stageAt() maps metres to a stage.

import { PX_PER_METRE, STAGE, TURKEY } from './config.js';

export const STAGES = [
  {
    id: 'farm',
    name: 'THE FARMYARD',
    short: 'FARMYARD',
    from: 0,
    startSpeed: 400,
    topSpeed: 500,
    spawnGap: [1.35, 1.1],
    hazards: ['oven', 'knifeLow', 'knifeHigh', 'oven', 'cornRow'],
    hide: 'hay',
    tagline: 'Out of the pen! Leap the ovens he dragged into the yard.',
    shouts: ['Get back here, bird!', 'Dinner is at SIX!', 'Come to Bramble!'],
  },
  {
    id: 'barn',
    name: 'THE BARN',
    short: 'BARN',
    from: 330,
    startSpeed: 470,
    topSpeed: 570,
    spawnGap: [1.15, 0.92],
    hazards: ['oven', 'knifeLow', 'knifeHigh', 'pumpkin', 'pumpkin', 'cornRow', 'knifePair'],
    hide: 'hay',
    tagline: 'Biscuit the hound sniffs out hiders. Toss him corn (C)!',
    shouts: ['I can hear you gobbling...', 'Here, turkey turkey...', 'Nobody leaves my barn!'],
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    short: 'KITCHEN',
    from: 660,
    startSpeed: 540,
    topSpeed: 660,
    spawnGap: [0.98, 0.8],
    hazards: ['oven', 'pot', 'knifeHigh', 'cleaver', 'knifeLow', 'ovenKnife', 'potCleaver'],
    hide: 'cupboard',
    tagline: 'The oven is preheated. The back door is the only way out!',
    shouts: ['The oven is HOT, Tom!', 'Hold STILL!', 'Gravy is ready!'],
  },
];

export function stageIndexAt(metres) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (metres >= STAGES[i].from) index = i;
  return index;
}

export function stageAt(metres) {
  return STAGES[stageIndexAt(metres)];
}

/** Metres from the start of a stage to the start of the next one (or the goal). */
export function stageLength(index, goal) {
  const next = STAGES[index + 1];
  return (next ? next.from : goal) - STAGES[index].from;
}

/** Screen x where stage `index` begins, for a layer scrolling at `factor` (1 = the floor). */
export function stageEdgeX(index, metres, factor = 1) {
  return TURKEY.x + (STAGES[index].from - metres) * PX_PER_METRE * factor;
}

/** Calls paint(index, id, left, right) for each stage strip on screen, left to right. */
export function forEachStageStrip(metres, factor, paint) {
  for (let i = 0; i < STAGES.length; i += 1) {
    const left = i === 0 ? 0 : Math.max(0, stageEdgeX(i, metres, factor));
    const right = i + 1 < STAGES.length ? Math.min(STAGE.width, stageEdgeX(i + 1, metres, factor)) : STAGE.width;
    if (right > left) paint(i, STAGES[i].id, left, right);
  }
}
