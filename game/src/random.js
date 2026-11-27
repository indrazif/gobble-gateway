// A small seeded random source (mulberry32), so ?seed=N replays the same farm, hazards and
// screenshots every time.

export function createRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    /** A float in [min, max). */
    range(min, max) {
      return min + (max - min) * next();
    },
    /** True with probability p. */
    chance(p) {
      return next() < p;
    },
    /** One item of an array. */
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
  };
}
