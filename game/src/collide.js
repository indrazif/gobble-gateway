// Box overlap tests between the turkey and the hazards. Hitboxes are trimmed a little inside
// the drawings, so a graze that looks like a miss is a miss.

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** The turkey's body box, trimmed; shorter while ducking. */
export function turkeyBox(turkey, x, width) {
  const h = turkey.height;
  return { x: x + 12, y: turkey.y - h + 8, w: width - 24, h: h - 10 };
}

/** A hazard's box, trimmed by kind: the knife's thin blade, the oven's body under its knobs. */
export function hazardBox(hazard) {
  if (hazard.kind === 'knife') return { x: hazard.x + 6, y: hazard.y + 6, w: hazard.w - 12, h: hazard.h - 12 };
  if (hazard.kind === 'oven') return { x: hazard.x + 8, y: hazard.y + 10, w: hazard.w - 16, h: hazard.h - 10 };
  if (hazard.kind === 'pot') return { x: hazard.x + 10, y: hazard.y + 14, w: hazard.w - 20, h: hazard.h - 14 };
  if (hazard.kind === 'pumpkin') return { x: hazard.x + 8, y: hazard.y + 8, w: hazard.w - 16, h: hazard.h - 8 };
  if (hazard.kind === 'cleaver') return { x: hazard.x + 10, y: hazard.y + 8, w: hazard.w - 20, h: hazard.h - 16 };
  if (hazard.kind === 'feather' || hazard.kind === 'pepper') return { x: hazard.x - 8, y: hazard.y - 8, w: hazard.w + 16, h: hazard.h + 16 };
  return { x: hazard.x, y: hazard.y, w: hazard.w, h: hazard.h };
}

/** Distance in pixels between two boxes (0 when they touch). */
export function gapBetween(a, b) {
  const dx = Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w));
  const dy = Math.max(0, b.y - (a.y + a.h), a.y - (b.y + b.h));
  return Math.hypot(dx, dy);
}
