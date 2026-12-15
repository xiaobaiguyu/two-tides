// render.js — one frame of Two Tides: header HUD, the twin panels with
// found-markers, particles and floaters, the twin magnifier lenses, footer
// controls, and the clear / time-up / campaign overlays. Pure drawing: it
// reads state, never mutates it (button geometry is exported for hit tests).
import { PANEL_W, PANEL_H, rr, circle, ellipse, poly, line, glow, sparkle, text } from './paint.js';
import { SCENES, TOTAL_DIFFS } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_Y = 106;
export const PANEL_X = [32, 672]; // left = original, right = impostor

const INK = '#f4eedd';
const DIM = '#b9b3d9';
const GOLD = '#ffd76a';
const CORAL = '#ff8a6b';
const TEAL = '#3fbfae';

/** Footer/header button rectangles, shared with the input hit test. */
export function buttons(state) {
  const list = [];
  SCENES.forEach((scene, i) => {
    list.push({ id: `scene-${i}`, x: 32 + i * 196, y: 596, w: 184, h: 52, label: scene.name });
  });
  list.push({ id: 'hint', x: 836, y: 596, w: 128, h: 52, label: `HINT ×${state.hintsLeft}` });
  list.push({ id: 'lens', x: 976, y: 596, w: 128, h: 52, label: state.lensOn ? 'LENS ON' : '2× LENS' });
  list.push({ id: 'pause', x: 1116, y: 596, w: 60, h: 52, label: state.paused ? '▶' : '❚❚' });
  list.push({ id: 'sound', x: 1188, y: 596, w: 60, h: 52, label: state.muted ? '✕♪' : '♪' });
  if (state.screen === 'clear' || state.screen === 'timeup' || state.screen === 'campaign') {
    const top = state.screen === 'campaign' ? 512 : 452;
    list.push({ id: 'primary', x: 490, y: top, w: 300, h: 58, label: 'primary' });
    list.push({ id: 'secondary', x: 490, y: top + 70, w: 300, h: 46, label: 'secondary' });
  }
  return list;
}

function panelFrame(ctx, x) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  rr(ctx, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 20);
  ctx.fillStyle = '#241d47';
  ctx.fill();
  ctx.restore();
  rr(ctx, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 20);
  ctx.strokeStyle = 'rgba(185,179,217,0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

/** "THE ORIGINAL" / "THE IMPOSTOR" chip, drawn over the painted panel. */
function panelChip(ctx, x, label, accent) {
  ctx.save();
  rr(ctx, x + 14, PANEL_Y + 12, label.length * 8.6 + 26, 26, 13);
  ctx.fillStyle = 'rgba(16,12,38,0.72)';
  ctx.fill();
  circle(ctx, x + 28, PANEL_Y + 25, 4.5, accent);
  text(ctx, label, x + 40, PANEL_Y + 26, 13.5, INK, { weight: 800, align: 'left', spacing: 1.6 });
  ctx.restore();
}

function drawMarker(ctx, x, y, r, number, age, t) {
  const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
  const rad = Math.max(24, r * 0.92) * pop;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.4;
  ctx.shadowColor = 'rgba(255,190,60,0.8)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, rad + 5 + Math.sin(t * 3 + number) * 1.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // number badge
  const bx = x + rad * 0.72;
  const by = y - rad * 0.72;
  circle(ctx, bx, by, 11, GOLD);
  ctx.save();
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  text(ctx, String(number), bx, by + 0.5, 13, '#4a3608', { weight: 800 });
}

function drawHeader(ctx, state, t) {
  // title block
  text(ctx, 'TWO TIDES', 34, 34, 34, INK, { weight: 900, align: 'left', spacing: 2 });
  text(ctx, 'SPOT THE DIFFERENCE', 36, 64, 14.5, GOLD, { weight: 800, align: 'left', spacing: 4.4 });
  const scene = SCENES[state.sceneIndex];
  text(ctx, `ROUND ${state.sceneIndex + 1} OF 4 · ${scene.name.toUpperCase()}`, 36, 86, 12.5, DIM, { weight: 700, align: 'left', spacing: 1.6 });
  // center counter pill
  const left = state.dealt.length - state.found.size;
  const pop = state.counterPop > 0 ? 1 + state.counterPop * 0.55 : 1;
  ctx.save();
  ctx.translate(640, 46);
  ctx.scale(pop, pop);
  rr(ctx, -118, -34, 236, 68, 34);
  ctx.fillStyle = left === 0 ? 'rgba(63,191,174,0.92)' : 'rgba(36,29,71,0.92)';
  ctx.fill();
  ctx.strokeStyle = left === 0 ? TEAL : 'rgba(255,215,106,0.75)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  text(ctx, left === 0 ? 'ALL FOUND!' : `${left} LEFT`, 0, -6, 34, left === 0 ? '#0d2b26' : GOLD, { weight: 900, spacing: 1 });
  text(ctx, `${state.found.size} / ${state.dealt.length} FOUND`, 0, 19, 13, left === 0 ? '#0d2b26' : DIM, { weight: 800, spacing: 2.2 });
  ctx.restore();
  // progress dots
  const dotY = 92;
  const total = state.dealt.length;
  for (let i = 0; i < total; i++) {
    const dx = 640 + (i - (total - 1) / 2) * 22;
    if (i < state.found.size) {
      circle(ctx, dx, dotY, 6, GOLD);
      text(ctx, '✓', dx, dotY + 0.5, 9, '#4a3608', { weight: 900 });
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(185,179,217,0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(dx, dotY, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // timer + score (right)
  const frac = Math.max(0, state.timeLeft / scene.seconds);
  const danger = state.timeLeft <= 15 && state.screen === 'play';
  const barColor = frac > 0.5 ? TEAL : frac > 0.25 ? '#f2c14e' : '#ff6b5e';
  text(ctx, 'TIME', 1246, 20, 12, DIM, { weight: 800, align: 'right', spacing: 2.4 });
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  ctx.save();
  if (danger) ctx.globalAlpha = 0.72 + Math.sin(t * 9) * 0.28;
  text(ctx, clock, 1246, 46, 36, danger ? '#ff8a7a' : INK, { weight: 900, align: 'right' });
  ctx.restore();
  rr(ctx, 1010, 68, 236, 13, 6.5);
  ctx.fillStyle = 'rgba(185,179,217,0.22)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, 1010, 68, Math.max(13, 236 * frac), 13, 6.5);
    ctx.fillStyle = barColor;
    ctx.fill();
  }
  text(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, 1246, 94, 15, GOLD, { weight: 800, align: 'right', spacing: 1.2 });
  // combo pill
  if (state.combo > 1 && state.screen === 'play') {
    const mult = state.comboMult;
    ctx.save();
    rr(ctx, 858, 24, 128, 44, 22);
    ctx.fillStyle = 'rgba(255,138,107,0.16)';
    ctx.fill();
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, `COMBO ×${mult}`, 922, 40, 17, CORAL, { weight: 900 });
    rr(ctx, 876, 55, 92, 5, 2.5);
    ctx.fillStyle = 'rgba(255,138,107,0.3)';
    ctx.fill();
    rr(ctx, 876, 55, 92 * Math.max(0, state.comboTimer / 10), 5, 2.5);
    ctx.fillStyle = CORAL;
    ctx.fill();
    ctx.restore();
  }
}

function drawFooter(ctx, state) {
  for (const b of buttons(state)) {
    if (b.id === 'primary' || b.id === 'secondary') continue;
    const isScene = b.id.startsWith('scene-');
    const active = (isScene && Number(b.id.slice(6)) === state.sceneIndex) || (b.id === 'lens' && state.lensOn);
    const hover = state.hoverButton === b.id;
    rr(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.fillStyle = active ? 'rgba(255,215,106,0.92)' : hover ? 'rgba(66,56,120,0.95)' : 'rgba(36,29,71,0.92)';
    ctx.fill();
    ctx.strokeStyle = active ? GOLD : 'rgba(185,179,217,0.4)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    if (isScene) {
      const idx = Number(b.id.slice(6));
      const short = ['Harbor Dawn', 'Night Market', 'Observatory', 'Bookshop Lane'][idx];
      text(ctx, `${idx + 1} · ${short}`, b.x + b.w / 2, b.y + 19, 15.5, active ? '#4a3608' : INK, { weight: 800 });
      const stars = state.stars[idx] || 0;
      text(ctx, `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}  ${SCENES[idx].pick} to find`,
        b.x + b.w / 2, b.y + 39, 12.5, active ? '#7a5a14' : DIM, { weight: 700 });
    } else if (b.id === 'hint') {
      text(ctx, '✦ HINT', b.x + b.w / 2, b.y + 19, 16, INK, { weight: 800 });
      text(ctx, `${state.hintsLeft} left · H`, b.x + b.w / 2, b.y + 39, 12.5, DIM, { weight: 700 });
    } else if (b.id === 'lens') {
      text(ctx, '◎ 2× LENS', b.x + b.w / 2, b.y + 19, 16, active ? '#4a3608' : INK, { weight: 800 });
      text(ctx, 'both panels · M', b.x + b.w / 2, b.y + 39, 12.5, active ? '#7a5a14' : DIM, { weight: 700 });
    } else {
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 19, INK, { weight: 800 });
    }
  }
  text(ctx, 'Click a difference in either picture · Arrow keys + Enter work too · Wrong click −4s · H hint · M lens · P pause · R restart',
    640, 676, 14.5, DIM, { weight: 600 });
  const scene = SCENES[state.sceneIndex];
  text(ctx, scene.tagline, 640, 700, 14, 'rgba(185,179,217,0.75)', { weight: 600 });
}

function drawLens(ctx, state) {
  if (!state.lensOn || !state.pointer.inside || state.screen !== 'play') return;
  const { x, y } = state.pointer.scene; // scene coords, shared by both panels
  const R = 70;
  const zoom = 2.2;
  for (let p = 0; p < 2; p++) {
    const cx = PANEL_X[p] + x;
    const cy = PANEL_Y + y;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    const src = state.panelCanvas[p];
    const sw = (R * 2 / zoom) * state.panelScale;
    ctx.drawImage(src,
      (x - R / zoom) * state.panelScale, (y - R / zoom) * state.panelScale, sw, sw,
      cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3.4;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // crosshair inside lens
    line(ctx, cx - 12, cy, cx + 12, cy, 'rgba(255,215,106,0.85)', 1.8);
    line(ctx, cx, cy - 12, cx, cy + 12, 'rgba(255,215,106,0.85)', 1.8);
    text(ctx, '2.2×', cx, cy - R - 12, 13, GOLD, { weight: 800 });
  }
}

function drawOverlayCard(ctx, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,28,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2 - 16;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#241d47';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 24);
  ctx.strokeStyle = 'rgba(255,215,106,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  return { x, y };
}

function overlayButtons(ctx, state, primaryLabel, secondaryLabel) {
  for (const b of buttons(state)) {
    if (b.id !== 'primary' && b.id !== 'secondary') continue;
    const primary = b.id === 'primary';
    rr(ctx, b.x, b.y, b.w, b.h, 16);
    ctx.fillStyle = primary ? GOLD : 'rgba(66,56,120,0.9)';
    ctx.fill();
    if (!primary) {
      ctx.strokeStyle = 'rgba(185,179,217,0.5)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    text(ctx, primary ? primaryLabel : secondaryLabel, b.x + b.w / 2, b.y + b.h / 2 + 1,
      primary ? 20 : 16, primary ? '#4a3608' : INK, { weight: 800 });
  }
}

function starRow(ctx, x, y, stars, size = 30) {
  for (let i = 0; i < 3; i++) {
    text(ctx, i < stars ? '★' : '☆', x + (i - 1) * (size + 12), y, size, i < stars ? GOLD : 'rgba(185,179,217,0.5)', { weight: 900 });
  }
}

function drawOverlays(ctx, state, t) {
  if (state.paused && state.screen === 'play') {
    const { y } = drawOverlayCard(ctx, 440, 220);
    text(ctx, 'PAUSED', 640, y + 78, 40, INK, { weight: 900, spacing: 3 });
    text(ctx, 'The tide waits for no one. Well — just this once.', 640, y + 126, 16, DIM, { weight: 600 });
    text(ctx, 'Press P or ▶ to keep hunting', 640, y + 164, 15, GOLD, { weight: 700 });
    return;
  }
  if (state.screen === 'clear') {
    const scene = SCENES[state.sceneIndex];
    const { y } = drawOverlayCard(ctx, 560, 460);
    sparkle(ctx, 470, y + 52, 10, GOLD, 0.9);
    sparkle(ctx, 812, y + 66, 8, GOLD, 0.8);
    text(ctx, `${scene.name.toUpperCase()} — SOLVED!`, 640, y + 56, 30, INK, { weight: 900, spacing: 1 });
    starRow(ctx, 640, y + 112, state.lastStars, 38);
    text(ctx, `All ${scene.pick} differences found with ${Math.ceil(state.timeLeft)}s to spare`, 640, y + 162, 17, DIM, { weight: 600 });
    text(ctx, `Time bonus +${state.lastBonus} · Mistakes ${state.mistakes} · Hints used ${3 - state.hintsLeft}`, 640, y + 192, 15.5, DIM, { weight: 600 });
    text(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, 640, y + 236, 26, GOLD, { weight: 900 });
    const done = state.cleared.size === SCENES.length;
    let nextName = '';
    if (!done) {
      let next = state.sceneIndex;
      do { next = (next + 1) % SCENES.length; } while (state.cleared.has(next));
      nextName = SCENES[next].name.toUpperCase();
    }
    overlayButtons(ctx, state, done ? 'SEE THE WHOLE JOURNEY →' : `NEXT: ${nextName} →`, 'Replay this scene (R)');
  } else if (state.screen === 'timeup' || state.screen === 'study') {
    const scene = SCENES[state.sceneIndex];
    const left = state.dealt.length - state.found.size;
    const { y } = drawOverlayCard(ctx, 560, 460);
    text(ctx, 'THE TIDE TURNED…', 640, y + 62, 34, '#ff8a7a', { weight: 900, spacing: 1 });
    text(ctx, `${left} difference${left === 1 ? '' : 's'} in ${scene.name} stayed hidden.`, 640, y + 116, 18, INK, { weight: 600 });
    text(ctx, 'They are circled in coral — study them, then dive back in.', 640, y + 148, 15.5, DIM, { weight: 600 });
    text(ctx, `Found ${state.found.size} / ${state.dealt.length} · Mistakes ${state.mistakes}`, 640, y + 196, 16, DIM, { weight: 700 });
    text(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, 640, y + 240, 26, GOLD, { weight: 900 });
    overlayButtons(ctx, state, 'TRY AGAIN (R)', 'Study the missed ones');
  } else if (state.screen === 'campaign') {
    const { y } = drawOverlayCard(ctx, 880, 560);
    text(ctx, 'THE WHOLE COAST, SOLVED', 640, y + 52, 36, INK, { weight: 900, spacing: 1 });
    text(ctx, `${TOTAL_DIFFS} / ${TOTAL_DIFFS} FOUND · FOUR SCENES · ONE COBALT PAPER BOAT`, 640, y + 90, 15, GOLD, { weight: 800, spacing: 2 });
    // scene thumbnails painted live from each scene
    SCENES.forEach((scene, i) => {
      const tx = 640 + (i - 1.5) * 204;
      ctx.save();
      rr(ctx, tx - 96, y + 118, 192, 156, 14);
      ctx.clip();
      ctx.translate(tx - 96, y + 118);
      ctx.scale(192 / PANEL_W, 156 / PANEL_H);
      scene.paint(ctx, new Set(), 2.4);
      ctx.restore();
      rr(ctx, tx - 96, y + 118, 192, 156, 14);
      ctx.strokeStyle = 'rgba(185,179,217,0.45)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      text(ctx, scene.name, tx, y + 296, 15, INK, { weight: 800 });
      starRow(ctx, tx, y + 326, state.stars[i] || 0, 22);
    });
    text(ctx, `TOTAL SCORE ${state.score.toLocaleString('en-US')}`, 640, y + 386, 30, GOLD, { weight: 900 });
    text(ctx, state.bestScore > 0 ? `Best journey ${state.bestScore.toLocaleString('en-US')} · Replay any scene to chase three stars everywhere` : 'Replay any scene to chase three stars everywhere',
      640, y + 422, 15, DIM, { weight: 600 });
    overlayButtons(ctx, state, 'SAIL THE COAST AGAIN', 'Replay Rainy Bookshop Lane');
  }
}

/** Draw the whole frame. Panels are pre-painted into state.panelCanvas. */
export function drawFrame(ctx, state, t) {
  // backdrop: deep indigo with a slow aurora wash and grain stars
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#171233');
  g.addColorStop(0.6, '#1e1845');
  g.addColorStop(1, '#241a4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  glow(ctx, 180, 60, 340, '#3fbfae', 0.10);
  glow(ctx, 1120, 660, 360, '#e85d75', 0.09);
  glow(ctx, 640, 360, 520, '#7a5ba6', 0.08);

  drawHeader(ctx, state, t);

  const shakeX = state.shake > 0 ? Math.sin(t * 70) * 7 * state.shake : 0;
  for (let p = 0; p < 2; p++) {
    const x = PANEL_X[p] + (state.shakePanel === p ? shakeX : 0);
    panelFrame(ctx, x);
    ctx.save();
    rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 16);
    ctx.clip();
    ctx.drawImage(state.panelCanvas[p], x, PANEL_Y, PANEL_W, PANEL_H);
    ctx.restore();
    panelChip(ctx, x, p === 0 ? 'THE ORIGINAL' : 'THE IMPOSTOR', p === 0 ? TEAL : CORAL);
  }

  // hint pulse + found markers + missed markers, mirrored on both panels
  for (let p = 0; p < 2; p++) {
    const x0 = PANEL_X[p] + (state.shakePanel === p ? shakeX : 0);
    if (state.hintPulse) {
      const hp = state.hintPulse;
      const phase = (t * 1.4) % 1;
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.95 - phase * 0.5;
      ctx.beginPath();
      ctx.arc(x0 + hp.x, PANEL_Y + hp.y, 18 + phase * 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(x0 + hp.x, PANEL_Y + hp.y, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      sparkle(ctx, x0 + hp.x, PANEL_Y + hp.y - 26, 8, GOLD, 0.95);
    }
    state.foundOrder.forEach((diff, i) => {
      drawMarker(ctx, x0 + diff.x, PANEL_Y + diff.y, diff.r, i + 1, state.now - (state.foundAt.get(diff.id) || 0), t);
    });
    if (state.screen === 'timeup' || state.screen === 'study') {
      for (const diff of state.dealt) {
        if (state.found.has(diff.id)) continue;
        ctx.save();
        ctx.strokeStyle = '#ff8a7a';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.arc(x0 + diff.x, PANEL_Y + diff.y, Math.max(24, diff.r * 0.92), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    // wrong-click X
    if (state.wrongMark && state.wrongMark.panel === p) {
      const wm = state.wrongMark;
      const age = state.now - wm.at;
      if (age < 0.7) {
        const x = x0 + wm.x;
        const y = PANEL_Y + wm.y;
        ctx.save();
        ctx.globalAlpha = 1 - age / 0.7;
        ctx.strokeStyle = '#ff6b5e';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        const s = 15;
        line(ctx, x - s, y - s, x + s, y + s, '#ff6b5e', 5);
        line(ctx, x + s, y - s, x - s, y + s, '#ff6b5e', 5);
        ctx.strokeStyle = 'rgba(255,107,94,0.7)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(x, y, 20 + age * 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // particles + floaters (screen space)
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - pt.age / pt.life);
    if (pt.spark) sparkle(ctx, pt.x, pt.y, pt.size, pt.color);
    else circle(ctx, pt.x, pt.y, pt.size, pt.color);
    ctx.restore();
  }
  for (const fl of state.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - fl.age / fl.life);
    text(ctx, fl.text, fl.x, fl.y - fl.age * 44, fl.size, fl.color, { weight: 900 });
    ctx.restore();
  }

  // keyboard reticle
  if (state.reticle.visible && state.screen === 'play') {
    for (let p = 0; p < 2; p++) {
      const x = PANEL_X[p] + state.reticle.x;
      const y = PANEL_Y + state.reticle.y;
      const active = p === state.reticle.panel;
      ctx.save();
      ctx.strokeStyle = active ? GOLD : 'rgba(255,215,106,0.45)';
      ctx.lineWidth = active ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.stroke();
      line(ctx, x - 24, y, x - 9, y, ctx.strokeStyle, ctx.lineWidth);
      line(ctx, x + 9, y, x + 24, y, ctx.strokeStyle, ctx.lineWidth);
      line(ctx, x, y - 24, x, y - 9, ctx.strokeStyle, ctx.lineWidth);
      line(ctx, x, y + 9, x, y + 24, ctx.strokeStyle, ctx.lineWidth);
      ctx.restore();
    }
  }

  drawLens(ctx, state);
  drawFooter(ctx, state);

  // toast line (scene intro / last find label)
  if (state.toast && state.now - state.toast.at < 2.6 && state.screen === 'play') {
    const age = state.now - state.toast.at;
    ctx.save();
    ctx.globalAlpha = age < 0.25 ? age / 0.25 : age > 2.0 ? (2.6 - age) / 0.6 : 1;
    const w = Math.min(760, state.toast.text.length * 9.4 + 56);
    rr(ctx, 640 - w / 2, PANEL_Y + PANEL_H - 52, w, 40, 20);
    ctx.fillStyle = 'rgba(16,12,38,0.86)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.6)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    text(ctx, state.toast.text, 640, PANEL_Y + PANEL_H - 31, 16.5, INK, { weight: 700 });
    ctx.restore();
  }

  drawOverlays(ctx, state, t);
}
