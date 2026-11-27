// Every tuning number of Gobble Getaway in one place: the stage size, the turkey's legs and
// wings, the farmer's chase and search, hiding, power-ups, the hazards and how a run is
// scored. Units are logical pixels and seconds; the renderer scales the 1280x720 stage to fit.

export const STAGE = { width: 1280, height: 720, ground: 604 };

/** One fixed simulation step: the world always advances 1/60 s at a time. */
export const STEP = 1 / 60;

/** Logical pixels scrolled per metre run. */
export const PX_PER_METRE = 40;

/** The back door of the kitchen: run through it and the turkey is free in Whisperwood. */
export const GOAL_METRES = 1000;

export const RUN = {
  /** Speed gained per second of running (px/s per s), until the stage's top speed. */
  acceleration: 7,
  /** How fast the run picks up again after leaving a hiding place (px/s per s). */
  restart: 900,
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
  maxLives: 4,
  /** Seconds of flicker after a hit, when nothing can hurt the turkey. */
  invulnerable: 1.4,
};

export const FARMER = {
  /** How far behind the farmer starts, in metres. */
  startGap: 11,
  maxGap: 14,
  /** Metres the turkey pulls away each second while running clean. */
  recover: 0.16,
  /** Metres the farmer gains each time the turkey is hit. */
  hitGain: 3.5,
  /** Metres a corn cob's sugar rush buys. */
  cornGain: 0.7,
  /** Screen pixels per metre of gap, for drawing him. */
  drawScale: 18,
  /** Under this gap he stops chasing and lunges to corner the turkey. */
  cornerGap: 3.2,
  /** Seconds a corner lasts, and metres per second he closes during it. */
  cornerTime: 2.2,
  cornerClose: 1.1,
  /** At this gap during a corner he grabs: a feather lost and he is shaken off to grabReset. */
  grabGap: 0.5,
  grabReset: 6,
  /** Metres he loses when a corner fails (he trips over his own boots). */
  stumble: 3.5,
  /** Seconds before he may corner again. */
  cornerCooldown: 5,
};

export const HIDE = {
  /** Seconds the farmer searches before he gives up. */
  searchTime: 4.6,
  /** Suspicion gained per second while hidden, and extra while the lantern is on the hide. */
  baseRise: 0.05,
  beamRise: 0.55,
  /** Suspicion a hide starts at when the farmer was right behind (scaled by closeness). */
  closeStart: 0.5,
  /** Gap he is left at, and score earned, when the search fails. */
  giveUpGap: 14,
  sneakyScore: 300,
  /** Gap he is at when he finds the turkey: right on top of it, cornering. */
  foundGap: 3.0,
  /** Half-width of the lantern beam where it meets the ground, in pixels. */
  beamHalf: 70,
};

export const POWERUP = {
  /** Pepper: a turbo gobble, faster and untouchable for this long. */
  turboTime: 2.6,
  turboSpeed: 1.35,
  turboGap: 2.5,
};

export const HAZARD = {
  oven: { width: 112, height: 104 },
  pot: { width: 92, height: 70 },
  pumpkin: { width: 56, height: 52, speed: 260 },
  knife: { width: 118, height: 26, speed: 380 },
  cleaver: { width: 96, height: 44, speed: 470 },
  corn: { width: 30, height: 46 },
  feather: { width: 36, height: 50 },
  pepper: { width: 34, height: 46 },
  hay: { width: 132, height: 92 },
  barrel: { width: 92, height: 110 },
  cupboard: { width: 118, height: 150 },
};

export const SCORE = { perMetre: 10, corn: 75, nearMiss: 25, feather: 200, pepper: 150, maxCombo: 5, comboTime: 4 };

export const BEST_KEY = 'gobble-getaway.best';
