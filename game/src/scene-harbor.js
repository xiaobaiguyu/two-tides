// scene-harbor.js — Scene 1, "Harbor Dawn". The gentle opener: big shapes,
// warm dawn light, seven differences drawn from a pool of fourteen.
import { PANEL_W, PANEL_H, rng, skyGrad, rr, circle, ellipse, poly, line, glow, cloud, sparkle, cat, bunting, text, grain, vignette } from './paint.js';

export const harbor = {
  id: 'harbor',
  name: 'Harbor Dawn',
  tagline: 'The fleet is waking up. One of these mornings is lying.',
  seconds: 150,
  pick: 7,
  diffs: [
    { id: 'sun-rays', x: 468, y: 86, r: 42, label: 'the sun lost its rays' },
    { id: 'lighthouse-stripes', x: 78, y: 182, r: 44, label: 'the lighthouse changed its stripes' },
    { id: 'gull-extra', x: 318, y: 62, r: 26, label: 'an extra gull joined the sky' },
    { id: 'sail-color', x: 392, y: 290, r: 40, label: 'the big sail changed colour' },
    { id: 'cat-gone', x: 150, y: 422, r: 30, label: 'the pier cat wandered off' },
    { id: 'sign-arrow', x: 498, y: 396, r: 32, label: 'the signpost points the other way' },
    { id: 'window-lit', x: 262, y: 226, r: 24, label: 'someone woke up — a window lit' },
    { id: 'buoy-color', x: 508, y: 344, r: 24, label: 'the buoy was repainted' },
    { id: 'flag-missing', x: 455, y: 398, r: 26, label: 'a bunting flag went missing' },
    { id: 'crate-count', x: 92, y: 402, r: 30, label: 'a crate vanished from the stack' },
    { id: 'mast-flag', x: 392, y: 236, r: 22, label: 'the mast flag changed colour' },
    { id: 'cloud-gone', x: 168, y: 58, r: 30, label: 'a small cloud drifted away' },
    { id: 'lamp-dark', x: 78, y: 104, r: 24, label: 'the lighthouse lamp went dark' },
    { id: 'oar-gone', x: 186, y: 328, r: 28, label: 'the rowboat lost an oar' },
  ],
  paint(ctx, changed, t) {
    const has = (id) => changed.has(id);
    // --- sky ---
    skyGrad(ctx, 0, 0, PANEL_W, 268, [[0, '#7fb2e5'], [0.45, '#c9b8e8'], [0.78, '#f6c99b'], [1, '#ffd9a8']]);
    // sun with optional rays
    glow(ctx, 468, 86, 92, '#ffdf9e', 0.55);
    if (!has('sun-rays')) {
      ctx.save();
      ctx.translate(468, 86);
      ctx.rotate(t * 0.02);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        poly(ctx, [[36, -5], [52, 0], [36, 5]], 'rgba(255,196,96,0.85)');
      }
      ctx.restore();
    }
    circle(ctx, 468, 86, 30, '#ffd76a');
    circle(ctx, 468, 86, 24, '#ffe89a');
    cloud(ctx, 300, 52, 0.9, 'rgba(255,244,230,0.9)');
    cloud(ctx, 92, 40, 0.7, 'rgba(255,240,226,0.8)');
    if (!has('cloud-gone')) cloud(ctx, 168, 58, 0.62, 'rgba(255,248,238,0.95)');
    cloud(ctx, 520, 150, 0.8, 'rgba(255,238,222,0.75)');
    // gulls
    const gull = (x, y, s, flap) => {
      ctx.beginPath();
      ctx.moveTo(x - 11 * s, y + Math.sin(flap) * 3 * s);
      ctx.quadraticCurveTo(x - 4 * s, y - 5 * s, x, y);
      ctx.quadraticCurveTo(x + 4 * s, y - 5 * s, x + 11 * s, y + Math.sin(flap + 0.6) * 3 * s);
      ctx.strokeStyle = '#3d4a6b';
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    };
    gull(238, 84, 1, t * 3);
    gull(272, 102, 0.8, t * 3 + 1.4);
    gull(352, 96, 0.9, t * 3 + 2.6);
    if (has('gull-extra')) gull(318, 62, 0.95, t * 3 + 0.7);
    // --- headland + shore houses ---
    poly(ctx, [[0, 268], [0, 224], [120, 200], [300, 214], [470, 226], [576, 240], [576, 268]], '#8d7bb8');
    poly(ctx, [[0, 268], [0, 240], [180, 228], [420, 238], [576, 250], [576, 268]], '#6f5da3');
    const house = (x, y, w, h, wall, roof, litWindows) => {
      ctx.fillStyle = wall;
      ctx.fillRect(x, y, w, h);
      poly(ctx, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - h * 0.62]], roof);
      ctx.fillStyle = '#4a3a5e';
      ctx.fillRect(x + w / 2 - 6, y + h - 20, 12, 20);
      for (let i = 0; i < 2; i++) {
        const wx = x + 8 + i * (w - 24);
        const lit = litWindows.includes(i);
        ctx.fillStyle = lit ? '#ffd76a' : '#3c4470';
        ctx.fillRect(wx, y + 10, 11, 13);
        ctx.strokeStyle = 'rgba(40,32,70,0.6)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(wx, y + 10, 11, 13);
      }
    };
    house(150, 216, 56, 48, '#f2e3c9', '#c65b4e', [0]);
    house(216, 208, 62, 56, '#e8d7f2', '#7a5ba6', has('window-lit') ? [0, 1] : [0]);
    house(290, 220, 50, 44, '#f6e8d8', '#4e7fa6', [1]);
    house(348, 226, 44, 38, '#efe0ea', '#b85c7a', []);
    // chimney smoke
    const smoke = (x, y) => {
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.14 + i / 3) % 1;
        ellipse(ctx, x + p * 16, y - p * 30, 5 + p * 7, 4 + p * 5, `rgba(255,250,244,${0.55 * (1 - p)})`);
      }
    };
    smoke(238, 172);
    smoke(368, 202);
    // --- lighthouse ---
    poly(ctx, [[34, 268], [52, 238], [104, 238], [126, 268]], '#5d5480');
    poly(ctx, [[48, 268], [62, 246], [98, 246], [112, 268]], '#6f6396');
    const stripe = has('lighthouse-stripes') ? '#2e8f86' : '#d94f3d';
    for (let i = 0; i < 5; i++) {
      const yTop = 128 + i * 22;
      const wTop = 17 + i * 2.4;
      const wBot = 17 + (i + 1) * 2.4;
      poly(ctx, [[78 - wTop, yTop], [78 + wTop, yTop], [78 + wBot, yTop + 22], [78 - wBot, yTop + 22]],
        i % 2 === 0 ? '#fdf6ec' : stripe);
    }
    ctx.fillStyle = '#3c3358';
    ctx.fillRect(58, 120, 40, 8);
    ctx.fillRect(64, 98, 28, 22);
    if (has('lamp-dark')) {
      ctx.fillStyle = '#2c3550';
      ctx.fillRect(68, 102, 20, 14);
    } else {
      glow(ctx, 78, 109, 44, '#ffe9a8', 0.6);
      ctx.fillStyle = '#ffe89a';
      ctx.fillRect(68, 102, 20, 14);
      poly(ctx, [[88, 104], [168, 88], [168, 128], [88, 114]], 'rgba(255,232,160,0.20)');
    }
    poly(ctx, [[60, 98], [96, 98], [78, 80]], '#3c3358');
    ctx.fillStyle = '#4a3a5e';
    ctx.fillRect(72, 224, 12, 20);
    circle(ctx, 78, 196, 5, '#3c4470');
    // --- sea ---
    skyGrad(ctx, 0, 268, PANEL_W, 118, [[0, '#5ba8c4'], [0.5, '#3f8fb4'], [1, '#2f7396']]);
    const rand = rng(41);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const x = rand() * PANEL_W;
      const y = 276 + rand() * 100;
      const w = 8 + rand() * 20;
      const drift = Math.sin(t * 1.4 + i * 1.7) * 3;
      ctx.globalAlpha = 0.16 + rand() * 0.4;
      ctx.beginPath();
      ctx.moveTo(x + drift, y);
      ctx.lineTo(x + drift + w, y);
      ctx.stroke();
    }
    ctx.restore();
    // sun glitter path
    const rand2 = rng(97);
    for (let i = 0; i < 26; i++) {
      const y = 272 + i * 4.2;
      const w = 14 + i * 2.4 + rand2() * 16;
      const x = 468 - w / 2 + (rand2() - 0.5) * 26 + Math.sin(t * 2 + i) * 3;
      ctx.save();
      ctx.globalAlpha = 0.5 - i * 0.013;
      ctx.fillStyle = '#ffd98a';
      rr(ctx, x, y, w, 2.6, 1.3);
      ctx.fill();
      ctx.restore();
    }
    // --- big sailboat ---
    const bob = Math.sin(t * 1.3) * 2.5;
    ctx.save();
    ctx.translate(392, bob);
    line(ctx, 0, 232, 0, 318, '#5a4030', 4);
    const sail = has('sail-color') ? '#f08a6b' : '#fdf3dd';
    poly(ctx, [[4, 240], [4, 312], [52, 312]], sail);
    poly(ctx, [[-4, 252], [-4, 312], [-38, 312]], has('sail-color') ? '#f6a58c' : '#f3e3c2');
    poly(ctx, [[0, 232], [26, 238], [0, 246]], has('mast-flag') ? '#2e8f86' : '#d94f3d');
    poly(ctx, [[-56, 316], [60, 316], [42, 338], [-38, 338]], '#8c4a3a');
    ctx.fillStyle = '#a85a44';
    ctx.fillRect(-56, 312, 116, 7);
    circle(ctx, -24, 326, 5, '#fdf3dd');
    circle(ctx, 0, 326, 5, '#fdf3dd');
    circle(ctx, 24, 326, 5, '#fdf3dd');
    ctx.restore();
    ellipse(ctx, 392, 346 + bob * 0.4, 58, 6, 'rgba(20,60,90,0.35)');
    // --- rowboat ---
    ctx.save();
    ctx.translate(186, Math.sin(t * 1.6 + 2) * 2);
    poly(ctx, [[-40, 330], [40, 330], [28, 346], [-28, 346]], '#4e7fa6');
    ctx.fillStyle = '#6395ba';
    ctx.fillRect(-40, 326, 80, 6);
    ctx.fillStyle = '#e8dcc4';
    ctx.fillRect(-16, 320, 32, 6);
    line(ctx, 6, 324, 34, 306, '#8a6a48', 3.4);
    ellipse(ctx, 37, 303, 7, 3.4, '#a87f52', -0.7);
    if (!has('oar-gone')) {
      line(ctx, -6, 324, -34, 308, '#8a6a48', 3.4);
      ellipse(ctx, -37, 305, 7, 3.4, '#a87f52', 0.7);
    }
    ctx.restore();
    // --- buoy ---
    const buoyBob = Math.sin(t * 2 + 1) * 3;
    ellipse(ctx, 508, 356 + buoyBob * 0.3, 20, 4, 'rgba(20,60,90,0.35)');
    poly(ctx, [[494, 352 + buoyBob], [522, 352 + buoyBob], [514, 332 + buoyBob], [502, 332 + buoyBob]],
      has('buoy-color') ? '#f2c14e' : '#d94f3d');
    ctx.fillStyle = '#fdf6ec';
    ctx.fillRect(497, 340 + buoyBob, 22, 6);
    circle(ctx, 508, 328 + buoyBob, 4.5, '#3c3358');
    // --- pier ---
    skyGrad(ctx, 0, 386, PANEL_W, PANEL_H - 386, [[0, '#9a7350'], [1, '#7a583c']]);
    ctx.save();
    ctx.strokeStyle = 'rgba(60,40,24,0.45)';
    ctx.lineWidth = 2;
    for (let x = 24; x < PANEL_W; x += 48) line(ctx, x, 388, x - 6, PANEL_H, 'rgba(60,40,24,0.4)', 2);
    line(ctx, 0, 388, PANEL_W, 388, 'rgba(255,230,190,0.5)', 3);
    ctx.restore();
    for (const px of [40, 210, 380, 540]) {
      ctx.fillStyle = '#6b4c32';
      ctx.fillRect(px, 372, 10, 30);
      circle(ctx, px + 5, 372, 6, '#7d5a3c');
    }
    bunting(ctx, 45, 376, 215, 376, ['#d94f3d', '#f2c14e', '#2e8f86', '#f6e8d8'], 8);
    bunting(ctx, 385, 376, 545, 376, ['#2e8f86', '#f6e8d8', '#d94f3d', '#f2c14e'], 8, has('flag-missing') ? 3 : -1);
    // crates + barrels
    const crate = (x, y, s) => {
      ctx.fillStyle = '#c99a68';
      ctx.fillRect(x, y, s, s);
      ctx.strokeStyle = 'rgba(70,44,22,0.95)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
      line(ctx, x + 2, y + 2, x + s - 2, y + s - 2, 'rgba(90,60,34,0.75)', 2.6);
      line(ctx, x + s - 2, y + 2, x + 2, y + s - 2, 'rgba(90,60,34,0.75)', 2.6);
      ctx.fillStyle = 'rgba(255,240,210,0.5)';
      ctx.fillRect(x + 3, y + 3, s - 6, 5);
    };
    crate(66, 404, 44);
    crate(114, 418, 34);
    if (!has('crate-count')) crate(78, 366, 38);
    const barrel = (x, y) => {
      ellipse(ctx, x, y, 15, 19, '#8c5a3a');
      ctx.save();
      ctx.strokeStyle = 'rgba(50,32,18,0.7)';
      ctx.lineWidth = 2.6;
      for (const dy of [-11, 0, 11]) {
        ctx.beginPath();
        ctx.ellipse(x, y + dy, 15 - Math.abs(dy) * 0.22, 4.4, 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
      ellipse(ctx, x, y - 18, 12, 4, '#a87148');
    };
    barrel(252, 428);
    barrel(284, 434);
    // coiled rope + bucket
    ctx.save();
    ctx.strokeStyle = '#d9c49a';
    ctx.lineWidth = 3.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(336, 440, 20 - i * 5, 7 - i * 1.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    poly(ctx, [[418, 424], [442, 424], [438, 448], [422, 448]], '#7a8ba6');
    ellipse(ctx, 430, 424, 12, 3.6, '#93a5bf');
    // cat on the pier
    if (!has('cat-gone')) cat(ctx, 150, 446, 1.05, '#33304e');
    // signpost
    ctx.fillStyle = '#6b4c32';
    ctx.fillRect(494, 392, 8, 62);
    const dir = has('sign-arrow') ? -1 : 1;
    ctx.save();
    ctx.translate(498, 398);
    ctx.scale(dir, 1);
    poly(ctx, [[-6, -11], [40, -11], [52, 0], [40, 11], [-6, 11]], '#fdf3dd');
    ctx.strokeStyle = 'rgba(90,60,34,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    text(ctx, 'FISH →', 498 + dir * 16, 399, 12, '#6b4c32', { weight: 800 });
    ctx.save();
    ctx.translate(498, 426);
    ctx.scale(-dir, 1);
    poly(ctx, [[-6, -10], [34, -10], [45, 0], [34, 10], [-6, 10]], '#cfe3d8');
    ctx.strokeStyle = 'rgba(60,80,70,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    text(ctx, '← BOATS', 498 - dir * 12, 427, 11, '#3f5a4c', { weight: 800 });
    // lantern post
    line(ctx, 24, 386, 24, 452, '#3c3358', 5);
    glow(ctx, 24, 378, 30, '#ffdf9e', 0.4);
    circle(ctx, 24, 378, 8, '#ffe89a');
    poly(ctx, [[12, 372], [36, 372], [24, 360]], '#3c3358');
    sparkle(ctx, 430, 130, 7, '#fff3d0', 0.8);
    sparkle(ctx, 120, 140, 5, '#fff3d0', 0.6);
    grain(ctx, 7, PANEL_W, PANEL_H, 0.045);
    vignette(ctx, PANEL_W, PANEL_H, 0.16);
  },
};
