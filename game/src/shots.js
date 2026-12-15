// shots.js — deterministic screenshot staging behind ?shot=cover|harbor|
// observatory|complete. Each stage deals a fixed seed and plays the real
// rules forward (marks found, sets the clock and combo), so a screenshot is
// exactly what a moment of real play looks like, reproducible frame for frame.

export const SHOT_NAMES = ['cover', 'harbor', 'observatory', 'complete'];

/**
 * Stage `name` on the game via its own actions. `game` exposes startScene,
 * markFound, and the mutable state; returns true when a shot was staged
 * (the main loop then freezes time so the frame is stable).
 */
export function stageShot(name, game) {
  const { state } = game;
  if (name === 'cover') {
    // Night Market mid-hunt: 4 of 9 found, 5 left, clock in the red.
    game.startScene(1, 20261215);
    state.score = 1450;
    for (let i = 0; i < 4; i++) game.markFound(state.dealt[i], { silent: true, aged: 2 });
    state.timeLeft = 34;
    state.combo = 5;
    state.comboMult = 2;
    state.comboTimer = 6.5;
    state.hintsLeft = 2;
    state.toast = null;
    return true;
  }
  if (name === 'harbor') {
    // Harbor Dawn, the gentle opener, two finds in.
    game.startScene(0, 20261215);
    state.score = 225;
    for (let i = 0; i < 2; i++) game.markFound(state.dealt[i], { silent: true, aged: 2 });
    state.timeLeft = 96;
    state.combo = 2;
    state.comboMult = 1.25;
    state.comboTimer = 8;
    state.toast = null;
    return true;
  }
  if (name === 'observatory') {
    // Winter Observatory near the end: 8 of 11 found, twin lens open.
    game.startScene(2, 20261215);
    state.score = 2680;
    for (let i = 0; i < 8; i++) game.markFound(state.dealt[i], { silent: true, aged: 2 });
    state.timeLeft = 58;
    state.combo = 3;
    state.comboMult = 1.5;
    state.comboTimer = 7.2;
    state.hintsLeft = 1;
    state.lensOn = true;
    state.pointer.inside = true;
    state.pointer.panel = 1;
    state.pointer.scene = { x: 415, y: 178 }; // aim the twin lens at dome + telescope
    state.toast = null;
    return true;
  }
  if (name === 'complete') {
    // The campaign summary: four scenes, stars, 39 of 39.
    game.startScene(3, 20261215);
    state.stars = [3, 3, 2, 3];
    state.cleared = new Set([0, 1, 2, 3]);
    state.sceneScores = [1500, 1600, 1300, 1440];
    state.sceneScore = 0;
    state.score = 5840;
    state.bestScore = 5840;
    state.screen = 'campaign';
    state.toast = null;
    return true;
  }
  return false;
}
