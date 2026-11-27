// The cast, drawn with canvas paths: Tom the runaway turkey, Farmer Bramble, the hot ovens,
// the thrown carving knives and the corn cobs. No image files; every shape is code.

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Tom, facing right, feet at (x + 37, footY). `pose` carries runPhase, ducking, airborne, panic. */
export function drawTurkey(ctx, x, footY, pose, time) {
  const cx = x + 37;
  const squash = pose.squash || 0;
  ctx.save();
  ctx.translate(cx, footY);
  const sy = (pose.ducking ? 0.62 : 1) * (1 - squash * 0.5);
  ctx.scale(1 + squash * 0.3, sy);

  // Shadow is drawn by the caller on the ground; legs first.
  const swing = pose.airborne ? 0.5 : Math.sin(pose.runPhase * 1.0);
  ctx.strokeStyle = '#e08a1e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const a = pose.airborne ? side * 0.35 + 0.3 : swing * side * 0.75;
    const kx = Math.sin(a) * 14;
    ctx.beginPath();
    ctx.moveTo(-2 + side * 4, -30);
    ctx.lineTo(kx, -14);
    ctx.lineTo(kx + Math.sin(a) * 10 + 4, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(kx + Math.sin(a) * 10 + 4, 0);
    ctx.lineTo(kx + Math.sin(a) * 10 + 14, 1);
    ctx.stroke();
  }

  // Tail fan: three bands of feathers spread behind.
  const fanX = -20;
  const fanY = -50;
  const flare = 1 + Math.sin(time * 9) * 0.03;
  const bands = [
    { r: 60, colours: ['#6b3a1c', '#8a4b22'] },
    { r: 48, colours: ['#c0662b', '#d9822f'] },
    { r: 36, colours: ['#e8a33d', '#f2c25a'] },
  ];
  for (const band of bands) {
    const n = 9;
    for (let i = 0; i < n; i += 1) {
      const a0 = Math.PI * 0.55 + (i / n) * Math.PI * 0.95;
      const a1 = a0 + (Math.PI * 0.95) / n;
      ctx.beginPath();
      ctx.moveTo(fanX, fanY);
      ctx.arc(fanX, fanY, band.r * flare, a0 + 0.03, a1 - 0.03);
      ctx.closePath();
      ctx.fillStyle = band.colours[i % 2];
      ctx.fill();
    }
  }
  // White tips on the outer feathers.
  ctx.strokeStyle = '#f7ead2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(fanX, fanY, 58 * flare, Math.PI * 0.57, Math.PI * 1.48);
  ctx.stroke();

  // Body.
  const body = ctx.createRadialGradient(-4, -50, 6, 0, -42, 34);
  body.addColorStop(0, '#9a5a2e');
  body.addColorStop(1, '#5a2f16');
  ctx.beginPath();
  ctx.ellipse(0, -42, 32, 27, -0.15, 0, TAU);
  ctx.fillStyle = body;
  ctx.fill();
  // Breast feathers.
  ctx.fillStyle = '#7a4120';
  for (let i = 0; i < 4; i += 1) ellipse(ctx, 14 - i * 3, -48 + i * 8, 9, 5, i % 2 ? '#6e3a1c' : '#82462a');

  // Wing: flaps hard in the air, tucks while running.
  const flap = pose.airborne ? Math.sin(time * 30) * 0.9 : Math.sin(pose.runPhase) * 0.15;
  ctx.save();
  ctx.translate(-6, -46);
  ctx.rotate(-0.3 - flap * 0.6);
  ctx.beginPath();
  ctx.ellipse(-6, 0, 22, 12, 0, 0, TAU);
  ctx.fillStyle = '#4a2512';
  ctx.fill();
  ctx.strokeStyle = '#c0662b';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-20 + i * 8, 4);
    ctx.lineTo(-24 + i * 8, 12);
    ctx.stroke();
  }
  ctx.restore();

  // Neck and head, bobbing with the stride.
  const bob = pose.airborne ? -3 : Math.abs(Math.sin(pose.runPhase)) * -4;
  ctx.strokeStyle = '#a8c8e8';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(18, -56);
  ctx.quadraticCurveTo(30, -66, 28, -76 + bob);
  ctx.stroke();
  ellipse(ctx, 30, -80 + bob, 13, 12, '#b9d6f0');
  // Snood over the beak and wattle under it.
  ctx.fillStyle = '#e0303a';
  ctx.beginPath();
  ctx.moveTo(36, -88 + bob);
  ctx.quadraticCurveTo(48, -84 + bob, 44, -70 + bob);
  ctx.quadraticCurveTo(40, -78 + bob, 36, -84 + bob);
  ctx.fill();
  ellipse(ctx, 32, -65 + bob, 6, 9, '#d8262f');
  // Beak.
  ctx.fillStyle = '#f5b82e';
  ctx.beginPath();
  ctx.moveTo(40, -82 + bob);
  ctx.lineTo(53, -78 + bob);
  ctx.lineTo(40, -74 + bob);
  ctx.fill();
  // Eye: wide with panic.
  ellipse(ctx, 32, -85 + bob, 6, 6.5, '#ffffff');
  ellipse(ctx, 34, -85 + bob, 3, 3.4, '#14161c');
  ellipse(ctx, 35, -86.5 + bob, 1, 1, '#ffffff');
  ctx.strokeStyle = '#2a3140';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(25, -95 + bob);
  ctx.lineTo(38, -92 + bob);
  ctx.stroke();
  if (pose.panic) {
    // A sweat drop flying off.
    const d = (time * 2.2) % 1;
    ctx.fillStyle = 'rgba(140, 210, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(14 - d * 20, -96 + bob - d * 10, 4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Farmer Bramble, running right, feet at (x, footY). `reach` 0..1 stretches his grab. */
export function drawFarmer(ctx, x, footY, phase, reach = 0) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(1.12, 1.12);
  const swing = Math.sin(phase);
  ctx.lineCap = 'round';
  // Legs in blue overalls, brown boots.
  for (const side of [-1, 1]) {
    const a = swing * side * 0.7;
    const fx = Math.sin(a) * 34;
    ctx.strokeStyle = '#2f5fa8';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(side * 6, -70);
    ctx.lineTo(fx * 0.6, -36);
    ctx.lineTo(fx, -10);
    ctx.stroke();
    ctx.fillStyle = '#4b2e1a';
    roundRect(ctx, fx - 10, -14, 30, 14, 5);
    ctx.fill();
  }
  // Torso: plaid shirt under overalls.
  ctx.fillStyle = '#c5352f';
  roundRect(ctx, -26, -132, 52, 66, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 10, 10, 0.45)';
  ctx.lineWidth = 3;
  for (let i = -20; i <= 20; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, -130);
    ctx.lineTo(i, -68);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-24, -120 - i);
    ctx.lineTo(24, -120 - i);
    ctx.stroke();
  }
  ctx.fillStyle = '#3568b8';
  roundRect(ctx, -22, -104, 44, 42, 8);
  ctx.fill();
  ctx.fillRect(-18, -128, 7, 26);
  ctx.fillRect(11, -128, 7, 26);
  ellipse(ctx, -14, -104, 3.5, 3.5, '#f2c25a');
  ellipse(ctx, 14, -104, 3.5, 3.5, '#f2c25a');
  // Back arm pumping, front arm reaching with the carving fork.
  ctx.strokeStyle = '#c5352f';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-18, -120);
  ctx.lineTo(-34 - swing * 10, -96);
  ctx.stroke();
  const armA = -0.25 - reach * 0.35 + swing * 0.12;
  const ax = 20 + Math.cos(armA) * 52;
  const ay = -118 + Math.sin(armA) * 52;
  ctx.beginPath();
  ctx.moveTo(18, -120);
  ctx.lineTo(ax, ay);
  ctx.stroke();
  ellipse(ctx, ax, ay, 9, 9, '#f0b98c');
  // Giant carving fork.
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(armA - 0.4);
  ctx.fillStyle = '#5a3418';
  roundRect(ctx, -6, -5, 34, 10, 4);
  ctx.fill();
  ctx.strokeStyle = '#d7dde6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(44, 0);
  ctx.moveTo(44, -8);
  ctx.lineTo(44, 8);
  ctx.moveTo(44, -8);
  ctx.lineTo(66, -8);
  ctx.moveTo(44, 8);
  ctx.lineTo(66, 8);
  ctx.stroke();
  ctx.restore();
  // Head: red face, grey beard, angry brows, shouting mouth.
  ellipse(ctx, 4, -150, 22, 22, '#f0b98c');
  ellipse(ctx, 2, -138, 20, 12, '#cfcfd4');
  ctx.fillStyle = '#5b1c1c';
  ctx.beginPath();
  ctx.ellipse(10, -138, 8, 6 + Math.abs(swing) * 2, 0, 0, TAU);
  ctx.fill();
  ellipse(ctx, 16, -144, 5, 4, '#e98a6e');
  ellipse(ctx, 10, -156, 3, 3.4, '#1d1d24');
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(2, -166);
  ctx.lineTo(18, -160);
  ctx.stroke();
  // Straw hat.
  ctx.fillStyle = '#e6c25e';
  ctx.beginPath();
  ctx.ellipse(2, -168, 38, 8, -0.05, 0, TAU);
  ctx.fill();
  roundRect(ctx, -18, -192, 38, 26, 10);
  ctx.fill();
  ctx.fillStyle = '#b5342f';
  ctx.fillRect(-18, -174, 38, 6);
  ctx.restore();
}

/** A hot oven blocking the path, door glowing, flames licking. */
export function drawOven(ctx, h, time) {
  const { x, y, w, hgt = h.h } = { x: h.x, y: h.y, w: h.w, hgt: h.h };
  // Heat shimmer.
  ctx.strokeStyle = 'rgba(255, 190, 120, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    const sx = x + 24 + i * 30;
    for (let k = 0; k <= 6; k += 1) {
      const yy = y - 8 - k * 8;
      const xx = sx + Math.sin(time * 8 + k + i) * 5;
      if (k === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }
  const enamel = ctx.createLinearGradient(x, y, x + w, y);
  enamel.addColorStop(0, '#a8322a');
  enamel.addColorStop(0.5, '#d9493a');
  enamel.addColorStop(1, '#8e271f');
  ctx.fillStyle = enamel;
  roundRect(ctx, x, y + 8, w, hgt - 8, 10);
  ctx.fill();
  ctx.fillStyle = '#2c2f38';
  roundRect(ctx, x - 4, y, w + 8, 14, 5);
  ctx.fill();
  // Knobs.
  for (let i = 0; i < 4; i += 1) ellipse(ctx, x + 20 + i * 24, y + 24, 6, 6, '#f2e6cf');
  // Door window, glowing.
  const glow = 0.75 + Math.sin(time * 12) * 0.12;
  const inner = ctx.createRadialGradient(x + w / 2, y + 66, 4, x + w / 2, y + 66, 46);
  inner.addColorStop(0, `rgba(255, 238, 140, ${glow})`);
  inner.addColorStop(0.6, 'rgba(255, 128, 32, 0.95)');
  inner.addColorStop(1, 'rgba(120, 30, 10, 1)');
  ctx.fillStyle = '#1b1c22';
  roundRect(ctx, x + 12, y + 38, w - 24, hgt - 50, 8);
  ctx.fill();
  ctx.fillStyle = inner;
  roundRect(ctx, x + 18, y + 44, w - 36, hgt - 62, 6);
  ctx.fill();
  // Flames.
  ctx.fillStyle = 'rgba(255, 220, 90, 0.9)';
  for (let i = 0; i < 4; i += 1) {
    const fx = x + 28 + i * 18;
    const fh = 14 + Math.sin(time * 15 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(fx - 7, y + hgt - 18);
    ctx.quadraticCurveTo(fx, y + hgt - 18 - fh * 2, fx + 7, y + hgt - 18);
    ctx.fill();
  }
  ctx.fillStyle = '#e9e2d4';
  roundRect(ctx, x + 26, y + 32, w - 52, 5, 2);
  ctx.fill();
  // "HOT" plate.
  ctx.fillStyle = '#ffd35c';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT', x + w / 2, y + 12);
}

/** A carving knife thrown point-first at the turkey, spinning a little, with speed lines. */
export function drawKnife(ctx, h, time) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(h.x + h.w + 10 + i * 6, cy - 8 + i * 8);
    ctx.lineTo(h.x + h.w + 50 + i * 14, cy - 8 + i * 8);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 20) * 0.06);
  const blade = ctx.createLinearGradient(0, -12, 0, 12);
  blade.addColorStop(0, '#ffffff');
  blade.addColorStop(0.5, '#c3cbd6');
  blade.addColorStop(1, '#7d8796');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-h.w / 2, 4);
  ctx.quadraticCurveTo(-h.w / 2 + 30, -14, 18, -12);
  ctx.lineTo(18, 10);
  ctx.lineTo(-h.w / 2 + 20, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#59606c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#6a3b1a';
  roundRect(ctx, 18, -9, h.w / 2 - 16, 18, 6);
  ctx.fill();
  ellipse(ctx, 30, 0, 2.5, 2.5, '#e8d3a0');
  ellipse(ctx, 42, 0, 2.5, 2.5, '#e8d3a0');
  ctx.restore();
}

/** A corn cob floating and glowing: a treat that buys distance from the farmer. */
export function drawCorn(ctx, h, time) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2 + Math.sin(time * 5 + h.bob) * 5;
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 40);
  halo.addColorStop(0, 'rgba(255, 230, 120, 0.55)');
  halo.addColorStop(1, 'rgba(255, 230, 120, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - 40, cy - 40, 80, 80);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.35);
  ellipse(ctx, 0, 0, 11, 21, '#f6c431');
  ctx.fillStyle = '#ffe27a';
  for (let r = -16; r <= 14; r += 6) for (let c = -6; c <= 6; c += 6) ellipse(ctx, c, r, 2.4, 2.2, '#ffe27a');
  ctx.fillStyle = '#5aa845';
  ctx.beginPath();
  ctx.moveTo(-10, 12);
  ctx.quadraticCurveTo(-18, -6, -4, -18);
  ctx.quadraticCurveTo(-8, 4, 0, 22);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, 12);
  ctx.quadraticCurveTo(18, -4, 6, -16);
  ctx.quadraticCurveTo(8, 6, 0, 22);
  ctx.fill();
  ctx.restore();
}
