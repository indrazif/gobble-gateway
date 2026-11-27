// Short-lived cosmetic effects (feathers, dust, sparkles, steam, straw, kernels, flames,
// pop-ups). They never touch the rules but use the world's seeded random, so shots replay.

const MAX_PARTICLES = 420;

export function createParticles(random) {
  const list = [];

  function add(particle) {
    if (list.length >= MAX_PARTICLES) list.shift();
    list.push(particle);
  }

  return {
    list,
    clear() {
      list.length = 0;
    },
    feathers(x, y, count) {
      const colours = ['#8a4b22', '#c0662b', '#e8a33d', '#6b3a1c', '#f2d16b', '#b23a2a'];
      for (let i = 0; i < count; i += 1) {
        add({ kind: 'feather', x, y, vx: random.range(-320, 260), vy: random.range(-520, -120), life: random.range(1, 1.8), age: 0, spin: random.range(-9, 9), angle: random.range(0, 6.28), size: random.range(10, 18), colour: random.pick(colours) });
      }
    },
    dust(x, y, count, scroll) {
      for (let i = 0; i < count; i += 1) {
        add({ kind: 'dust', x: x + random.range(-10, 10), y: y - random.range(0, 6), vx: -scroll * random.range(0.2, 0.5), vy: random.range(-80, -20), life: random.range(0.35, 0.6), age: 0, size: random.range(6, 13) });
      }
    },
    sparkle(x, y) {
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * Math.PI * 2;
        add({ kind: 'spark', x, y, vx: Math.cos(a) * random.range(120, 260), vy: Math.sin(a) * random.range(120, 260), life: 0.5, age: 0, size: random.range(3, 6) });
      }
    },
    steam(x, y) {
      add({ kind: 'steam', x: x + random.range(-30, 30), y, vx: random.range(-20, 20), vy: random.range(-90, -50), life: random.range(0.8, 1.3), age: 0, size: random.range(10, 18) });
    },
    /** A puff of straw or splinters when Tom dives into or bursts out of a hiding place. */
    straw(x, y, colour) {
      for (let i = 0; i < 18; i += 1) {
        add({ kind: 'straw', x: x + random.range(-30, 30), y: y + random.range(-20, 20), vx: random.range(-240, 240), vy: random.range(-420, -80), life: random.range(0.6, 1.1), age: 0, spin: random.range(-10, 10), angle: random.range(0, 6.28), size: random.range(8, 16), colour });
      }
    },
    /** Turbo flames trailing behind a pepper-powered turkey. */
    flame(x, y) {
      add({ kind: 'flame', x: x + random.range(-6, 6), y: y + random.range(-18, 18), vx: random.range(-420, -260), vy: random.range(-40, 40), life: random.range(0.25, 0.45), age: 0, size: random.range(9, 16) });
    },
    /** A handful of corn kernels flicked in an arc from (x, y) to land near targetX: the decoy. */
    cobs(x, y, targetX) {
      for (let i = 0; i < 12; i += 1) {
        const flight = random.range(0.55, 0.75);
        add({ kind: 'kernel', x, y, vx: (targetX - x) / flight + random.range(-40, 40), vy: random.range(-620, -480), life: flight + 0.6, age: 0, size: random.range(4, 6), floor: 604 - random.range(0, 6) });
      }
    },
    popup(x, y, text, colour) {
      add({ kind: 'text', x, y, vx: 0, vy: -70, life: 1, age: 0, size: 30, text, colour });
    },
    confetti(count) {
      const colours = ['#ffd35c', '#ff7a3d', '#ff4f6d', '#7ee081', '#5cc8ff', '#c38bff'];
      for (let i = 0; i < count; i += 1) {
        add({ kind: 'confetti', x: random.range(0, 1280), y: random.range(-300, 0), vx: random.range(-60, 60), vy: random.range(120, 260), life: 6, age: 0, spin: random.range(-8, 8), angle: random.range(0, 6.28), size: random.range(8, 14), colour: random.pick(colours) });
      }
    },
    step(dt, scroll) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.life) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'feather' || p.kind === 'straw') {
          p.vy = Math.min(p.vy + 700 * dt, 90);
          p.vx *= 1 - 1.5 * dt;
          p.x -= scroll * 0.4 * dt;
          p.angle += p.spin * dt;
        } else if (p.kind === 'confetti') {
          p.angle += p.spin * dt;
          p.x += Math.sin(p.age * 3 + p.spin) * 40 * dt;
        } else if (p.kind === 'spark') {
          p.vx *= 1 - 3 * dt;
          p.vy *= 1 - 3 * dt;
        } else if (p.kind === 'kernel') {
          p.x -= scroll * dt;
          p.vy += 1500 * dt;
          if (p.y > p.floor) {
            p.y = p.floor;
            p.vy = 0;
            p.vx = 0;
          }
        } else if (p.kind === 'steam') {
          p.x -= scroll * dt;
          p.size += 18 * dt;
        }
      }
    },
  };
}
