// main.js — Two Tides: Spot the Difference.
// A four-scene coastal journey (Harbor Dawn → Night Market → Winter
// Observatory → Rainy Bookshop Lane), 39 differences in all. Each scene is
// painted twice from one illustration: the impostor panel carries a dealt
// set of changes. Find them before the tide (the clock) turns.
// Boot, state, input and the game loop live here; drawing is render.js.
import { PANEL_W, PANEL_H } from './paint.js';
import { SCENES, dealRound } from './scenes.js';
import { VIEW_W, VIEW_H, PANEL_X, PANEL_Y, buttons, drawFrame } from './render.js';
import { stageShot } from './shots.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const FIXED_SEED = params.has('seed') ? Number(params.get('seed')) : null;

// localStorage can throw (blocked storage, sandboxed frames) or hold stale
// data; the game must boot regardless, so every access is guarded.
const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* play on */ }
  },
};

const state = {
  screen: 'play', // play | clear | timeup | campaign
  sceneIndex: 0,
  seed: 1,
  dealt: [],
  changed: new Set(),
  found: new Set(),
  foundOrder: [],
  foundAt: new Map(),
  timeLeft: 0,
  score: 0,
  sceneScores: [0, 0, 0, 0], // committed score per cleared scene this journey
  sceneScore: 0,             // score earned in the current scene run
  cleared: new Set(),        // scenes cleared this journey (campaign claim)
  replaying: false,
  bestScore: Number(store.get('two-tides-best', 0)) || 0,
  stars: (() => { const s = store.get('two-tides-stars', [0, 0, 0, 0]); return Array.isArray(s) && s.length === 4 ? s : [0, 0, 0, 0]; })(),
  combo: 0,
  comboMult: 1,
  comboTimer: 0,
  hintsLeft: 3,
  hintPulse: null,
  hintUntil: 0,
  mistakes: 0,
  paused: false,
  muted: false,
  lensOn: false,
  pointer: { inside: false, panel: 0, scene: { x: PANEL_W / 2, y: PANEL_H / 2 }, view: { x: 0, y: 0 } },
  reticle: { visible: false, panel: 0, x: PANEL_W / 2, y: PANEL_H / 2 },
  hoverButton: null,
  particles: [],
  floaters: [],
  wrongMark: null,
  shake: 0,
  shakePanel: -1,
  counterPop: 0,
  toast: null,
  lastStars: 0,
  lastBonus: 0,
  now: 0,
  frozen: false,
  panelCanvas: [document.createElement('canvas'), document.createElement('canvas')],
  panelScale: 2,
};
for (const c of state.panelCanvas) {
  c.width = PANEL_W * state.panelScale;
  c.height = PANEL_H * state.panelScale;
}

function announce(msg) { if (statusEl) statusEl.textContent = msg; }
function toast(text) { state.toast = { text, at: state.now }; }

/** Total score = committed scene scores + the current run. Replaying a
 *  cleared scene swaps its old contribution out until it is cleared again,
 *  so restarting or tab-hopping can never farm points. */
function syncScore() {
  const committed = state.sceneScores.reduce((a, b) => a + b, 0);
  const swappedOut = state.replaying ? state.sceneScores[state.sceneIndex] : 0;
  state.score = Math.max(0, committed - swappedOut + state.sceneScore);
}

function startScene(index, seed = FIXED_SEED ?? (Math.random() * 1e9) | 0) {
  const scene = SCENES[index];
  state.sceneIndex = index;
  state.seed = seed;
  state.dealt = dealRound(scene, seed);
  state.changed = new Set(state.dealt.map((d) => d.id));
  state.found = new Set();
  state.foundOrder = [];
  state.foundAt = new Map();
  state.timeLeft = scene.seconds;
  state.combo = 0;
  state.comboMult = 1;
  state.comboTimer = 0;
  state.hintsLeft = 3;
  state.hintPulse = null;
  state.mistakes = 0;
  state.paused = false;
  state.screen = 'play';
  state.wrongMark = null;
  state.shake = 0;
  state.particles = [];
  state.floaters = [];
  state.sceneScore = 0;
  state.replaying = state.cleared.has(index);
  syncScore();
  toast(`${scene.name} — find ${scene.pick} differences. ${scene.tagline}`);
  announce(`${scene.name}. Find ${scene.pick} differences in ${scene.seconds} seconds.`);
}

function burst(x, y, colors, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const sp = 60 + Math.random() * 150;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 46,
      age: 0,
      life: 0.65 + Math.random() * 0.5,
      size: 2.4 + Math.random() * 3.6,
      color: colors[i % colors.length],
      spark: i % 4 === 0,
    });
  }
}

function markFound(diff, { silent = false, aged = 0, panel = 1 } = {}) {
  if (state.found.has(diff.id)) return;
  state.found.add(diff.id);
  state.foundOrder.push(diff);
  state.foundAt.set(diff.id, state.now - aged);
  state.counterPop = 1;
  if (state.hintPulse && state.hintPulse.id === diff.id) state.hintPulse = null;
  if (!silent) {
    state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
    state.comboTimer = 10;
    state.comboMult = Math.min(2, 1 + (state.combo - 1) * 0.25);
    const gained = Math.round(100 * state.comboMult);
    state.sceneScore += gained;
    syncScore();
    sfx.playFound(state.combo - 1);
    for (let p = 0; p < 2; p++) {
      burst(PANEL_X[p] + diff.x, PANEL_Y + diff.y, ['#ffd76a', '#3fbfae', '#ff8a6b', '#fdf3dd']);
    }
    state.floaters.push({
      x: PANEL_X[panel] + diff.x, y: PANEL_Y + diff.y - diff.r - 8,
      text: `+${gained}`, size: 24, color: '#ffd76a', age: 0, life: 1.15,
    });
    const left = state.dealt.length - state.found.size;
    toast(left > 0 ? `Found — ${diff.label}. ${left} to go.` : `Found — ${diff.label}. That was the last one!`);
    announce(`Found: ${diff.label}. ${left} left.`);
  }
  if (state.found.size === state.dealt.length && !silent) clearScene();
}

function clearScene() {
  const scene = SCENES[state.sceneIndex];
  state.lastBonus = Math.ceil(state.timeLeft) * 10;
  state.sceneScore += state.lastBonus;
  state.sceneScores[state.sceneIndex] = state.sceneScore;
  state.sceneScore = 0;
  state.cleared.add(state.sceneIndex);
  state.replaying = false;
  syncScore();
  const frac = state.timeLeft / scene.seconds;
  state.lastStars = frac >= 0.35 ? 3 : frac >= 0.12 ? 2 : 1;
  if (state.lastStars > (state.stars[state.sceneIndex] || 0)) {
    state.stars[state.sceneIndex] = state.lastStars;
    store.set('two-tides-stars', state.stars);
  }
  state.screen = 'clear';
  sfx.playClear(state.lastStars);
  for (let i = 0; i < 3; i++) {
    burst(340 + i * 300, 240, ['#ffd76a', '#e85d75', '#3fbfae', '#7a9be0'], 34);
  }
  announce(`${scene.name} solved. ${state.lastStars} stars.`);
}

function timeUp() {
  state.timeLeft = 0;
  state.screen = 'timeup';
  state.combo = 0;
  state.comboMult = 1;
  sfx.playTimeUp();
  announce('Time up. The missed differences are circled.');
}

function wrongClick(panel, x, y) {
  state.mistakes++;
  state.combo = 0;
  state.comboMult = 1;
  state.comboTimer = 0;
  state.sceneScore -= 25;
  syncScore();
  state.timeLeft -= 4;
  state.wrongMark = { panel, x, y, at: state.now };
  state.shake = 1;
  state.shakePanel = panel;
  state.floaters.push({
    x: PANEL_X[panel] + x, y: PANEL_Y + y - 26,
    text: '−4s', size: 22, color: '#ff8a7a', age: 0, life: 1,
  });
  sfx.playWrong();
  announce('Not a difference. Minus four seconds.');
  if (state.timeLeft <= 0) timeUp();
}

function tryMark(panel, x, y) {
  if (state.screen !== 'play' || state.paused) return;
  // Clicking an already-found marker is never punished.
  for (const diff of state.dealt) {
    if (state.found.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= Math.max(30, diff.r)) return;
  }
  let best = null;
  let bestDist = Infinity;
  for (const diff of state.dealt) {
    if (state.found.has(diff.id)) continue;
    const d = Math.hypot(x - diff.x, y - diff.y);
    if (d <= Math.max(30, diff.r) && d < bestDist) { best = diff; bestDist = d; }
  }
  if (best) markFound(best, { panel });
  else wrongClick(panel, x, y);
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  const remaining = state.dealt.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  if (state.hintsLeft <= 0) {
    toast('No hints left in this scene — the lens (M) still works.');
    return;
  }
  state.hintsLeft--;
  state.sceneScore -= 50;
  syncScore();
  const diff = remaining[(Math.random() * remaining.length) | 0];
  state.hintPulse = diff;
  state.hintUntil = state.now + 2.2;
  sfx.playHint();
  toast('A hint glimmers on both pictures…');
  announce('Hint shown on both pictures.');
}

function primaryAction() {
  if (state.screen === 'clear') {
    if (state.cleared.size === SCENES.length) {
      state.screen = 'campaign';
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        store.set('two-tides-best', state.bestScore);
      }
    } else {
      // Sail to the next uncleared scene (wrapping), never claim a
      // campaign that has not actually been sailed.
      let next = state.sceneIndex;
      do { next = (next + 1) % SCENES.length; } while (state.cleared.has(next));
      startScene(next);
    }
  } else if (state.screen === 'timeup') {
    startScene(state.sceneIndex);
  } else if (state.screen === 'campaign') {
    state.sceneScores = [0, 0, 0, 0];
    state.sceneScore = 0;
    state.cleared = new Set();
    startScene(0);
  }
}

function pressButton(id) {
  sfx.playClick();
  if (id.startsWith('scene-')) {
    const idx = Number(id.slice(6));
    if (idx !== state.sceneIndex || state.screen !== 'play') startScene(idx);
  } else if (id === 'hint') useHint();
  else if (id === 'lens') { state.lensOn = !state.lensOn; toast(state.lensOn ? 'Twin lens on — both pictures magnify together.' : 'Lens off.'); }
  else if (id === 'pause') { if (state.screen === 'play') state.paused = !state.paused; }
  else if (id === 'sound') { state.muted = !state.muted; sfx.setMuted(state.muted); }
  else if (id === 'primary') primaryAction();
  else if (id === 'secondary') {
    if (state.screen === 'timeup') {
      // Study view: overlay lifts, missed differences stay circled,
      // the clock stays stopped; scene tabs and R still work.
      state.screen = 'study';
      toast('Study the coral circles — pick a scene below, or press R to retry.');
    } else if (state.screen === 'clear' || state.screen === 'campaign') {
      startScene(state.sceneIndex);
    }
  }
}

// ---------- input ----------
function viewPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const ox = (rect.width - VIEW_W * scale) / 2;
  const oy = (rect.height - VIEW_H * scale) / 2;
  return { x: (ev.clientX - rect.left - ox) / scale, y: (ev.clientY - rect.top - oy) / scale };
}

function panelAt(vx, vy) {
  for (let p = 0; p < 2; p++) {
    const x = vx - PANEL_X[p];
    const y = vy - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { panel: p, x, y };
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const v = viewPoint(ev);
  state.pointer.view = v;
  const hit = panelAt(v.x, v.y);
  state.pointer.inside = !!hit;
  if (hit) {
    state.pointer.panel = hit.panel;
    state.pointer.scene = { x: hit.x, y: hit.y };
    state.reticle.visible = false;
  }
  const b = buttons(state).find((btn) => v.x >= btn.x && v.x <= btn.x + btn.w && v.y >= btn.y && v.y <= btn.y + btn.h);
  state.hoverButton = b ? b.id : null;
  canvas.style.cursor = b ? 'pointer' : hit ? 'crosshair' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  const v = viewPoint(ev);
  const b = buttons(state).find((btn) => v.x >= btn.x && v.x <= btn.x + btn.w && v.y >= btn.y && v.y <= btn.y + btn.h);
  if (b) { pressButton(b.id); return; }
  const hit = panelAt(v.x, v.y);
  if (hit) tryMark(hit.panel, hit.x, hit.y);
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  const step = ev.shiftKey ? 26 : 11;
  const move = (dx, dy) => {
    state.reticle.visible = true;
    state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x + dx));
    state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y + dy));
    state.pointer.scene = { x: state.reticle.x, y: state.reticle.y };
    state.pointer.panel = state.reticle.panel;
    state.pointer.inside = true;
  };
  if (key === 'arrowleft' || key === 'a') { move(-step, 0); ev.preventDefault(); }
  else if (key === 'arrowright' || key === 'd') { move(step, 0); ev.preventDefault(); }
  else if (key === 'arrowup' || key === 'w') { move(0, -step); ev.preventDefault(); }
  else if (key === 'arrowdown' || key === 's') { move(0, step); ev.preventDefault(); }
  else if (key === 'tab') { state.reticle.panel = 1 - state.reticle.panel; state.reticle.visible = true; ev.preventDefault(); }
  else if (key === 'enter' || key === ' ') {
    if (state.screen !== 'play') primaryAction();
    else if (state.reticle.visible) tryMark(state.reticle.panel, state.reticle.x, state.reticle.y);
    ev.preventDefault();
  }
  else if (key === 'h') useHint();
  else if (key === 'm') pressButton('lens');
  else if (key === 'p' || key === 'escape') { if (state.screen === 'play') state.paused = !state.paused; }
  else if (key === 'r') startScene(state.sceneIndex);
  else if (key >= '1' && key <= '4') startScene(Number(key) - 1);
  else if (key === 'n' && state.screen === 'clear') primaryAction();
});

// ---------- loop ----------
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastTs = performance.now();
let lastWholeSecond = -1;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!state.frozen) {
    state.now += dt;
    if (state.screen === 'play' && !state.paused) {
      state.timeLeft -= dt;
      const whole = Math.ceil(state.timeLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole <= 10 && whole > 0) sfx.playTick(whole <= 5);
      }
      if (state.timeLeft <= 0) timeUp();
      if (state.comboTimer > 0) {
        state.comboTimer -= dt;
        if (state.comboTimer <= 0) { state.combo = 0; state.comboMult = 1; }
      }
      if (state.hintPulse && state.now > state.hintUntil) state.hintPulse = null;
    }
    state.shake = Math.max(0, state.shake - dt * 3.2);
    state.counterPop = Math.max(0, state.counterPop - dt * 2.6);
    for (const pt of state.particles) {
      pt.age += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.vx *= 0.985;
    }
    state.particles = state.particles.filter((pt) => pt.age < pt.life);
    for (const fl of state.floaters) fl.age += dt;
    state.floaters = state.floaters.filter((fl) => fl.age < fl.life);
  }
  const t = state.frozen ? 2.4 : state.now;
  // paint both panels (original = no changes, impostor = dealt changes)
  const scene = SCENES[state.sceneIndex];
  for (let p = 0; p < 2; p++) {
    const pc = state.panelCanvas[p].getContext('2d');
    pc.setTransform(state.panelScale, 0, 0, state.panelScale, 0, 0);
    scene.paint(pc, p === 0 ? new Set() : state.changed, t);
  }
  // fit logical view into the window, letterboxed
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  const ox = (canvas.width - VIEW_W * scale) / 2;
  const oy = (canvas.height - VIEW_H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141126';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  drawFrame(ctx, state, t);
  requestAnimationFrame(frame);
}

// ---------- boot ----------
startScene(0);
window.__twoTides = state; // read-only handle for automated play tests
if (SHOT && stageShot(SHOT, { state, startScene, markFound })) {
  state.frozen = true;
  state.now = 10; // markers aged, toast expired
}
requestAnimationFrame(frame);
