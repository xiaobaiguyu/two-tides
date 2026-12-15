// paint.js — flat-illustration primitives shared by every scene.
// Each scene paints into a 576x468 panel. The same paint function draws the
// left ("original") and right ("impostor") panels; the impostor is handed a
// Set of changed element ids, and elements whose id is in the set draw their
// altered form. Everything else — seeded decoration, animation phase — is
// identical, so the only differences on screen are the designed ones.

export const PANEL_W = 576;
export const PANEL_H = 468;

/** Deterministic RNG (mulberry32) so decoration lands identically on both panels. */
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Vertical linear gradient fill over a rect. stops: [[offset, color], ...] */
export function skyGrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Rounded rectangle path (no fill/stroke — caller decides). */
export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

/** Soft radial glow (lamps, moon, windows). */
export function glow(ctx, x, y, r, color, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** A puffy cloud from overlapping ellipses. */
export function cloud(ctx, x, y, s, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, 34 * s, 15 * s, color);
  ellipse(ctx, x - 24 * s, y + 4 * s, 24 * s, 11 * s, color);
  ellipse(ctx, x + 26 * s, y + 4 * s, 26 * s, 12 * s, color);
  ellipse(ctx, x + 2 * s, y - 9 * s, 22 * s, 13 * s, color);
  ctx.restore();
}

/** Four-point sparkle star. */
export function sparkle(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  poly(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
             [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], color);
  ctx.restore();
}

/** Scattered stars in a band, seeded so both panels match. */
export function starField(ctx, seed, count, x, y, w, h, color = '#ffffff') {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const sx = x + rand() * w;
    const sy = y + rand() * h;
    const r = 0.8 + rand() * 1.7;
    ctx.save();
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, sx, sy, r, color);
    ctx.restore();
  }
}

/** Crescent or full moon with a soft halo. phase 0..1 (1 = full). */
export function moon(ctx, x, y, r, phase = 1, color = '#f7ead2') {
  glow(ctx, x, y, r * 3.2, '#ffe9b8', 0.30);
  circle(ctx, x, y, r, color);
  if (phase < 1) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    const off = (1 - phase) * r * 1.7;
    circle(ctx, x + off, y - r * 0.18, r * 0.92, 'rgba(20,18,48,0.92)');
    ctx.restore();
  } else {
    circle(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, 'rgba(210,190,150,0.55)');
    circle(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, 'rgba(210,190,150,0.5)');
    circle(ctx, x + r * 0.45, y - r * 0.4, r * 0.09, 'rgba(210,190,150,0.45)');
  }
}

/** Pine tree: trunk + three stacked triangles with a snow option. */
export function pine(ctx, x, y, s, color, snow = false) {
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(x - 3 * s, y - 12 * s, 6 * s, 12 * s);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s;
    const top = y - (34 + i * 20) * s;
    poly(ctx, [[x - w, y - (10 + i * 18) * s], [x + w, y - (10 + i * 18) * s], [x, top]], color);
    if (snow) {
      poly(ctx, [[x - w * 0.45, top + 13 * s], [x + w * 0.45, top + 13 * s], [x, top]], 'rgba(240,248,255,0.85)');
    }
  }
}

/** Sitting cat silhouette with tail; flip mirrors it, tailUp changes the tail. */
export function cat(ctx, x, y, s, color, { flip = 1, tailUp = true, eyes = '#ffd76a' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  // tail
  ctx.beginPath();
  if (tailUp) {
    ctx.moveTo(-13, -4);
    ctx.quadraticCurveTo(-26, -16, -20, -34);
  } else {
    ctx.moveTo(-13, -3);
    ctx.quadraticCurveTo(-30, -2, -34, -10);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ellipse(ctx, 0, -13, 15, 14, color);          // body
  circle(ctx, 7, -30, 10.5, color);              // head
  poly(ctx, [[-1, -37], [1, -47], [6, -39]], color);   // ear L
  poly(ctx, [[9, -39], [15, -47], [16, -36]], color);  // ear R
  ellipse(ctx, 11, -3, 9, 4.5, color);           // front paws
  if (eyes) {
    circle(ctx, 4.5, -31, 1.7, eyes);
    circle(ctx, 11.5, -31, 1.7, eyes);
  }
  ctx.restore();
}

/** String of bunting flags along a sagging line. skip removes one flag index. */
export function bunting(ctx, x1, y1, x2, y2, colors, count = 9, skip = -1, swap = -1) {
  const sag = 26;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.strokeStyle = 'rgba(30,26,52,0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / count;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    let c = colors[i % colors.length];
    if (i === swap) c = colors[(i + 2) % colors.length];
    poly(ctx, [[px - 8, py], [px + 8, py], [px, py + 17]], c);
  }
}

/** Hanging paper lantern with ribs and a tassel. */
export function lantern(ctx, x, y, r, color, lit = true) {
  if (lit) glow(ctx, x, y, r * 2.6, '#ffb45e', 0.32);
  line(ctx, x, y - r - 12, x, y - r + 2, 'rgba(25,22,45,0.8)', 1.6);
  ellipse(ctx, x, y, r * 0.82, r, color);
  ctx.save();
  ctx.strokeStyle = 'rgba(120,40,30,0.35)';
  ctx.lineWidth = 1.2;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 0.82 + 1, r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#8c3b2e';
  ctx.fillRect(x - r * 0.34, y - r - 3, r * 0.68, 5);
  ctx.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 5);
  line(ctx, x, y + r + 3, x, y + r + 13, '#d94f3d', 2.4);
  circle(ctx, x, y + r + 15, 2.6, '#d94f3d');
}

/** Centered text with a chosen font stack; returns nothing. */
export function text(ctx, str, x, y, size, color, { weight = 700, align = 'center', font = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif', spacing = 0 } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Deterministic film grain over a panel, identical on both sides. */
export function grain(ctx, seed, w, h, alpha = 0.05) {
  const rand = rng(seed);
  ctx.save();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 420; i++) {
    ctx.globalAlpha = rand() * alpha;
    ctx.fillRect(rand() * w, rand() * h, 1.4, 1.4);
  }
  ctx.restore();
}

/** Vignette to seat the illustration in its frame. */
export function vignette(ctx, w, h, strength = 0.20) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(8,6,24,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
