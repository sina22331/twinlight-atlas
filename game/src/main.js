// Twinlight Atlas — boot, the frame loop, and every action a button, key or
// click can take. The cartographer Wren keeps twelve illustrated pages, each
// copied once by a careless hand; the player finds where the copy lies.

import { SCENES, TOTAL_DIFFS } from './scenes-data.js';
import {
  createState, startScene, registerMark, useHint, completeScene, tickState,
  remainingCount, say, FIND_LINES, WRONG_LINES, HINT_LINES, MODES,
} from './game-state.js';
import { Effects } from './effects.js';
import { AtlasAudio } from './audio.js';
import { drawRoom } from './ui-kit.js';
import { drawAtlas, drawLedger } from './atlas.js';
import { attachInput } from './input.js';
import {
  drawPlay, drawOverlay, panelAt, screenToScene, sceneToScreen,
  PANEL_LEFT, PANEL_RIGHT,
} from './ui-panels.js';
import { clamp, pick, mulberry32 } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = createState();
const effects = new Effects();
const audio = new AtlasAudio();
const view = {
  time: 0,
  timeOverride: null,
  mouse: { x: -100, y: -100 },
  magnifier: { on: false, toggled: false, sx: 380, sy: 310 },
  kb: { active: false, panel: 'left', x: 380, y: 310 },
  overlaySince: 0,
  shake: 0,
};
let regions = [];
let pendingWinAt = 0;
let overlayReturn = null;

function now() {
  return view.timeOverride ?? view.time;
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function setOverlay(name) {
  state.overlay = name;
  view.overlaySince = now();
}

function beginScene(index, mode) {
  effects.clear();
  pendingWinAt = 0;
  view.magnifier.on = false;
  view.magnifier.toggled = false;
  view.kb.active = false;
  startScene(state, index, mode, now());
  announce(`${SCENES[index].name}. ${state.scene.diffs.length} differences to find.`);
}

function finishPage() {
  const result = completeScene(state);
  setOverlay('win');
  audio.stamp();
  say(state, 'Every lie confessed. Stamp it, Wren — stamp it true.', 'happy', now(), 6);
  announce(`Page complete. ${result.stars} stars. Score ${result.score}.`);
}

function markAt(sx, sy, panel) {
  const result = registerMark(state, sx, sy, now());
  if (result.type === 'found') {
    const diff = result.diff;
    effects.burst(diff.x, diff.y);
    effects.floatText(diff.x, diff.y - diff.r - 16, `+${result.points}`, '#ffe9a8', 34);
    if (state.combo >= 3) {
      effects.floatText(diff.x, diff.y + diff.r + 30, `Combo ×${state.combo}`, '#ffb8c8', 27);
    }
    if (result.hintRefill) {
      effects.floatText(diff.x, diff.y + diff.r + (state.combo >= 3 ? 62 : 32), '+1 hint', '#a8e8c8', 26);
    }
    audio.find(state.combo);
    const remain = remainingCount(state);
    if (result.done) {
      say(state, 'That was the last of them!', 'happy', now(), 5);
      pendingWinAt = now() + 0.95;
    } else {
      say(state, `${pick(Math.random, FIND_LINES)} ${remain} remain.`, 'happy', now(), 3.4);
    }
    announce(`Found: ${diff.label}. ${state.found.size} of ${state.scene.diffs.length} found, ${remain} remain.`);
  } else if (result.type === 'wrong') {
    effects.blot(sx, sy, panel);
    audio.wrong();
    if (!state.settings.reducedMotion) view.shake = 0.28;
    const penalty = result.penalty ? ` The oil drops ${result.penalty} seconds.` : '';
    say(state, `${pick(Math.random, WRONG_LINES)}${penalty}`, 'think', now(), 3.4);
    announce(`Not a difference. Mistakes: ${state.mistakes}.`);
  } else if (result.type === 'already') {
    say(state, 'Already ringed in brass, that one.', 'point', now(), 2.4);
  }
  return result;
}

function askHint() {
  const hint = useHint(state, now());
  if (hint) {
    audio.hint();
    say(state, pick(Math.random, HINT_LINES), 'point', now(), 3.4);
    announce('Hint: watch the pulsing quarter of the map.');
  } else if (state.hintsLeft <= 0) {
    say(state, 'My lantern is spent. Find three, and it refills a little.', 'think', now(), 3.4);
  }
}

function dispatch(action, data) {
  audio.wake();
  switch (action) {
    case 'scene':
      if (state.mode === 'endless') {
        state.streak = 0;
        state.remixSeed = Math.floor(Math.random() * 100000) + 1;
      }
      audio.click();
      beginScene(data, state.mode);
      break;
    case 'locked-scene':
      say(state, 'That page is still sealed. Make the one before it true first.', 'think', now(), 3.6);
      audio.wrong();
      break;
    case 'mode':
      state.mode = data;
      audio.click();
      say(state, `${MODES[data].name}. ${MODES[data].blurb}`, 'point', now(), 3.6);
      break;
    case 'ledger':
      state.screen = 'ledger';
      setOverlay(null);
      audio.click();
      break;
    case 'ledger-select':
      state.ledgerIndex = data;
      audio.click();
      break;
    case 'ledger-play':
      beginScene(state.ledgerIndex, state.mode === 'endless' ? 'calm' : state.mode);
      break;
    case 'atlas':
      state.screen = 'atlas';
      setOverlay(null);
      pendingWinAt = 0;
      say(state, 'Twelve pages, and every one of them fibbing. Pick your poison.', 'point', now(), 4);
      audio.click();
      break;
    case 'help':
      overlayReturn = state.overlay;
      setOverlay('help');
      audio.click();
      break;
    case 'close-overlay':
      setOverlay(overlayReturn);
      overlayReturn = null;
      audio.click();
      break;
    case 'pause':
      if (state.screen === 'play') setOverlay('pause');
      break;
    case 'resume':
      setOverlay(null);
      audio.click();
      break;
    case 'restart':
      if (state.mode === 'endless') state.remixSeed += 1;
      beginScene(state.sceneIndex, state.mode);
      break;
    case 'next-scene':
      beginScene(Math.min(SCENES.length - 1, state.sceneIndex + 1), state.mode);
      break;
    case 'next-remix': {
      state.streak += 1;
      state.remixSeed += 1;
      const next = Math.floor(Math.random() * SCENES.length);
      beginScene(next, 'endless');
      break;
    }
    case 'hint':
      askHint();
      break;
    case 'magnifier':
      view.magnifier.toggled = !view.magnifier.toggled;
      view.magnifier.on = view.magnifier.toggled;
      audio.click();
      break;
    case 'inspect':
      setOverlay(state.overlay === 'inspect' ? null : 'inspect');
      audio.click();
      break;
    case 'toggle-sound':
      state.settings.sound = !state.settings.sound;
      audio.setMuted(!state.settings.sound);
      if (state.settings.sound) audio.click();
      break;
    case 'toggle-motion':
      state.settings.reducedMotion = !state.settings.reducedMotion;
      audio.click();
      break;
    default:
      break;
  }
}

function onPointer(x, y) {
  audio.wake();
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      dispatch(r.action, r.data);
      return;
    }
  }
  if (state.screen !== 'play' || state.overlay) return;
  const panel = panelAt(x, y);
  if (!panel) return;
  const rect = panel === 'left' ? PANEL_LEFT : PANEL_RIGHT;
  const scenePoint = screenToScene(rect, x, y);
  view.kb.active = false;
  markAt(scenePoint.x, scenePoint.y, panel);
}

function onMove(x, y) {
  view.mouse.x = x;
  view.mouse.y = y;
  const panel = panelAt(x, y);
  if (panel && state.screen === 'play') {
    const rect = panel === 'left' ? PANEL_LEFT : PANEL_RIGHT;
    const p = screenToScene(rect, x, y);
    view.magnifier.sx = clamp(p.x, 0, 760);
    view.magnifier.sy = clamp(p.y, 0, 620);
  }
}

function onKey(key, down, event) {
  if (key === 'Shift') {
    if (state.screen === 'play' && !state.overlay) {
      view.magnifier.on = down || view.magnifier.toggled;
    }
    return;
  }
  if (!down) return;
  audio.wake();
  const k = key.toLowerCase();
  if (state.screen === 'play') {
    if (k === 'h') askHint();
    else if (k === 'm') dispatch('magnifier');
    else if (k === 'i') dispatch('inspect');
    else if (k === 'p') setOverlay(state.overlay === 'pause' ? null : 'pause');
    else if (k === 'r' && !state.overlay) dispatch('restart');
    else if (key === 'Escape') {
      if (state.overlay) { setOverlay(null); overlayReturn = null; }
      else dispatch('atlas');
    } else if (key.startsWith('Arrow')) {
      event.preventDefault();
      view.kb.active = true;
      const step = event.shiftKey ? 9 : 30;
      if (key === 'ArrowLeft') view.kb.x -= step;
      if (key === 'ArrowRight') view.kb.x += step;
      if (key === 'ArrowUp') view.kb.y -= step;
      if (key === 'ArrowDown') view.kb.y += step;
      view.kb.x = clamp(view.kb.x, 12, 748);
      view.kb.y = clamp(view.kb.y, 12, 608);
      view.magnifier.sx = view.kb.x;
      view.magnifier.sy = view.kb.y;
    } else if (key === 'Tab') {
      event.preventDefault();
      view.kb.active = true;
      view.kb.panel = view.kb.panel === 'left' ? 'right' : 'left';
    } else if ((key === 'Enter' || key === ' ') && view.kb.active && !state.overlay) {
      event.preventDefault();
      markAt(view.kb.x, view.kb.y, view.kb.panel);
    }
  } else if (key === 'Escape' && state.overlay) {
    setOverlay(null);
    overlayReturn = null;
  } else if (key === 'Escape' && state.screen === 'ledger') {
    dispatch('atlas');
  }
}

attachInput(canvas, {
  onPointer,
  onMove,
  onLeave() { view.mouse.x = -100; view.mouse.y = -100; },
  onKey,
});

// ------------------------------------------------------------- shot staging
// Deterministic staged states for the entry screenshots, reached with
// ?shot=cover|atlas|inspect|ledger. The same states a player reaches by
// playing; only the clock is frozen so the frame can be captured.
function stageProgress(stars, ink, pagesDone) {
  state.progress.stars = stars;
  state.progress.ink = ink;
  state.progress.pagesDone = pagesDone;
  state.progress.bestTimes = stars.map((s, i) => (s > 0 ? 96 + i * 17 : 0));
}

function stageFinds(count, recentLast = true) {
  const t = now();
  state.scene.diffs.slice(0, count).forEach((diff, i) => {
    state.found.set(diff.id, t - (recentLast && i === count - 1 ? 0.16 : 2.4));
  });
  state.score = count * 100 + (count - 1) * 25;
  state.combo = Math.min(count, 4);
  state.bestCombo = state.combo;
}

function stageShot(name) {
  view.timeOverride = 40;
  state.frozen = true;
  if (name === 'cover') {
    stageProgress([3, 2, 3, 2, 2, 1, 3, 2, 1, 0, 0, 0], 486, 9);
    beginScene(9, 'timed');
    stageFinds(4);
    state.mistakes = 1;
    state.hintsLeft = 3;
    state.elapsed = 118;
    state.timeLeft = Math.round(state.timeLimit * 0.62);
    const last = state.scene.diffs[3];
    effects.burst(last.x, last.y);
    effects.particles.forEach((p) => { p.t = 0.16; p.x += p.vx * 0.16; p.y += p.vy * 0.16; });
    effects.floatText(last.x + 92, last.y - last.r - 26, '+175', '#ffe9a8', 36);
    effects.floaters[0].t = 0.14;
    say(state, 'Four lies confessed, six still keep their counsel. The oil is burning, mind.', 'point', now(), 999);
  } else if (name === 'atlas') {
    stageProgress([3, 2, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0], 342, 5);
    state.progress.bestStreak = 4;
    state.screen = 'atlas';
    state.mode = 'timed';
    say(state, 'Harbor and market are true. The observatory pages are next, if your eyes are.', 'point', now(), 999);
  } else if (name === 'inspect') {
    stageProgress([3, 2, 3, 2, 2, 1, 0, 0, 0, 0, 0, 0], 410, 6);
    beginScene(6, 'calm');
    stageFinds(5, false);
    state.mistakes = 2;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.elapsed = 164;
    const target = state.scene.diffs[6];
    state.hint = { diffId: target.id, x: target.x + 38, y: target.y - 30, since: now() - 0.4 };
    view.magnifier.on = true;
    view.magnifier.toggled = true;
    view.magnifier.sx = 108;
    view.magnifier.sy = 372;
    setOverlay('inspect');
    say(state, 'Five recorded. My lantern leans toward the sixth…', 'point', now(), 999);
  } else if (name === 'ledger') {
    stageProgress([3, 2, 3, 2, 2, 1, 3, 2, 1, 3, 2, 0], 724, 11);
    state.progress.bestStreak = 6;
    state.screen = 'ledger';
    state.ledgerIndex = 9;
  } else if (name === 'win') {
    stageProgress([3, 2, 3, 2, 2, 1, 3, 2, 1, 0, 0, 0], 486, 9);
    beginScene(9, 'timed');
    stageFinds(10, false);
    state.mistakes = 1;
    state.elapsed = 172;
    state.timeLeft = 83;
    completeScene(state);
    setOverlay('win');
    view.overlaySince = now() - 1.6;
  }
}

const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'));
} else if (params.has('scene')) {
  const index = clamp(Number(params.get('scene')) || 0, 0, SCENES.length - 1);
  beginScene(index, params.get('mode') || 'calm');
} else {
  const done = state.progress.stars.filter((s) => s > 0).length;
  say(state, done > 0
    ? `Welcome back. ${done} of ${SCENES.length} pages are true; the rest still fib.`
    : 'Two maps, one liar. Pick a page and find every difference.', 'point', 0, 999);
}

// ------------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastFrame) / 1000);
  lastFrame = timestamp;
  view.time += dt;
  const t = now();
  if (!state.frozen) {
    const event = tickState(state, dt);
    if (event === 'timeout' && !pendingWinAt) {
      setOverlay('timeout');
      audio.wrong();
      say(state, 'Out of oil. The lies keep the page tonight.', 'think', t, 5);
      announce('Time up.');
    }
    if (pendingWinAt && t >= pendingWinAt) {
      pendingWinAt = 0;
      finishPage();
    }
    effects.update(dt);
    if (view.shake > 0) view.shake = Math.max(0, view.shake - dt);
  }
  regions = [];
  ctx.save();
  if (view.shake > 0 && !state.settings.reducedMotion) {
    const rng = mulberry32(Math.floor(t * 60));
    ctx.translate((rng() - 0.5) * 9 * view.shake * 3, (rng() - 0.5) * 7 * view.shake * 3);
  }
  drawRoom(ctx, t, state.settings.reducedMotion);
  const drawView = { ...view, time: t };
  if (state.screen === 'play' && state.scene) drawPlay(ctx, state, drawView, regions, effects);
  else if (state.screen === 'ledger') drawLedger(ctx, state, drawView, regions);
  else drawAtlas(ctx, state, drawView, regions);
  if (state.screen === 'play') drawOverlay(ctx, state, drawView, regions);
  else if (state.overlay === 'help') drawOverlay(ctx, state, drawView, regions);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing: state, staged starts, marks by
// scene coordinates, and where each difference sits on screen.
window.__twinlight = {
  state,
  effects,
  totalDiffs: TOTAL_DIFFS,
  start(index, mode = 'calm') { state.frozen = false; view.timeOverride = null; beginScene(index, mode); },
  mark(sx, sy, panel = 'left') { return markAt(sx, sy, panel).type; },
  action(name, data) { dispatch(name, data); },
  diffs() {
    if (!state.scene) return [];
    return state.scene.diffs.map((d) => ({
      id: d.id, label: d.label, kind: d.kind, x: d.x, y: d.y, x2: d.x2, y2: d.y2, r: d.r,
      found: state.found.has(d.id), hits: d.hits, hits2: d.hits2,
      left: sceneToScreen(PANEL_LEFT, d.x, d.y),
      right: sceneToScreen(PANEL_RIGHT, d.kind === 'move' ? d.x2 : d.x, d.kind === 'move' ? d.y2 : d.y),
    }));
  },
  snapshot() {
    return {
      screen: state.screen,
      overlay: state.overlay,
      mode: state.mode,
      sceneIndex: state.sceneIndex,
      found: state.found.size,
      total: state.scene ? state.scene.diffs.length : 0,
      remain: remainingCount(state),
      score: state.score,
      mistakes: state.mistakes,
      hintsLeft: state.hintsLeft,
      combo: state.combo,
      timeLeft: Math.round(state.timeLeft),
      elapsed: Math.round(state.elapsed),
      streak: state.streak,
      magnifier: view.magnifier.on,
      stars: [...state.progress.stars],
    };
  },
};
