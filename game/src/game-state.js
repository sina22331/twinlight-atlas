// The rules of the hunt: modes, timers, scoring, hints, stars and the
// cartographer's saved progress. Rendering lives elsewhere; this file only
// decides what a click means and what finishing a page is worth.

import { SCENES, buildScene, buildRemix } from './scenes-data.js';
import { renderPanel } from './scene-render.js';

export const MODES = {
  calm: { name: 'Calm', blurb: 'no clock, no failing' },
  timed: { name: 'Timed', blurb: 'the lantern oil burns down' },
  endless: { name: 'Endless Atlas', blurb: 'fresh ink · keep the streak' },
};

export const FIND_LINES = [
  'There! I knew the ink was lying.',
  'Sharp eyes. The map confesses.',
  'One more thread pulled loose.',
  'Ha! The copyist blinked.',
  'Marked in brass. Onwards.',
  'You read maps like weather.',
];
export const WRONG_LINES = [
  'That part is honest, I checked twice.',
  'No — that one matches. Keep looking.',
  'A smudge, not a secret.',
  'The copyist thanks you for the compliment.',
];
export const HINT_LINES = [
  'My lantern leans this way…',
  'Somewhere in that quarter, I swear it.',
  'Follow the glow, not my finger.',
];

const SAVE_KEY = 'twinlight-atlas-progress-v1';

export function defaultProgress() {
  return {
    stars: Array(SCENES.length).fill(0),
    bestTimes: Array(SCENES.length).fill(0),
    ink: 0,
    bestStreak: 0,
    pagesDone: 0,
  };
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    const base = defaultProgress();
    if (Array.isArray(parsed.stars)) base.stars = base.stars.map((v, i) => parsed.stars[i] || 0);
    if (Array.isArray(parsed.bestTimes)) base.bestTimes = base.bestTimes.map((v, i) => parsed.bestTimes[i] || 0);
    base.ink = parsed.ink || 0;
    base.bestStreak = parsed.bestStreak || 0;
    base.pagesDone = parsed.pagesDone || 0;
    return base;
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // A hosted frame may refuse storage; the hunt goes on regardless.
  }
}

export function sceneUnlocked(progress, index) {
  return index === 0 || progress.stars[index - 1] > 0 || progress.stars[index] > 0;
}

export function timeLimitFor(mode, diffCount) {
  if (mode === 'timed') return 75 + diffCount * 13;
  if (mode === 'endless') return 60 + diffCount * 9;
  return 0;
}

export function createState() {
  return {
    screen: 'atlas',
    overlay: null,
    mode: 'calm',
    sceneIndex: 0,
    scene: null,
    panels: null,
    found: new Map(),
    mistakes: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    combo: 0,
    bestCombo: 0,
    score: 0,
    elapsed: 0,
    timeLeft: 0,
    timeLimit: 0,
    streak: 0,
    remixSeed: 1,
    hint: null,
    speech: { text: 'Two maps, one liar. Find every difference.', pose: 'point', until: 0 },
    settings: { sound: true, reducedMotion: false },
    progress: loadProgress(),
    ledgerIndex: 0,
    lastResult: null,
    frozen: false,
  };
}

export function say(state, text, pose, now, holdSeconds = 3.2) {
  state.speech = { text, pose, until: now + holdSeconds };
}

export function startScene(state, index, mode, now) {
  state.mode = mode;
  state.sceneIndex = index;
  state.screen = 'play';
  state.overlay = null;
  if (mode === 'endless') {
    state.scene = buildRemix(SCENES[index], state.remixSeed * 7919 + index * 131, 9);
  } else {
    state.scene = buildScene(SCENES[index]);
  }
  state.panels = {
    left: renderPanel(state.scene, 'left'),
    right: renderPanel(state.scene, 'right'),
  };
  state.found = new Map();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.score = 0;
  state.elapsed = 0;
  state.timeLimit = timeLimitFor(mode, state.scene.diffs.length);
  state.timeLeft = state.timeLimit;
  state.hint = null;
  const def = SCENES[index];
  say(state, mode === 'endless'
    ? `Fresh ink on ${def.name}. ${state.scene.diffs.length} lies this time.`
    : `${def.name}. ${state.scene.diffs.length} differences hide here.`, 'point', now, 4);
  return state.scene;
}

export function remainingCount(state) {
  return state.scene ? state.scene.diffs.length - state.found.size : 0;
}

// A click in scene units on either map. Returns what it meant.
export function registerMark(state, x, y, now) {
  if (!state.scene || state.overlay) return { type: 'ignored' };
  let best = null;
  let bestDist = Infinity;
  for (const diff of state.scene.diffs) {
    let d = Infinity;
    for (const h of [...(diff.hits || []), ...(diff.hits2 || [])]) {
      d = Math.min(d, Math.hypot(x - h.x, y - h.y) - h.r);
    }
    if (d < 0 && d < bestDist) { best = diff; bestDist = d; }
  }
  if (best && !state.found.has(best.id)) {
    state.found.set(best.id, now);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    const hintRefill = state.found.size % 3 === 0 && state.hintsLeft < 5;
    if (hintRefill) state.hintsLeft += 1;
    if (state.hint && state.hint.diffId === best.id) state.hint = null;
    const done = remainingCount(state) === 0;
    return { type: 'found', diff: best, points, done, hintRefill };
  }
  if (best && state.found.has(best.id)) return { type: 'already', diff: best };
  state.mistakes += 1;
  state.combo = 0;
  let penalty = 0;
  if (state.mode === 'timed') penalty = 5;
  if (state.mode === 'endless') penalty = 4;
  if (penalty) state.timeLeft = Math.max(0, state.timeLeft - penalty);
  return { type: 'wrong', penalty };
}

export function useHint(state, now, preferDiffId = null) {
  if (!state.scene || state.hintsLeft <= 0 || state.overlay) return null;
  const unfound = state.scene.diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return null;
  const diff = unfound.find((d) => d.id === preferDiffId)
    || unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  // The pulse centres near the difference, offset so it never gives it away.
  const angle = Math.random() * Math.PI * 2;
  state.hint = {
    diffId: diff.id,
    x: Math.max(120, Math.min(640, diff.x + Math.cos(angle) * 46)),
    y: Math.max(110, Math.min(510, diff.y + Math.sin(angle) * 38)),
    since: now,
  };
  return state.hint;
}

export function starsFor(state) {
  const par = state.scene.diffs.length * 30;
  const clean = state.mistakes <= 2 && state.hintsUsed === 0;
  const swift = state.mode === 'calm'
    ? state.elapsed <= par
    : state.timeLeft >= state.timeLimit * 0.35;
  if (clean && swift) return 3;
  if (state.mistakes <= 5 && state.hintsUsed <= 2) return 2;
  return 1;
}

// Finish the current page: bank stars, ink and best time; endless rolls on.
export function completeScene(state) {
  const stars = starsFor(state);
  const timeBonus = state.mode === 'calm' ? 0 : Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  const inkEarned = 20 + stars * 15 + state.bestCombo * 2;
  const result = {
    sceneIndex: state.sceneIndex,
    stars,
    score: state.score,
    timeBonus,
    inkEarned,
    elapsed: state.elapsed,
    mistakes: state.mistakes,
    hintsUsed: state.hintsUsed,
    bestCombo: state.bestCombo,
    mode: state.mode,
    streak: state.streak,
  };
  if (state.mode !== 'endless') {
    const p = state.progress;
    p.stars[state.sceneIndex] = Math.max(p.stars[state.sceneIndex], stars);
    if (!p.bestTimes[state.sceneIndex] || state.elapsed < p.bestTimes[state.sceneIndex]) {
      p.bestTimes[state.sceneIndex] = Math.round(state.elapsed);
    }
    p.ink += inkEarned;
    p.pagesDone += 1;
    saveProgress(p);
  } else {
    state.progress.ink += inkEarned;
    state.progress.bestStreak = Math.max(state.progress.bestStreak, state.streak + 1);
    saveProgress(state.progress);
  }
  state.lastResult = result;
  return result;
}

// Advance clocks. Returns 'timeout' when a timed lantern burns out.
export function tickState(state, dt) {
  if (state.screen !== 'play' || state.overlay || state.frozen) return null;
  state.elapsed += dt;
  if (state.mode !== 'calm') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      return 'timeout';
    }
  }
  return null;
}
