// scene-observatory.js — Scene 3, "Winter Observatory". Eleven differences
// among stars, pines and snow; the telescope itself cannot be trusted.
import { PANEL_W, PANEL_H, rng, skyGrad, rr, circle, ellipse, poly, line, glow, sparkle, starField, moon, pine, text, grain, vignette } from './paint.js';

export const observatory = {
  id: 'observatory',
  name: 'Winter Observatory',
  tagline: 'The stars are out. One constellation is showing off.',
  seconds: 180,
  pick: 11,
  diffs: [
    { id: 'telescope-angle', x: 428, y: 138, r: 40, label: 'the telescope swung to another star' },
    { id: 'dome-slit', x: 428, y: 176, r: 30, label: 'the dome slit went dark' },
    { id: 'star-missing', x: 428, y: 48, r: 24, label: 'the bright star above the dome vanished' },
    { id: 'scarf-color', x: 150, y: 356, r: 28, label: 'the snowman changed scarves' },
    { id: 'footprints', x: 298, y: 424, r: 30, label: 'another pair of footprints appeared' },
    { id: 'sign-text', x: 118, y: 306, r: 28, label: 'OPEN 9 became OPEN 8' },
    { id: 'steam-count', x: 214, y: 378, r: 26, label: 'the cocoa grew a third steam curl' },
    { id: 'windsock-dir', x: 522, y: 216, r: 28, label: 'the windsock turned with the wind' },
    { id: 'constellation', x: 150, y: 82, r: 36, label: 'the constellation gained a star' },
    { id: 'glove-missing', x: 252, y: 396, r: 24, label: 'a glove left the fence' },
    { id: 'clock-hands', x: 428, y: 252, r: 26, label: 'the observatory clock jumped' },
    { id: 'jar-missing', x: 92, y: 268, r: 24, label: 'the star jar left the sill' },
    { id: 'owl-eyes', x: 514, y: 306, r: 26, label: 'the owl fell asleep' },
    { id: 'aurora-band', x: 288, y: 58, r: 44, label: 'a second aurora ribbon appeared' },
    { id: 'sled-color', x: 356, y: 430, r: 30, label: 'the sled was repainted' },
  ],
  paint(ctx, changed, t) {
    const has = (id) => changed.has(id);
    // --- sky, aurora, stars ---
    skyGrad(ctx, 0, 0, PANEL_W, PANEL_H, [[0, '#101736'], [0.5, '#1d2a5e'], [0.8, '#33507e'], [1, '#4a6b96']]);
    const aurora = (baseY, color, amp, phase) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-10, baseY);
      for (let x = -10; x <= PANEL_W + 10; x += 24) {
        ctx.lineTo(x, baseY + Math.sin(x * 0.012 + phase + t * 0.25) * amp);
      }
      for (let x = PANEL_W + 10; x >= -10; x -= 24) {
        ctx.lineTo(x, baseY + 46 + Math.sin(x * 0.012 + phase + t * 0.25) * amp);
      }
      ctx.closePath();
      const g = ctx.createLinearGradient(0, baseY - 10, 0, baseY + 60);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.34;
      ctx.fill();
      ctx.restore();
    };
    aurora(34, '#5ee8b0', 15, 0);
    if (has('aurora-band')) aurora(88, '#7ab8ff', 12, 2.2);
    starField(ctx, 77, 110, 0, 0, PANEL_W, 240);
    moon(ctx, 64, 58, 21, 0.82);
    // constellation (left): four stars, optionally five
    const cons = [[104, 66], [132, 48], [162, 62], [188, 92]];
    if (has('constellation')) cons.push([150, 96]);
    ctx.save();
    ctx.strokeStyle = 'rgba(190,215,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    cons.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();
    for (const [x, y] of cons) sparkle(ctx, x, y, 7, '#eaf2ff');
    if (!has('star-missing')) sparkle(ctx, 428, 48, 12, '#ffe9a8');
    sparkle(ctx, 300, 120, 6, '#eaf2ff', 0.85);
    sparkle(ctx, 520, 130, 6, '#eaf2ff', 0.8);
    // --- distant peaks + hills ---
    poly(ctx, [[0, 300], [70, 208], [140, 268], [210, 196], [300, 276], [380, 214], [470, 282], [576, 226], [576, 330], [0, 330]], '#5d7cae');
    for (const [x, y] of [[70, 208], [210, 196], [380, 214]]) {
      poly(ctx, [[x - 22, y + 30], [x, y], [x + 22, y + 30], [x + 8, y + 22], [x, y + 30], [x - 9, y + 21]], '#eaf2ff');
    }
    poly(ctx, [[0, 468], [0, 330], [160, 306], [360, 322], [576, 306], [576, 468]], '#dfeaf8');
    poly(ctx, [[0, 468], [0, 392], [200, 368], [430, 384], [576, 372], [576, 468]], '#f2f7ff');
    // sparkle snow
    const rand = rng(53);
    for (let i = 0; i < 40; i++) {
      ctx.save();
      ctx.globalAlpha = 0.25 + rand() * 0.6;
      circle(ctx, rand() * PANEL_W, 330 + rand() * 130, 1.4, '#ffffff');
      ctx.restore();
    }
    // --- pines ---
    pine(ctx, 36, 356, 1.25, '#2c5e5a', true);
    pine(ctx, 540, 352, 1.35, '#2c5e5a', true);
    pine(ctx, 316, 344, 0.9, '#356b64', true);
    pine(ctx, 262, 352, 0.7, '#2c5e5a', true);
    pine(ctx, 492, 368, 0.8, '#356b64', true);
    // owl on a branch (right pine)
    line(ctx, 492, 316, 536, 308, '#5a4030', 4);
    ellipse(ctx, 514, 296, 13, 16, '#8a6a8e');
    ellipse(ctx, 514, 302, 9, 11, '#cbb8d4');
    poly(ctx, [[503, 284], [507, 274], [511, 284]], '#8a6a8e');
    poly(ctx, [[517, 284], [521, 274], [525, 284]], '#8a6a8e');
    if (has('owl-eyes')) {
      ctx.save();
      ctx.strokeStyle = '#3c2a44';
      ctx.lineWidth = 2;
      for (const dx of [-5, 5]) {
        ctx.beginPath();
        ctx.arc(514 + dx, 294, 3.4, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      circle(ctx, 509, 294, 3.6, '#ffd76a');
      circle(ctx, 519, 294, 3.6, '#ffd76a');
      circle(ctx, 509, 294, 1.7, '#2c2138');
      circle(ctx, 519, 294, 1.7, '#2c2138');
    }
    poly(ctx, [[511, 299], [517, 299], [514, 304]], '#f2994a');
    // --- cabin (left) ---
    ctx.fillStyle = '#7a4a3a';
    ctx.fillRect(64, 262, 108, 84);
    ctx.save();
    ctx.strokeStyle = 'rgba(60,34,24,0.55)';
    ctx.lineWidth = 2;
    for (let y = 276; y < 346; y += 14) line(ctx, 64, y, 172, y, 'rgba(60,34,24,0.5)', 2);
    ctx.restore();
    poly(ctx, [[52, 264], [184, 264], [118, 216]], '#5d3a4e');
    poly(ctx, [[52, 264], [184, 264], [172, 252], [64, 252]], '#f2f7ff');
    poly(ctx, [[64, 252], [172, 252], [118, 216]], 'rgba(242,247,255,0.9)');
    // chimney + smoke
    ctx.fillStyle = '#6b5a6e';
    ctx.fillRect(146, 222, 16, 30);
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.13 + i / 3) % 1;
      ellipse(ctx, 154 + p * 20, 214 - p * 34, 6 + p * 8, 5 + p * 6, `rgba(240,246,255,${0.6 * (1 - p)})`);
    }
    // cabin window + star jar on sill
    glow(ctx, 92, 292, 34, '#ffca7a', 0.4);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(78, 278, 28, 30);
    ctx.strokeStyle = '#4a3040';
    ctx.lineWidth = 3;
    ctx.strokeRect(78, 278, 28, 30);
    line(ctx, 92, 278, 92, 308, '#4a3040', 2.4);
    line(ctx, 78, 293, 106, 293, '#4a3040', 2.4);
    ctx.fillStyle = '#8c6a4a';
    ctx.fillRect(72, 308, 40, 6);
    if (!has('jar-missing')) {
      rr(ctx, 84, 292, 16, 16, 4);
      ctx.fillStyle = 'rgba(190,225,255,0.85)';
      ctx.fill();
      sparkle(ctx, 92, 300, 5.5, '#ffd76a');
    }
    // cabin door + sign
    ctx.fillStyle = '#4a3040';
    ctx.fillRect(128, 292, 30, 54);
    circle(ctx, 152, 320, 2.6, '#f2c14e');
    ctx.fillStyle = '#fdf3dd';
    rr(ctx, 96, 296, 46, 20, 4);
    ctx.fill();
    ctx.strokeStyle = '#8c6a4a';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    text(ctx, has('sign-text') ? 'OPEN 8' : 'OPEN 9', 119, 307, 13.5, '#5d3a2e', { weight: 800 });
    // --- observatory (right) ---
    ctx.fillStyle = '#e8e2f2';
    ctx.fillRect(368, 216, 120, 118);
    ctx.fillStyle = '#d4cbe6';
    ctx.fillRect(368, 216, 120, 12);
    ctx.save();
    ctx.strokeStyle = 'rgba(120,105,160,0.4)';
    ctx.lineWidth = 2;
    for (let y = 244; y < 334; y += 22) line(ctx, 368, y, 488, y, 'rgba(120,105,160,0.35)', 2);
    ctx.restore();
    // dome
    ctx.beginPath();
    ctx.arc(428, 218, 62, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#8d9fc4';
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(428, 218, 62, Math.PI, 0);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = 'rgba(70,90,140,0.55)';
    ctx.lineWidth = 2.4;
    for (const dx of [-44, -22, 22, 44]) {
      ctx.beginPath();
      ctx.ellipse(428 + dx * 0.4, 218, Math.abs(dx), 62, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ellipse(ctx, 428, 160, 46, 10, 'rgba(242,247,255,0.85)');
    ctx.restore();
    // dome slit (glows when open)
    ctx.save();
    ctx.translate(428, 218);
    ctx.rotate(has('telescope-angle') ? 0.62 : -0.62);
    if (!has('dome-slit')) glow(ctx, 0, -44, 30, '#ffe9a8', 0.5);
    ctx.fillStyle = has('dome-slit') ? '#2c3550' : '#ffe89a';
    rr(ctx, -9, -64, 18, 52, 8);
    ctx.fill();
    ctx.restore();
    // telescope poking out
    ctx.save();
    ctx.translate(428, 196);
    ctx.rotate(has('telescope-angle') ? 0.62 : -0.62);
    ctx.fillStyle = '#c65b4e';
    rr(ctx, -8, -78, 16, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#a84a3e';
    ctx.fillRect(-10, -82, 20, 9);
    circle(ctx, 0, -80, 5.5, '#bfe3ff');
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(-8, -40, 16, 6);
    ctx.restore();
    circle(ctx, 428, 200, 9, '#5d6b96');
    // observatory clock
    circle(ctx, 428, 252, 17, '#fdf6ec');
    ctx.save();
    ctx.strokeStyle = '#5d6b96';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(428, 252, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const hourAngle = has('clock-hands') ? (2 / 12) * Math.PI * 2 : (10 / 12) * Math.PI * 2;
    line(ctx, 428, 252, 428 + Math.sin(hourAngle) * 9, 252 - Math.cos(hourAngle) * 9, '#3c3358', 3);
    line(ctx, 428, 252, 428 + Math.sin(0.35) * 13, 252 - Math.cos(0.35) * 13, '#3c3358', 2.2);
    circle(ctx, 428, 252, 2.4, '#c65b4e');
    // observatory door + windows
    ctx.fillStyle = '#4a4a72';
    rr(ctx, 414, 292, 28, 42, 12);
    ctx.fill();
    circle(ctx, 436, 314, 2.4, '#f2c14e');
    for (const wx of [382, 458]) {
      glow(ctx, wx + 8, 292, 22, '#ffca7a', 0.32);
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(wx, 282, 16, 20);
      ctx.strokeStyle = '#5d6b96';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(wx, 282, 16, 20);
    }
    // windsock
    line(ctx, 522, 268, 522, 196, '#5d6b96', 3.4);
    const wdir = has('windsock-dir') ? -1 : 1;
    const wave = Math.sin(t * 3) * 3;
    poly(ctx, [
      [522, 198],
      [522 + wdir * 34, 204 + wave],
      [522 + wdir * 34, 214 + wave],
      [522, 216],
    ], '#f2994a');
    poly(ctx, [
      [522 + wdir * 12, 200.4 + wave * 0.35],
      [522 + wdir * 22, 202 + wave * 0.65],
      [522 + wdir * 22, 212 + wave * 0.65],
      [522 + wdir * 12, 213.4 + wave * 0.35],
    ], '#fdf3dd');
    // --- snowman ---
    ellipse(ctx, 150, 402, 30, 9, 'rgba(140,170,220,0.4)');
    circle(ctx, 150, 384, 24, '#ffffff');
    circle(ctx, 150, 348, 17, '#ffffff');
    circle(ctx, 150, 322, 12.5, '#ffffff');
    circle(ctx, 145.5, 319, 1.9, '#2c2c44');
    circle(ctx, 154.5, 319, 1.9, '#2c2c44');
    poly(ctx, [[150, 322], [168, 326], [150, 328]], '#f2994a');
    ctx.save();
    ctx.strokeStyle = '#2c2c44';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(150, 326, 6, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.restore();
    for (const by of [344, 356]) circle(ctx, 150, by, 2.4, '#2c2c44');
    // scarf
    const scarf = has('scarf-color') ? '#2e8f86' : '#e85d75';
    rr(ctx, 134, 331, 32, 9, 4);
    ctx.fillStyle = scarf;
    ctx.fill();
    poly(ctx, [[160, 338], [172, 338], [170, 364], [158, 360]], scarf);
    line(ctx, 116, 356, 92, 338, '#6b4c32', 3.4);
    line(ctx, 100, 344, 90, 330, '#6b4c32', 2.4);
    line(ctx, 184, 354, 208, 340, '#6b4c32', 3.4);
    // cocoa mug on a stump, steam curls
    ctx.fillStyle = '#8c6a4a';
    ctx.fillRect(202, 392, 26, 18);
    ellipse(ctx, 215, 392, 13, 4, '#a87f52');
    poly(ctx, [[204, 374], [226, 374], [223, 392], [207, 392]], '#c65b4e');
    ellipse(ctx, 215, 374, 11, 3.4, '#6b3a2a');
    ctx.beginPath();
    ctx.arc(229, 383, 6, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = '#c65b4e';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    const curls = has('steam-count') ? 3 : 2;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < curls; i++) {
      const sx = 208 + i * 7;
      ctx.beginPath();
      ctx.moveTo(sx, 368);
      ctx.quadraticCurveTo(sx + 4, 360, sx, 352);
      ctx.stroke();
    }
    ctx.restore();
    // --- fence + glove ---
    ctx.save();
    ctx.fillStyle = '#7a5a42';
    for (let x = 228; x <= 330; x += 26) ctx.fillRect(x, 388, 7, 34);
    ctx.fillRect(224, 396, 116, 6);
    ctx.fillRect(224, 412, 116, 6);
    ctx.restore();
    if (!has('glove-missing')) {
      ctx.save();
      ctx.translate(252, 396);
      ctx.rotate(0.2);
      rr(ctx, -7, -4, 14, 18, 6);
      ctx.fillStyle = '#e85d75';
      ctx.fill();
      ellipse(ctx, 9, 4, 4.4, 6.4, '#e85d75', 0.5);
      ctx.fillStyle = '#fdf3dd';
      ctx.fillRect(-7, 10, 14, 5);
      ctx.restore();
    }
    // --- sled ---
    ctx.save();
    ctx.translate(356, 430);
    const sled = has('sled-color') ? '#3f7fbf' : '#d94f3d';
    ctx.strokeStyle = '#8c6a4a';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-34, 12);
    ctx.lineTo(30, 12);
    ctx.quadraticCurveTo(42, 12, 42, 2);
    ctx.stroke();
    line(ctx, -24, 12, -24, 2, '#8c6a4a', 3);
    line(ctx, 18, 12, 18, 2, '#8c6a4a', 3);
    ctx.fillStyle = sled;
    rr(ctx, -36, -6, 72, 9, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-36, -6, 72, 3);
    // cobalt paper boat riding the sled
    poly(ctx, [[-14, -8], [14, -8], [8, -1], [-8, -1]], '#3355cc');
    poly(ctx, [[0, -20], [-7, -8], [7, -8]], '#3355cc');
    poly(ctx, [[0, -20], [0, -8], [7, -8]], 'rgba(255,255,255,0.35)');
    ctx.restore();
    // --- footprints ---
    const print = (x, y, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ellipse(ctx, 0, 0, 5.5, 9, 'rgba(140,170,220,0.55)');
      ellipse(ctx, 0, 8, 4, 4.6, 'rgba(140,170,220,0.55)');
      ctx.restore();
    };
    print(282, 418, 0.3);
    print(300, 430, 0.3);
    print(318, 418, 0.3);
    print(336, 430, 0.3);
    if (has('footprints')) {
      print(264, 430, 0.3);
      print(282, 442, 0.3);
    }
    grain(ctx, 17, PANEL_W, PANEL_H, 0.045);
    vignette(ctx, PANEL_W, PANEL_H, 0.20);
  },
};
