// scene-market.js — Scene 2, "Night Market". Lantern light, steam and
// repetition: nine differences hide among near-identical goods.
import { PANEL_W, PANEL_H, rng, skyGrad, rr, circle, ellipse, poly, line, glow, cloud, sparkle, starField, moon, cat, lantern, text, grain, vignette } from './paint.js';

export const market = {
  id: 'market',
  name: 'Night Market',
  tagline: 'Lanterns, dumplings, and one stall that is not like the others.',
  seconds: 150,
  pick: 9,
  diffs: [
    { id: 'lantern-color', x: 118, y: 124, r: 34, label: 'a lantern changed colour' },
    { id: 'lantern-dark', x: 452, y: 104, r: 30, label: 'a lantern went dark' },
    { id: 'pears-count', x: 146, y: 374, r: 28, label: 'the pear crate gained a pear' },
    { id: 'awning-stripes', x: 288, y: 236, r: 40, label: 'the awning stripes lean the other way' },
    { id: 'sign-text', x: 288, y: 192, r: 34, label: 'MOON TEA became NOON TEA' },
    { id: 'ticket-missing', x: 404, y: 156, r: 24, label: 'a paper ticket left the string' },
    { id: 'crane-flip', x: 488, y: 302, r: 26, label: 'the paper crane turned around' },
    { id: 'dumpling-extra', x: 232, y: 350, r: 28, label: 'an extra dumpling snuck in' },
    { id: 'cat-collar', x: 510, y: 414, r: 26, label: 'the market cat lost its collar' },
    { id: 'window-lit', x: 66, y: 176, r: 24, label: 'an upstairs window lit up' },
    { id: 'umbrella-color', x: 62, y: 322, r: 32, label: 'the umbrella was repainted' },
    { id: 'bowl-stack', x: 356, y: 368, r: 26, label: 'the bowl stack grew by one' },
    { id: 'moon-phase', x: 504, y: 58, r: 32, label: 'the moon changed phase' },
    { id: 'star-extra', x: 206, y: 66, r: 24, label: 'a new star appeared' },
  ],
  paint(ctx, changed, t) {
    const has = (id) => changed.has(id);
    // --- night sky + rooftops ---
    skyGrad(ctx, 0, 0, PANEL_W, PANEL_H, [[0, '#191436'], [0.55, '#2c2154'], [1, '#3d2a5e']]);
    starField(ctx, 123, 70, 0, 0, PANEL_W, 170);
    if (has('star-extra')) sparkle(ctx, 206, 66, 11, '#ffe9a8');
    sparkle(ctx, 90, 52, 7, '#fff3d0', 0.9);
    sparkle(ctx, 330, 40, 6, '#fff3d0', 0.7);
    moon(ctx, 504, 58, 24, has('moon-phase') ? 0.45 : 1);
    cloud(ctx, 150, 84, 0.8, 'rgba(70,58,120,0.55)');
    cloud(ctx, 400, 70, 0.65, 'rgba(70,58,120,0.45)');
    // rooftops silhouette
    poly(ctx, [[0, 210], [0, 150], [60, 128], [130, 150], [130, 210]], '#241b47');
    poly(ctx, [[446, 210], [446, 142], [512, 120], [576, 144], [576, 210]], '#241b47');
    poly(ctx, [[130, 210], [130, 168], [230, 148], [340, 168], [340, 210]], '#2a2050');
    poly(ctx, [[340, 210], [340, 160], [446, 176], [446, 210]], '#261d4a');
    // upstairs windows
    const win = (x, y, lit) => {
      if (lit) glow(ctx, x + 9, y + 11, 26, '#ffca7a', 0.35);
      ctx.fillStyle = lit ? '#ffd76a' : '#171233';
      ctx.fillRect(x, y, 18, 22);
      ctx.strokeStyle = 'rgba(10,8,30,0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 18, 22);
      line(ctx, x + 9, y, x + 9, y + 22, 'rgba(10,8,30,0.7)', 1.6);
    };
    win(57, 165, has('window-lit'));
    win(92, 172, true);
    win(478, 158, true);
    win(524, 166, false);
    win(180, 178, false);
    win(392, 182, true);
    // --- lantern strings ---
    const stringLights = (x1, y1, x2, y2, bulbs, seed) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 44, x2, y2);
      ctx.strokeStyle = 'rgba(12,10,34,0.85)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      const rand = rng(seed);
      for (let i = 0; i < bulbs; i++) {
        const tt = (i + 0.5) / bulbs;
        const px = (1 - tt) * (1 - tt) * x1 + 2 * (1 - tt) * tt * ((x1 + x2) / 2) + tt * tt * x2;
        const py = (1 - tt) * (1 - tt) * y1 + 2 * (1 - tt) * tt * (Math.max(y1, y2) + 44) + tt * tt * y2;
        const sway = Math.sin(t * 1.6 + i * 1.3 + seed) * 1.6;
        const warm = rand() > 0.3;
        glow(ctx, px + sway, py + 7, 17, warm ? '#ffb45e' : '#7ad9c8', 0.30);
        circle(ctx, px + sway, py + 7, 4.6, warm ? '#ffd76a' : '#a8ecdd');
        line(ctx, px, py, px + sway, py + 3, 'rgba(12,10,34,0.85)', 1.4);
      }
    };
    stringLights(6, 118, 288, 96, 11, 5);
    stringLights(288, 96, 570, 116, 11, 9);
    // hero lanterns
    lantern(ctx, 118, 124, 27, has('lantern-color') ? '#3fbfae' : '#f2994a');
    lantern(ctx, 452, 104, 24, has('lantern-dark') ? '#5a4a72' : '#e85d75', !has('lantern-dark'));
    lantern(ctx, 288, 128, 21, '#f2c14e');
    lantern(ctx, 196, 108, 17, '#e85d75');
    lantern(ctx, 384, 112, 17, '#7a9be0');
    // paper tickets on a string (right stall)
    line(ctx, 368, 140, 446, 132, 'rgba(12,10,34,0.8)', 1.6);
    for (let i = 0; i < 4; i++) {
      if (has('ticket-missing') && i === 2) continue;
      const x = 378 + i * 20;
      const y = 141 - i * 2 + Math.sin(t * 2 + i) * 1.2;
      ctx.fillStyle = ['#f6e8d8', '#f2c14e', '#a8ecdd', '#f4b8c8'][i];
      ctx.fillRect(x, y, 13, 19);
      ctx.fillStyle = 'rgba(60,40,80,0.75)';
      ctx.fillRect(x + 3, y + 4, 7, 2);
      ctx.fillRect(x + 3, y + 8, 7, 2);
    }
    // --- stalls ---
    const stall = (x, w, awningA, awningB, lean, bodyColor) => {
      // posts
      ctx.fillStyle = '#4a3358';
      ctx.fillRect(x + 4, 250, 7, 150);
      ctx.fillRect(x + w - 11, 250, 7, 150);
      // back wall
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x + 8, 262, w - 16, 96);
      // counter
      ctx.fillStyle = '#6b4a5e';
      ctx.fillRect(x, 356, w, 14);
      ctx.fillStyle = '#573c4e';
      ctx.fillRect(x + 6, 370, w - 12, 62);
      // awning with stripes
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - 8, 252);
      ctx.lineTo(x + 14, 212);
      ctx.lineTo(x + w - 14, 212);
      ctx.lineTo(x + w + 8, 252);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = awningA;
      ctx.fillRect(x - 10, 208, w + 20, 48);
      ctx.fillStyle = awningB;
      const sw = 22;
      for (let sx = x - 40; sx < x + w + 40; sx += sw * 2) {
        ctx.beginPath();
        ctx.moveTo(sx, 256);
        ctx.lineTo(sx + lean * 20, 208);
        ctx.lineTo(sx + lean * 20 + sw, 208);
        ctx.lineTo(sx + sw, 256);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // scalloped edge
      for (let sx = x - 2; sx < x + w; sx += 18) {
        ctx.beginPath();
        ctx.arc(sx + 9, 252, 9, 0, Math.PI);
        ctx.fillStyle = awningB;
        ctx.fill();
      }
    };
    stall(26, 168, '#e85d75', '#fdf3dd', 1, '#3a2a58');
    stall(202, 172, '#2e8f86', '#fdf3dd', has('awning-stripes') ? -1 : 1, '#33265a');
    stall(382, 168, '#f2994a', '#fdf3dd', 1, '#3a2a58');
    // stocked shelves inside each stall: jars, bottles, hanging bundles
    const shelfGoods = (x, seed) => {
      const rand = rng(seed);
      for (const sy of [280, 306]) {
        ctx.fillStyle = '#573c4e';
        ctx.fillRect(x + 14, sy + 22, 140, 5);
        let gx = x + 20;
        while (gx < x + 140) {
          const gw = 10 + rand() * 8;
          const gh = 14 + rand() * 8;
          const gc = ['#c65b4e', '#3fbfae', '#f2c14e', '#7a9be0', '#b85c7a', '#8a6a4a'][Math.floor(rand() * 6)];
          rr(ctx, gx, sy + 22 - gh, gw, gh, 3);
          ctx.fillStyle = gc;
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(gx + 2, sy + 25 - gh, 3, gh - 6);
          gx += gw + 5 + rand() * 6;
        }
      }
    };
    shelfGoods(26, 61);
    shelfGoods(202, 67);
    shelfGoods(382, 71);
    // center sign
    ctx.fillStyle = '#241b47';
    rr(ctx, 222, 176, 132, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    glow(ctx, 288, 193, 70, '#ffca7a', 0.18);
    text(ctx, has('sign-text') ? 'NOON TEA' : 'MOON TEA', 288, 194, 21, '#ffd76a', { weight: 800, spacing: 2 });
    // side signs
    ctx.fillStyle = '#241b47';
    rr(ctx, 58, 182, 104, 28, 7);
    ctx.fill();
    ctx.strokeStyle = '#e85d75';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'PEARS', 110, 197, 16, '#f4b8c8', { weight: 800, spacing: 3 });
    ctx.fillStyle = '#241b47';
    rr(ctx, 420, 182, 104, 28, 7);
    ctx.fill();
    ctx.strokeStyle = '#f2994a';
    ctx.stroke();
    text(ctx, 'CRANES', 472, 197, 16, '#ffcf9e', { weight: 800, spacing: 3 });
    // --- goods: pear crate (left) ---
    const pear = (x, y) => {
      ellipse(ctx, x, y, 9, 11, '#cfe08a');
      ellipse(ctx, x, y - 8, 6, 7, '#dbeaa0');
      line(ctx, x, y - 14, x + 2, y - 19, '#6b4c32', 2);
      ellipse(ctx, x + 6, y - 17, 5, 2.6, '#7ab86b', -0.5);
    };
    ctx.fillStyle = '#8c5a3a';
    ctx.fillRect(112, 380, 72, 30);
    ctx.strokeStyle = 'rgba(50,32,18,0.7)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(114, 382, 68, 26);
    pear(128, 372);
    pear(148, 368);
    pear(168, 372);
    if (has('pears-count')) pear(138, 356);
    // apples beside
    for (const [ax, ay] of [[64, 388], [84, 384], [74, 372]]) {
      circle(ctx, ax, ay, 10, '#d94f3d');
      line(ctx, ax, ay - 9, ax + 2, ay - 15, '#6b4c32', 2);
      ellipse(ctx, ax - 3, ay - 3, 3, 4.4, 'rgba(255,255,255,0.35)', -0.4);
    }
    ctx.fillStyle = '#7a4a30';
    ctx.fillRect(48, 396, 56, 16);
    // --- goods: dumpling steamer (center) ---
    const dumpling = (x, y) => {
      ctx.beginPath();
      ctx.arc(x, y, 10, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = '#fdf3dd';
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = 'rgba(190,150,100,0.8)';
      ctx.lineWidth = 1.4;
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.arc(x + dx, y - 2, 3.4, Math.PI, 0);
        ctx.stroke();
      }
      ctx.restore();
    };
    ellipse(ctx, 232, 362, 34, 8, '#a87f52');
    ctx.fillStyle = '#b98d5e';
    ctx.fillRect(198, 348, 68, 14);
    ellipse(ctx, 232, 348, 34, 8, '#c9a06e');
    dumpling(214, 348);
    dumpling(232, 344);
    dumpling(250, 348);
    if (has('dumpling-extra')) dumpling(223, 336);
    // steam curls
    ctx.save();
    ctx.strokeStyle = 'rgba(255,250,240,0.75)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sx = 216 + i * 16;
      const ph = (t * 0.5 + i * 0.33) % 1;
      ctx.globalAlpha = 0.75 * (1 - ph);
      ctx.beginPath();
      ctx.moveTo(sx, 330 - ph * 26);
      ctx.quadraticCurveTo(sx + 6, 320 - ph * 26, sx, 310 - ph * 26);
      ctx.stroke();
    }
    ctx.restore();
    // teapot + cups
    ellipse(ctx, 310, 344, 17, 13, '#3fbfae');
    poly(ctx, [[324, 338], [338, 330], [326, 348]], '#3fbfae');
    ctx.beginPath();
    ctx.arc(294, 342, 8, Math.PI * 0.6, Math.PI * 1.5);
    ctx.strokeStyle = '#3fbfae';
    ctx.lineWidth = 4;
    ctx.stroke();
    circle(ctx, 310, 330, 4, '#2e8f86');
    for (const cx of [284, 340]) {
      poly(ctx, [[cx - 8, 350], [cx + 8, 350], [cx + 6, 362], [cx - 6, 362]], '#fdf3dd');
      ellipse(ctx, cx, 350, 8, 2.6, '#c98a4b');
    }
    // bowl stack
    const bowls = has('bowl-stack') ? 5 : 4;
    for (let i = 0; i < bowls; i++) {
      const by = 396 - i * 9;
      ctx.beginPath();
      ctx.arc(356, by, 15, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#7a9be0' : '#fdf3dd';
      ctx.fill();
      ellipse(ctx, 356, by, 15, 3.6, i % 2 ? '#93aee8' : '#fff8ea');
    }
    // --- goods: paper cranes (right) ---
    const crane = (x, y, s, flip, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip * s, s);
      poly(ctx, [[-16, 4], [0, -4], [16, 4], [0, 9]], color);            // body
      poly(ctx, [[-2, -2], [-14, -18], [6, -6]], color);                 // wing
      poly(ctx, [[12, 2], [24, -10], [16, 6]], color);                   // neck+head
      poly(ctx, [[-14, 3], [-26, -6], [-8, 7]], color);                  // tail
      ctx.restore();
    };
    crane(428, 330, 1, 1, '#f4b8c8');
    crane(462, 344, 0.85, -1, '#a8ecdd');
    crane(488, 302, 1.1, has('crane-flip') ? -1 : 1, '#fdf3dd');
    line(ctx, 488, 262, 488, 290, 'rgba(240,230,255,0.5)', 1.4);
    crane(522, 336, 0.9, 1, '#f2c14e');
    // folded paper boats for sale — the cobalt one is our traveller
    const paperBoat = (x, y, s, color) => {
      poly(ctx, [[x - 16 * s, y], [x + 16 * s, y], [x + 9 * s, y + 8 * s], [x - 9 * s, y + 8 * s]], color);
      poly(ctx, [[x, y - 13 * s], [x - 8 * s, y], [x + 8 * s, y]], color);
      poly(ctx, [[x, y - 13 * s], [x, y], [x + 8 * s, y]], 'rgba(255,255,255,0.35)');
    };
    paperBoat(424, 386, 1, '#3355cc');
    paperBoat(462, 392, 0.85, '#e85d75');
    paperBoat(498, 386, 0.9, '#f2c14e');
    // --- umbrella (left foreground) ---
    ctx.save();
    ctx.translate(62, 322);
    ctx.rotate(-0.16);
    const umb = has('umbrella-color') ? '#f2c14e' : '#d94f3d';
    ctx.beginPath();
    ctx.arc(0, 0, 42, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = umb;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = -2; i <= 2; i += 2) ctx.fillRect(i * 17 - 6, -44, 12, 46);
    ctx.restore();
    for (let i = 0; i <= 4; i++) {
      const ax = -42 + i * 21;
      ctx.beginPath();
      ctx.arc(ax + 10.5, 0, 10.5, 0, Math.PI);
      ctx.fillStyle = umb;
      ctx.fill();
    }
    line(ctx, 0, -42, 0, 58, '#3c3358', 3.4);
    ctx.beginPath();
    ctx.arc(6, 58, 7, Math.PI, Math.PI * 2.1);
    ctx.strokeStyle = '#3c3358';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.restore();
    // --- ground + cat ---
    skyGrad(ctx, 0, 432, PANEL_W, PANEL_H - 432, [[0, '#4a3566'], [1, '#38284f']]);
    const rand = rng(31);
    for (let i = 0; i < 26; i++) {
      ellipse(ctx, rand() * PANEL_W, 438 + rand() * 24, 12 + rand() * 22, 3.4, 'rgba(255,205,140,0.10)');
    }
    ellipse(ctx, 288, 436, 240, 10, 'rgba(255,190,110,0.10)');
    cat(ctx, 510, 446, 1.1, '#2c2647', { flip: -1 });
    if (!has('cat-collar')) {
      ctx.save();
      ctx.strokeStyle = '#e85d75';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(502, 414, 8.5, Math.PI * 0.15, Math.PI * 0.95);
      ctx.stroke();
      circle(ctx, 502, 423, 3.2, '#f2c14e');
      ctx.restore();
    }
    grain(ctx, 11, PANEL_W, PANEL_H, 0.05);
    vignette(ctx, PANEL_W, PANEL_H, 0.22);
  },
};
