// Paints the particles (see particles.js) and the speed streaks of a fast run.

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const fade = 1 - p.age / p.life;
    ctx.globalAlpha = Math.max(0, Math.min(1, fade * (p.kind === 'text' ? 1.6 : 1)));
    if (p.kind === 'feather' || p.kind === 'confetti') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      if (p.kind === 'feather') ctx.ellipse(0, 0, p.size * 0.35, p.size, 0, 0, Math.PI * 2);
      else ctx.rect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'straw') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.colour;
      ctx.fillRect(-p.size / 2, -1.5, p.size, 3);
      ctx.restore();
    } else if (p.kind === 'flame') {
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
      g.addColorStop(0, 'rgba(255, 245, 160, 0.95)');
      g.addColorStop(0.5, 'rgba(255, 140, 40, 0.8)');
      g.addColorStop(1, 'rgba(220, 40, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'dust') {
      ctx.fillStyle = 'rgba(214, 178, 132, 0.8)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.4 - fade * 0.4), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'kernel') {
      ctx.fillStyle = '#ffd35c';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = '#fff3a0';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'steam') {
      ctx.fillStyle = 'rgba(255, 245, 235, 0.35)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'text') {
      ctx.font = `900 ${p.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(30, 10, 20, 0.85)';
      ctx.strokeText(p.text, p.x + 40, p.y);
      ctx.fillStyle = p.colour;
      ctx.fillText(p.text, p.x + 40, p.y);
    }
  }
  ctx.globalAlpha = 1;
}

/** Speed streaks rushing past while Tom is really moving: faster runs, more and longer lines. */
export function drawSpeedLines(ctx, state) {
  const over = state.speed - 480;
  if (over <= 0 || state.turkey.hidden) return;
  const strength = Math.min(1, over / 200);
  ctx.strokeStyle = `rgba(255, 248, 230, ${0.34 * strength})`;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i += 1) {
    const s = Math.sin(i * 91.7) * 43758.5453;
    const r = s - Math.floor(s);
    const y = 150 + ((i * 53) % 420);
    const len = 60 + r * 120 * strength;
    const x = 1280 - (((state.scroll * (1.6 + r) + i * 397) % 1600) + 1600) % 1600;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
}
