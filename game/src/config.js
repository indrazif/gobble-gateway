// Every tuning number of Gobble Getaway in one place: the stage size, the turkey's legs and
// wings, the farmer's chase, the hazards and how a run is scored. Units are logical pixels and
// seconds; the renderer scales the 1280x720 stage to fit the window.

export const STAGE = { width: 1280, height: 720, ground: 604 };

/** One fixed simulation step: the world always advances 1/60 s at a time. */
export const STEP = 1 / 60;

/** Logical pixels scrolled per metre run. */
export const PX_PER_METRE = 40;

/** The edge of Whisperwood Forest: reach it and the turkey is free. */
export const GOAL_METRES = 1000;

export const RUN = {
  startSpeed: 400,
  topSpeed: 660,
  /** Speed gained per second of running (px/s per s), until topSpeed. */
  acceleration: 6,
};

export const TURKEY = {
  x: 380,
  width: 74,
  height: 84,
  duckHeight: 46,
  jumpSpeed: 980,
  flapSpeed: 760,
  gravity: 2700,
  /** Holding jump lightens gravity for a higher hop. */
  floatGravity: 1700,
  lives: 3,
  /** Seconds of flicker after a hit, when nothing can hurt the turkey. */
  invulnerable: 1.4,
};

export const FARMER = {
  /** How far behind the farmer starts, in metres. */
  startGap: 13,
  maxGap: 14,
  /** Metres the turkey pulls away each second while running clean. */
  recover: 0.12,
  /** Metres the farmer gains each time the turkey is hit. */
  hitGain: 4,
  /** Metres a corn cob's sugar rush buys. */
  cornGain: 0.6,
  /** Screen pixels per metre of gap, for drawing him. */
  drawScale: 18,
};

export const HAZARD = {
  oven: { width: 112, height: 104 },
  knife: { width: 118, height: 26, speed: 380 },
  corn: { width: 30, height: 46 },
  /** Seconds between spawns, at the start and at top speed. */
  gapStart: 1.35,
  gapEnd: 0.78,
};

export const SCORE = { perMetre: 10, corn: 75, nearMiss: 25 };

export const BEST_KEY = 'gobble-getaway.best';
