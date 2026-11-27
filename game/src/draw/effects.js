// Paints the particle effects: tumbling feathers, dust puffs, corn sparkles, oven steam,
// confetti for an escape and floating pop-up text.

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
    } else if (p.kind === 'dust') {
      ctx.fillStyle = 'rgba(214, 178, 132, 0.8)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.4 - fade * 0.4), 0, Math.PI * 2);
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
