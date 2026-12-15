// scenes.js — the four-scene coastal journey and how a round is dealt.
// Each scene owns a pool of designed differences; a round deals `pick` of
// them from a seed, so replays reshuffle the hunt while a seed always
// reproduces the same round (screenshots and shared challenges rely on it).
import { harbor } from './scene-harbor.js';
import { market } from './scene-market.js';
import { observatory } from './scene-observatory.js';
import { bookshop } from './scene-bookshop.js';
import { rng } from './paint.js';

export const SCENES = [harbor, market, observatory, bookshop];
export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.pick, 0); // 39

/** Deal one round: choose `scene.pick` differences from the pool by seed. */
export function dealRound(scene, seed) {
  const rand = rng(seed * 2654435761 + scene.id.length * 97);
  const pool = [...scene.diffs];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, scene.pick);
}
