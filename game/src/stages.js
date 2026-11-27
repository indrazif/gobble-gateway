// The three stages of the escape, from the farmyard to the kitchen. Each stage sets how fast
// the run goes, how tightly hazards are packed, which hazards and hiding places appear, and
// what the farmer shouts. stageAt() maps the metres run to the current stage.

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
    tagline: 'Dark in here. Hide in the hay when his lantern comes.',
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
