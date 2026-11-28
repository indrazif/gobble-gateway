// Hiding places (hay, barrel, cupboard, with Tom peeking out when inside), the boiling pot,
// rolling pumpkin, spinning cleaver, and the feather and pepper pickups.

const TAU = Math.PI * 2;

function prompt(ctx, x, y, time) {
  const bob = Math.sin(time * 6) * 4;
  ctx.fillStyle = 'rgba(20, 10, 30, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x - 62, y - 40 + bob, 124, 34, 10);
  ctx.fill();
  ctx.strokeStyle = '#9fe8ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#9fe8ff';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('E: HIDE!', x, y - 16 + bob);
}

/** Tom peeking out of a hiding place: pale-blue head, red snood, wide eyes, beak (`size` scales it). */
function peek(ctx, x, y, time, scared, size = 1) {
  const blink = Math.floor(time * 1.3) % 5 === 0 && (time * 1.3) % 1 < 0.15;
  const look = Math.sin(time * 1.7) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.translate(-x, -y);
  ctx.strokeStyle = '#2a1206';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 26, 22, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#b9d6f0';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 26, 22, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e0303a';
  ctx.beginPath();
  ctx.ellipse(x + 10, y + 26, 7, 11, 0, 0, TAU);
  ctx.fill();
  for (const dx of [-11, 11]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x + dx, y, 9, blink ? 1.5 : scared ? 11 : 9, 0, 0, TAU);
    ctx.fill();
    if (!blink) {
      ctx.fillStyle = '#14161c';
      ctx.beginPath();
      ctx.arc(x + dx + look, y + 1, 4.2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#f5b82e';
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 12);
  ctx.lineTo(x + 6, y + 12);
  ctx.lineTo(x, y + 22);
  ctx.fill();
  ctx.restore();
}

/** Tom's tail fan sticking up behind the hiding place: the giveaway. */
function tailPoke(ctx, x, y, time, size = 1) {
  const flare = (1 + Math.sin(time * 3) * 0.04) * size;
  const bands = [[64, '#6b3a1c', '#8a4b22'], [50, '#c0662b', '#d9822f'], [37, '#e8a33d', '#f2c25a']];
  for (const [r, a, b] of bands) {
    for (let i = 0; i < 9; i += 1) {
      const a0 = Math.PI * 1.05 + (i / 9) * Math.PI * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r * flare, a0 + 0.03, a0 + Math.PI * 0.1 - 0.03);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? a : b;
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#f7ead2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 62 * flare, Math.PI * 1.07, Math.PI * 1.93);
  ctx.stroke();
}

function hay(ctx, h) {
  const { x, y, w, h: hh } = h;
  ctx.fillStyle = '#c8902e';
  ctx.beginPath();
  ctx.moveTo(x, y + hh);
  ctx.quadraticCurveTo(x - 6, y + 20, x + w * 0.3, y + 6);
  ctx.quadraticCurveTo(x + w * 0.5, y - 14, x + w * 0.72, y + 4);
  ctx.quadraticCurveTo(x + w + 8, y + 22, x + w, y + hh);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2d16b';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 16; i += 1) {
    const sx = x + 10 + ((i * 37) % (w - 20));
    const sy = y + 18 + ((i * 23) % (hh - 26));
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 14 * (i % 2 ? 1 : -1), sy - 10);
    ctx.stroke();
  }
}

function barrel(ctx, h) {
  const { x, y, w, h: hh } = h;
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#5a2e14');
  g.addColorStop(0.5, '#a0602e');
  g.addColorStop(1, '#5a2e14');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.quadraticCurveTo(x - 6, y + hh / 2, x + 8, y + hh);
  ctx.lineTo(x + w - 8, y + hh);
  ctx.quadraticCurveTo(x + w + 6, y + hh / 2, x + w - 8, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3a40';
  for (const fy of [0.18, 0.78]) ctx.fillRect(x - 2, y + hh * fy, w + 4, 8);
  ctx.fillStyle = '#2a160a';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 4, w / 2 - 8, 9, 0, 0, TAU);
  ctx.fill();
}

function cupboard(ctx, h, open) {
  const { x, y, w, h: hh } = h;
  ctx.fillStyle = '#7a4a2a';
  ctx.fillRect(x, y, w, hh);
  ctx.fillStyle = '#e9e2d4';
  ctx.fillRect(x - 6, y - 10, w + 12, 12);
  ctx.strokeStyle = '#4a2a14';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 8, y + 10, w / 2 - 12, hh - 20);
  ctx.strokeRect(x + w / 2 + 4, y + 10, w / 2 - 12, hh - 20);
  ctx.fillStyle = '#f2c25a';
  ctx.beginPath();
  ctx.arc(x + w / 2 - 10, y + hh / 2, 4, 0, TAU);
  ctx.arc(x + w / 2 + 10, y + hh / 2, 4, 0, TAU);
  ctx.fill();
  if (open) {
    ctx.fillStyle = '#1a0e08';
    ctx.fillRect(x + w / 2 - 6, y + 30, 12, hh - 50);
  }
}

/**
 * A hiding place; with `occupant` true Tom is inside, peeking. `promptOnly` paints just the
 * "E: HIDE!" prompt over it (the renderer draws that above the outlined cast).
 */
export function drawHideSpot(ctx, h, time, occupant, showPrompt, scared, promptOnly = false) {
  if (promptOnly) {
    prompt(ctx, h.x + h.w / 2, h.y - 14, time);
    return;
  }
  if (h.kind === 'hay') {
    if (occupant) tailPoke(ctx, h.x + h.w * 0.7, h.y + 30, time, 1.25);
    hay(ctx, h);
    if (occupant) peek(ctx, h.x + h.w * 0.56, h.y + 8, time, scared, 1.4);
  } else if (h.kind === 'barrel') {
    barrel(ctx, h);
    if (occupant) {
      tailPoke(ctx, h.x + h.w / 2 + 14, h.y + 10, time);
      peek(ctx, h.x + h.w / 2, h.y - 8, time, scared);
    }
  } else {
    cupboard(ctx, h, occupant);
    if (occupant) peek(ctx, h.x + h.w / 2 + 1, h.y + 56, time, scared);
  }
  if (occupant) hushTag(ctx, h.x + h.w / 2, h.y - (h.kind === 'cupboard' ? 40 : 66), time, scared);
  if (showPrompt) prompt(ctx, h.x + h.w / 2, h.y - 14, time);
}

/** "SHHH..." floating over the spot Tom is hiding in; it shakes while the lantern is on him. */
function hushTag(ctx, x, y, time, scared) {
  const bob = Math.sin(time * 3) * 4;
  const shake = scared ? Math.sin(time * 40) * 2 : 0;
  ctx.save();
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#2a1206';
  ctx.strokeText('SHHH...', x + shake, y + bob);
  ctx.fillStyle = scared ? '#ffe36a' : '#fff4d6';
  ctx.fillText('SHHH...', x + shake, y + bob);
  ctx.restore();
}

export function drawPot(ctx, h, time) {
  const { x, y, w, h: hh } = h;
  ctx.fillStyle = '#2c2f38';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 14, w - 8, hh - 14, 12);
  ctx.fill();
  ctx.fillStyle = '#4a4f5c';
  ctx.fillRect(x, y + 10, w, 10);
  ctx.fillRect(x - 10, y + 24, 14, 8);
  ctx.fillRect(x + w - 4, y + 24, 14, 8);
  ctx.fillStyle = '#ffb04a';
  for (let i = 0; i < 4; i += 1) {
    const bx = x + 18 + i * 18;
    const r = 6 + Math.sin(time * 14 + i * 2) * 3;
    ctx.beginPath();
    ctx.arc(bx, y + 10 - r * 0.4, r, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#ff5a3c';
  ctx.font = '900 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BOILING', x + w / 2, y + hh - 14);
}

export function drawPumpkin(ctx, h) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-(h.spin || 0));
  ctx.fillStyle = '#ff8a1e';
  ctx.beginPath();
  ctx.arc(0, 0, h.w / 2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c05a10';
  ctx.lineWidth = 3;
  for (const r of [0.35, 0.7]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, (h.w / 2) * r, h.w / 2, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f7a2c';
  ctx.fillRect(-4, -h.w / 2 - 8, 8, 12);
  ctx.restore();
}

export function drawCleaver(ctx, h) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-(h.spin || 0));
  const blade = ctx.createLinearGradient(-30, -20, 30, 20);
  blade.addColorStop(0, '#ffffff');
  blade.addColorStop(1, '#8a94a4');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.roundRect(-34, -20, 50, 40, 4);
  ctx.fill();
  ctx.fillStyle = '#5a6270';
  ctx.beginPath();
  ctx.arc(-22, -10, 4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#4a2a14';
  ctx.beginPath();
  ctx.roundRect(14, -6, 34, 12, 5);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0.3, 1.4);
  ctx.stroke();
}

function glow(ctx, cx, cy, colour) {
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 46, cy - 46, 92, 92);
}

export function drawFeatherPickup(ctx, h, time) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2 + Math.sin(time * 4 + h.bob) * 6;
  glow(ctx, cx, cy, 'rgba(255, 236, 140, 0.75)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.4 + Math.sin(time * 3) * 0.15);
  const g = ctx.createLinearGradient(0, -24, 0, 24);
  g.addColorStop(0, '#fff7c4');
  g.addColorStop(0.5, '#ffd35c');
  g.addColorStop(1, '#c08a1e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 24, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8a5a10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, 30);
  ctx.stroke();
  ctx.restore();
}

export function drawPepperPickup(ctx, h, time) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2 + Math.sin(time * 4 + h.bob) * 6;
  glow(ctx, cx, cy, 'rgba(255, 120, 60, 0.7)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.5 + Math.sin(time * 5) * 0.1);
  ctx.fillStyle = '#e0261e';
  ctx.beginPath();
  ctx.moveTo(-8, -16);
  ctx.quadraticCurveTo(14, -14, 6, 10);
  ctx.quadraticCurveTo(0, 24, -4, 26);
  ctx.quadraticCurveTo(-14, 6, -8, -16);
  ctx.fill();
  ctx.fillStyle = '#3f8a2c';
  ctx.fillRect(-6, -24, 6, 10);
  ctx.restore();
}
