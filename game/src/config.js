// Every tuning number of Gobble Getaway in one place. Units are logical pixels and seconds;
// the renderer scales the 1280x720 stage to fit.

export const STAGE = { width: 1280, height: 720, ground: 604 };
export const STEP = 1 / 60; // one fixed simulation step
export const PX_PER_METRE = 40;
export const GOAL_METRES = 1000; // the kitchen's back door, and freedom

export const RUN = {
  acceleration: 7, // px/s gained per second, up to the stage's top speed
  restart: 900, // px/s per s when picking up again after a hide
};

export const TURKEY = {
  x: 380,
  width: 74,
  height: 84,
  duckHeight: 46,
  jumpSpeed: 980,
  flapSpeed: 760,
  gravity: 2700,
  floatGravity: 1700, // while jump is held: a higher hop
  lives: 3,
  maxLives: 4,
  invulnerable: 1.4, // s of flicker after a hit
};

// Gaps are in metres behind Tom.
export const FARMER = {
  startGap: 11,
  maxGap: 14,
  recover: 0.16, // m/s Tom pulls away while running clean
  hitGain: 3.5, // m he gains per hit
  cornGain: 0.7, // m a corn cob buys
  drawScale: 18, // screen px per metre of gap
  cornerGap: 3.2, // under this he lunges to corner Tom
  cornerTime: 2.2, // s a corner lasts...
  cornerClose: 1.1, // ...closing this many m/s
  grabGap: 0.5, // he grabs a feather here, then is shaken off to grabReset
  grabReset: 6,
  stumble: 3.5, // m lost when a corner fails
  cornerCooldown: 5,
};

export const HIDE = {
  searchTime: 4.6, // s he searches before giving up
  baseRise: 0.05, // suspicion per s while hidden...
  beamRise: 0.55, // ...plus this while the lantern is on the hide
  closeStart: 0.5, // starting suspicion when he was right behind
  giveUpGap: 14,
  sneakyScore: 300,
  foundGap: 3.0, // he finds Tom right on top of him, cornering
  beamHalf: 70, // px, the beam's half-width on the ground
};

// Biscuit the bloodhound (hound.js) and the corn decoy.
export const HOUND = {
  sniffRise: 0.32, // suspicion per s while his nose is on the hide
  scentRange: 46, // px from nose to hide that counts as the scent
  sniffSpeed: 150,
  weave: 1.6, // his zig-zag: speed and width
  weaveWidth: 70,
  decoyCost: 5, // corn per decoy
  decoyTime: 3.2, // s he spends eating it
  dashSpeed: 520,
};

// Pepper: a turbo gobble, faster and untouchable.
export const POWERUP = { turboTime: 2.6, turboSpeed: 1.35, turboGap: 2.5 };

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
