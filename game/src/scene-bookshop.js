// scene-bookshop.js — Scene 4, "Rainy Bookshop Lane". The finale: twelve
// differences in wet lamplight, puddle reflections and a window full of books.
import { PANEL_W, PANEL_H, rng, skyGrad, rr, circle, ellipse, poly, line, glow, cloud, sparkle, moon, cat, bunting, text, grain, vignette } from './paint.js';

export const bookshop = {
  id: 'bookshop',
  name: 'Rainy Bookshop Lane',
  tagline: 'Wet cobbles, warm windows, and a cat who knows something.',
  seconds: 210,
  pick: 12,
  diffs: [
    { id: 'awning-swap', x: 288, y: 196, r: 44, label: 'the awning stripes swapped colours' },
    { id: 'book-color', x: 238, y: 296, r: 26, label: 'one book changed its jacket' },
    { id: 'cat-window', x: 362, y: 308, r: 28, label: 'the window cat slipped away' },
    { id: 'umbrella-color', x: 112, y: 326, r: 36, label: 'the umbrella was repainted' },
    { id: 'lamp-off', x: 498, y: 238, r: 30, label: 'the streetlamp went out' },
    { id: 'flowers-count', x: 490, y: 388, r: 26, label: 'the bicycle basket bloomed extra' },
    { id: 'door-sign', x: 288, y: 372, r: 26, label: 'OPEN flipped to CLOSED' },
    { id: 'clock-time', x: 86, y: 108, r: 28, label: 'the tower clock jumped an hour' },
    { id: 'wreath-gone', x: 288, y: 330, r: 26, label: 'the door wreath vanished' },
    { id: 'poster-swap', x: 158, y: 284, r: 28, label: 'the poster traded sun for moon' },
    { id: 'boat-color', x: 196, y: 434, r: 28, label: 'the puddle boat changed colour' },
    { id: 'window-box', x: 424, y: 216, r: 28, label: 'the window box lost a flower' },
    { id: 'bunting-swap', x: 288, y: 118, r: 34, label: 'two bunting flags swapped' },
    { id: 'boots-color', x: 336, y: 424, r: 24, label: 'the rain boots changed colour' },
    { id: 'moon-gone', x: 502, y: 66, r: 30, label: 'the moon hid behind cloud' },
    { id: 'book-stack', x: 216, y: 420, r: 26, label: 'the doorstep book stack grew' },
  ],
  paint(ctx, changed, t) {
    const has = (id) => changed.has(id);
    // --- dusk sky ---
    skyGrad(ctx, 0, 0, PANEL_W, PANEL_H, [[0, '#2c2a55'], [0.45, '#4a4478'], [0.75, '#7a6a96'], [1, '#9a84a8']]);
    if (!has('moon-gone')) moon(ctx, 502, 66, 20, 0.9);
    cloud(ctx, 502, 84, 0.85, 'rgba(58,52,96,0.85)');
    cloud(ctx, 180, 52, 1, 'rgba(58,52,96,0.7)');
    cloud(ctx, 350, 36, 0.8, 'rgba(66,60,106,0.65)');
    sparkle(ctx, 120, 96, 5, '#eaf2ff', 0.7);
    // --- clock tower (left) ---
    ctx.fillStyle = '#4e4470';
    ctx.fillRect(52, 96, 68, 300);
    poly(ctx, [[44, 98], [128, 98], [86, 52]], '#3a3358');
    line(ctx, 86, 52, 86, 34, '#3a3358', 3);
    poly(ctx, [[86, 34], [104, 39], [86, 45]], '#e85d75');
    circle(ctx, 86, 108, 24, '#fdf6ec');
    ctx.save();
    ctx.strokeStyle = '#3a3358';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(86, 108, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, 86 + Math.sin(a) * 19, 108 - Math.cos(a) * 19, 1.7, '#5d5480');
    }
    const hourA = ((has('clock-time') ? 8 : 7) / 12) * Math.PI * 2;
    line(ctx, 86, 108, 86 + Math.sin(hourA) * 12, 108 - Math.cos(hourA) * 12, '#3a3358', 3.6);
    line(ctx, 86, 108, 86 + Math.sin(2.6) * 17, 108 - Math.cos(2.6) * 17, '#3a3358', 2.6);
    circle(ctx, 86, 108, 2.8, '#c65b4e');
    for (const wy of [168, 216, 264]) {
      glow(ctx, 86, wy + 12, 24, '#ffca7a', 0.3);
      ctx.fillStyle = '#ffd76a';
      rr(ctx, 74, wy, 24, 26, 10);
      ctx.fill();
      line(ctx, 86, wy, 86, wy + 26, '#4e4470', 2.4);
    }
    // --- left building + poster ---
    ctx.fillStyle = '#5d4a72';
    ctx.fillRect(120, 150, 84, 246);
    poly(ctx, [[114, 152], [210, 152], [162, 118]], '#463a5e');
    for (const [wx, wy, lit] of [[134, 172, true], [168, 172, false], [134, 330, false], [168, 330, true]]) {
      if (lit) glow(ctx, wx + 11, wy + 13, 24, '#ffca7a', 0.3);
      ctx.fillStyle = lit ? '#ffd76a' : '#2c2a4e';
      ctx.fillRect(wx, wy, 22, 26);
      ctx.strokeStyle = 'rgba(30,26,56,0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, wy, 22, 26);
    }
    // poster: sun or moon
    ctx.fillStyle = '#fdf3dd';
    rr(ctx, 134, 252, 48, 64, 4);
    ctx.fill();
    ctx.strokeStyle = '#8c6a4a';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    if (has('poster-swap')) {
      ctx.fillStyle = '#2c2a55';
      ctx.fillRect(140, 258, 36, 40);
      moon(ctx, 158, 278, 11, 0.5, '#f7ead2');
    } else {
      ctx.fillStyle = '#bfe3f2';
      ctx.fillRect(140, 258, 36, 40);
      circle(ctx, 158, 276, 11, '#ffd76a');
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        line(ctx, 158 + Math.cos(a) * 14, 276 + Math.sin(a) * 14, 158 + Math.cos(a) * 18, 276 + Math.sin(a) * 18, '#f2994a', 2.4);
      }
    }
    ctx.fillStyle = '#8c6a4a';
    ctx.fillRect(144, 304, 28, 3);
    ctx.fillRect(148, 310, 20, 3);
    // --- bookshop (center) ---
    ctx.fillStyle = '#6e4a5e';
    ctx.fillRect(204, 140, 168, 256);
    poly(ctx, [[196, 142], [380, 142], [288, 96]], '#4e3350');
    poly(ctx, [[196, 142], [380, 142], [368, 130], [208, 130]], 'rgba(230,235,250,0.35)');
    // shop sign
    ctx.fillStyle = '#2c2138';
    rr(ctx, 224, 150, 128, 32, 8);
    ctx.fill();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    glow(ctx, 288, 166, 66, '#ffca7a', 0.16);
    text(ctx, 'THE TIDE BOOKSHOP', 288, 167, 14.5, '#ffd76a', { weight: 800, spacing: 1 });
    // awning
    const awnA = has('awning-swap') ? '#fdf3dd' : '#2e8f86';
    const awnB = has('awning-swap') ? '#2e8f86' : '#fdf3dd';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(208, 222);
    ctx.lineTo(224, 188);
    ctx.lineTo(352, 188);
    ctx.lineTo(368, 222);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = awnA;
    ctx.fillRect(204, 186, 168, 40);
    ctx.fillStyle = awnB;
    for (let sx = 204; sx < 372; sx += 28) ctx.fillRect(sx, 186, 14, 40);
    ctx.restore();
    for (let sx = 208; sx < 368; sx += 20) {
      ctx.beginPath();
      ctx.arc(sx + 10, 222, 10, 0, Math.PI);
      ctx.fillStyle = (Math.floor((sx - 208) / 20) % 2 === 0) ? awnB : awnA;
      ctx.fill();
    }
    // big shop window with books
    glow(ctx, 288, 300, 110, '#ffca7a', 0.22);
    ctx.fillStyle = '#ffe3ae';
    rr(ctx, 216, 238, 144, 118, 8);
    ctx.fill();
    ctx.strokeStyle = '#3a2a44';
    ctx.lineWidth = 5;
    ctx.stroke();
    // shelves of books
    const bookColors = ['#c65b4e', '#2e8f86', '#f2c14e', '#7a9be0', '#b85c7a', '#5d8a4e', '#e88a4e', '#6a5ba6'];
    const rand = rng(23);
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 262 + shelf * 34;
      let bx = 226;
      let bi = 0;
      while (bx < 344) {
        const bw = 8 + rand() * 6;
        const bh = 20 + rand() * 8;
        let color = bookColors[Math.floor(rand() * bookColors.length)];
        if (shelf === 1 && bi === 2 && has('book-color')) color = '#2c2c44';
        if (shelf === 1 && bi === 2 && !has('book-color')) color = '#e85d75';
        ctx.fillStyle = color;
        ctx.fillRect(bx, sy + 26 - bh, bw, bh);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(bx + 1.5, sy + 30 - bh, bw - 3, 2.4);
        bx += bw + 2;
        bi++;
      }
      ctx.fillStyle = '#8c6a4a';
      ctx.fillRect(222, sy + 26, 132, 5);
    }
    // window cat silhouette on the sill
    if (!has('cat-window')) cat(ctx, 362, 352, 0.92, '#3a2a44', { flip: -1, eyes: '#ffd76a' });
    // door with wreath + sign
    ctx.fillStyle = '#3f6b5e';
    rr(ctx, 262, 356, 52, 40, 6);
    ctx.fill();
    ctx.strokeStyle = '#2c4a40';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (!has('wreath-gone')) {
      ctx.save();
      ctx.strokeStyle = '#3f7a4e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(288, 330, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        circle(ctx, 288 + Math.cos(a) * 13, 330 + Math.sin(a) * 13, 2.8, '#e85d75');
      }
      poly(ctx, [[288, 344], [280, 354], [288, 352], [296, 354]], '#e85d75');
    }
    ctx.fillStyle = '#fdf3dd';
    rr(ctx, 264, 362, 48, 20, 4);
    ctx.fill();
    text(ctx, has('door-sign') ? 'CLOSED' : 'OPEN', 288, 373, 12.5, has('door-sign') ? '#c65b4e' : '#3f7a4e', { weight: 800 });
    // --- right building + window box ---
    ctx.fillStyle = '#54456e';
    ctx.fillRect(380, 158, 104, 238);
    poly(ctx, [[374, 160], [490, 160], [432, 122]], '#3f3358');
    for (const [wx, wy, lit] of [[396, 182, true], [440, 182, false], [396, 262, false], [440, 262, true]]) {
      if (lit) glow(ctx, wx + 11, wy + 13, 24, '#ffca7a', 0.3);
      ctx.fillStyle = lit ? '#ffd76a' : '#2c2a4e';
      ctx.fillRect(wx, wy, 22, 26);
      ctx.strokeStyle = 'rgba(30,26,56,0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, wy, 22, 26);
    }
    // window box under the lit window
    ctx.fillStyle = '#8c5a3a';
    ctx.fillRect(392, 210, 66, 12);
    const flowers = has('window-box') ? 4 : 5;
    for (let i = 0; i < flowers; i++) {
      const fx = 402 + i * 13;
      line(ctx, fx, 212, fx, 202, '#3f7a4e', 2.2);
      circle(ctx, fx, 198, 5.4, ['#e85d75', '#f2c14e', '#f4b8c8', '#e88a4e', '#b85c7a'][i]);
      circle(ctx, fx, 198, 2, '#fff3d0');
    }
    // hanging sign
    line(ctx, 484, 196, 516, 196, '#2c2138', 3.4);
    line(ctx, 500, 196, 500, 208, '#2c2138', 2.2);
    ctx.fillStyle = '#2c2138';
    rr(ctx, 478, 208, 44, 34, 6);
    ctx.fill();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2;
    ctx.stroke();
    poly(ctx, [[500, 216], [488, 222], [488, 234], [500, 228], [512, 234], [512, 222]], '#fdf3dd');
    line(ctx, 500, 216, 500, 228, '#c9b8a8', 2);
    // --- wet street + puddles ---
    skyGrad(ctx, 0, 396, PANEL_W, PANEL_H - 396, [[0, '#4a4066'], [1, '#372e52']]);
    const rand2 = rng(41);
    ctx.save();
    ctx.strokeStyle = 'rgba(200,205,240,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 30; i++) {
      const x = rand2() * PANEL_W;
      const y = 402 + rand2() * 60;
      ctx.beginPath();
      ctx.arc(x, y, 14 + rand2() * 20, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    ctx.restore();
    const puddle = (x, y, rx, color) => {
      ellipse(ctx, x, y, rx, rx * 0.22, color);
      ellipse(ctx, x - rx * 0.3, y - 2, rx * 0.4, rx * 0.08, 'rgba(255,255,255,0.25)');
    };
    puddle(288, 424, 86, 'rgba(255,205,130,0.30)');
    puddle(498, 432, 52, 'rgba(255,223,158,0.28)');
    puddle(112, 444, 58, 'rgba(190,200,240,0.26)');
    puddle(196, 440, 44, 'rgba(170,200,245,0.34)');
    // doorstep book stack + boots
    const stack = has('book-stack') ? 4 : 3;
    for (let i = 0; i < stack; i++) {
      ctx.fillStyle = bookColors[(i * 3) % bookColors.length];
      rr(ctx, 202 + (i % 2) * 3, 428 - i * 11, 34, 10, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,248,234,0.85)';
      ctx.fillRect(206 + (i % 2) * 3, 431 - i * 11, 26, 4);
    }
    const boot = (x, color) => {
      poly(ctx, [[x, 404], [x + 13, 404], [x + 13, 428], [x + 22, 428], [x + 22, 438], [x, 438]], color);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(x, 404, 13, 5);
    };
    boot(324, has('boots-color') ? '#3fbfae' : '#f2c14e');
    boot(340, has('boots-color') ? '#3fbfae' : '#f2c14e');
    // --- streetlamp ---
    line(ctx, 498, 396, 498, 252, '#2c2138', 5);
    poly(ctx, [[484, 240], [512, 240], [498, 222]], '#2c2138');
    if (has('lamp-off')) {
      circle(ctx, 498, 248, 10, '#3a3554');
    } else {
      glow(ctx, 498, 248, 58, '#ffdf9e', 0.5);
      circle(ctx, 498, 248, 10, '#ffe89a');
      poly(ctx, [[490, 256], [506, 256], [528, 396], [468, 396]], 'rgba(255,223,158,0.13)');
    }
    ctx.fillStyle = '#2c2138';
    ctx.fillRect(488, 392, 20, 8);
    // --- bicycle with flower basket ---
    ctx.save();
    ctx.translate(452, 404);
    ctx.strokeStyle = '#2c2138';
    ctx.lineWidth = 3.4;
    for (const wx of [-30, 30]) {
      ctx.beginPath();
      ctx.arc(wx, 22, 17, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, wx, 22, 2.6, '#2c2138');
    }
    line(ctx, -30, 22, -4, -6, '#c65b4e', 3.6);
    line(ctx, -4, -6, 24, -4, '#c65b4e', 3.6);
    line(ctx, 24, -4, 30, 22, '#c65b4e', 3.6);
    line(ctx, -4, -6, 2, 22, '#c65b4e', 3.6);
    line(ctx, 2, 22, 30, 22, '#c65b4e', 3);
    line(ctx, -12, -12, -4, -6, '#2c2138', 3.4);
    ellipse(ctx, -14, -13, 9, 3.4, '#5d4030');
    line(ctx, 24, -4, 28, -14, '#2c2138', 3.2);
    ctx.beginPath();
    ctx.arc(24, -15, 7, Math.PI * 0.9, Math.PI * 1.9);
    ctx.strokeStyle = '#2c2138';
    ctx.lineWidth = 3;
    ctx.stroke();
    // basket + flowers
    poly(ctx, [[26, -10], [48, -10], [44, 8], [30, 8]], '#b08154');
    ctx.save();
    ctx.strokeStyle = 'rgba(90,60,34,0.7)';
    ctx.lineWidth = 1.8;
    line(ctx, 28, -2, 46, -2, 'rgba(90,60,34,0.7)', 1.8);
    ctx.restore();
    const blooms = has('flowers-count') ? 5 : 3;
    for (let i = 0; i < blooms; i++) {
      const fx = 30 + i * 5;
      circle(ctx, fx, -14 - (i % 2) * 4, 4.6, ['#e85d75', '#f2c14e', '#f4b8c8', '#3fbfae', '#e88a4e'][i]);
      circle(ctx, fx, -14 - (i % 2) * 4, 1.7, '#fff3d0');
    }
    ctx.restore();
    // --- umbrella figure (left foreground) ---
    ctx.save();
    ctx.translate(112, 326);
    const umb = has('umbrella-color') ? '#f2c14e' : '#d94f3d';
    ctx.beginPath();
    ctx.arc(0, 0, 52, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = umb;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = -2; i <= 2; i += 2) ctx.fillRect(i * 21 - 7, -54, 14, 56);
    ctx.restore();
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(-52 + i * 26 + 13, 0, 13, 0, Math.PI);
      ctx.fillStyle = umb;
      ctx.fill();
    }
    line(ctx, 0, -52, 0, -62, '#2c2138', 3);
    // figure under it
    circle(ctx, 2, 16, 10, '#f2c9a0');
    poly(ctx, [[-10, 26], [14, 26], [18, 78], [-14, 78]], '#3f6b8e');
    line(ctx, 10, 34, 4, 6, '#3f6b8e', 7);
    line(ctx, 0, -52, 2, 34, '#2c2138', 3.2);
    ctx.fillStyle = '#2c3a52';
    ctx.fillRect(-11, 78, 9, 26);
    ctx.fillRect(5, 78, 9, 26);
    ctx.restore();
    // paper boat in the puddle, bobbing
    const bobY = Math.sin(t * 2.2) * 1.6;
    const boat = has('boat-color') ? '#f2c14e' : '#3355cc';
    poly(ctx, [[178, 436 + bobY], [214, 436 + bobY], [204, 446 + bobY], [188, 446 + bobY]], boat);
    poly(ctx, [[196, 420 + bobY], [186, 436 + bobY], [206, 436 + bobY]], boat);
    poly(ctx, [[196, 420 + bobY], [196, 436 + bobY], [206, 436 + bobY]], 'rgba(255,255,255,0.35)');
    ctx.save();
    ctx.strokeStyle = 'rgba(220,232,255,0.6)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 2; i++) {
      const p = (t * 0.7 + i * 0.5) % 1;
      ctx.globalAlpha = 0.6 * (1 - p);
      ctx.beginPath();
      ctx.ellipse(196, 448, 14 + p * 26, 3 + p * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    // bunting across the lane, in front of the roofs
    bunting(ctx, 30, 96, 546, 96, ['#e85d75', '#f2c14e', '#3fbfae', '#7a9be0'], 13, -1, has('bunting-swap') ? 6 : -1);
    // --- rain streaks (identical on both panels) ---
    const rand3 = rng(97);
    ctx.save();
    ctx.strokeStyle = 'rgba(210,225,255,0.4)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const x = rand3() * (PANEL_W + 60) - 30;
      const y = (rand3() * PANEL_H + t * 340) % (PANEL_H + 30) - 15;
      ctx.globalAlpha = 0.14 + rand3() * 0.3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 15);
      ctx.stroke();
    }
    ctx.restore();
    grain(ctx, 29, PANEL_W, PANEL_H, 0.05);
    vignette(ctx, PANEL_W, PANEL_H, 0.24);
  },
};
