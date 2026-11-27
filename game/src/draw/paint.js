// Small painting helpers shared by the art files.

/** The offset of a parallax layer that scrolls at `factor` and repeats every `period` px. */
export function wrap(scroll, factor, period) {
  return -(((scroll * factor) % period) + period) % period;
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Starts a new rounded-rectangle path (fill or stroke it after). */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
