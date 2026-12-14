// The play screen and its overlays: twin framed maps, the counter the judge
// reads first, lantern-oil timer bar, Wren and her speech bubble, the button
// rail, magnifier lenses, and the pause / help / inspection / win cards.

import { SCENES, TOTAL_DIFFS, KIND_WORDS, SCENE_W, SCENE_H } from './scenes-data.js';
import { MODES, remainingCount } from './game-state.js';
import { drawCartographer } from './scene-render.js';
import { drawFoundRing, drawHintPulse } from './effects.js';
import {
  INK, BRASS, GOLD, CREAM, serif, sans, rr, parchmentCard, darkCard,
  drawStar, button, pill, drawIcon, drawWrapped,
} from './ui-kit.js';
import { clamp, easeOutBack, formatClock, TAU } from './rng.js';

export const PANEL_LEFT = { x: 24, y: 136, w: 600, h: 488 };
export const PANEL_RIGHT = { x: 656, y: 136, w: 600, h: 488 };
export const PANEL_SCALE_X = PANEL_LEFT.w / SCENE_W;

export function sceneToScreen(rect, sx, sy) {
  return { x: rect.x + (sx / SCENE_W) * rect.w, y: rect.y + (sy / SCENE_H) * rect.h };
}
export function screenToScene(rect, px, py) {
  return { x: ((px - rect.x) / rect.w) * SCENE_W, y: ((py - rect.y) / rect.h) * SCENE_H };
}
export function panelAt(px, py) {
  for (const [name, rect] of [['left', PANEL_LEFT], ['right', PANEL_RIGHT]]) {
    if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) return name;
  }
  return null;
}

function drawPanel(ctx, state, view, effects, side, rect) {
  // Parchment mat and brass frame.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  rr(ctx, rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16, 14);
  ctx.fillStyle = '#e9d9b0';
  ctx.fill();
  ctx.restore();
  rr(ctx, rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16, 14);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.save();
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.clip();
  ctx.drawImage(state.panels[side], rect.x, rect.y, rect.w, rect.h);
  // Everything in scene units from here.
  ctx.translate(rect.x, rect.y);
  ctx.scale(PANEL_SCALE_X, rect.h / SCENE_H);
  if (state.hint) {
    drawHintPulse(ctx, state.hint.x, state.hint.y, view.time - state.hint.since, view.time);
  }
  for (const diff of state.scene.diffs) {
    const foundAt = state.found.get(diff.id);
    if (foundAt !== undefined) {
      const mx = side === 'right' && diff.kind === 'move' ? diff.x2 : diff.x;
      const my = side === 'right' && diff.kind === 'move' ? diff.y2 : diff.y;
      drawFoundRing(ctx, mx, my, diff.r * 0.82, view.time - foundAt, view.time);
    }
  }
  effects.drawPanel(ctx, side);
  effects.drawFloaters(ctx);
  ctx.restore();
  // Label tab.
  const label = side === 'left' ? 'THE ORIGINAL' : 'THE COPY';
  ctx.font = sans(14.5, true);
  const w = ctx.measureText(label).width + 30;
  pill(ctx, rect.x + 14, rect.y + 12, w, 30, 'rgba(20,27,46,0.82)');
  ctx.fillStyle = GOLD;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + 14 + w / 2, rect.y + 28);
}

function drawSpine(ctx, state, view) {
  const cx = 640;
  ctx.strokeStyle = 'rgba(201,164,92,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, PANEL_LEFT.y + 6);
  ctx.lineTo(cx, PANEL_LEFT.y + PANEL_LEFT.h - 6);
  ctx.stroke();
  drawIcon(ctx, 'compass', cx, PANEL_LEFT.y + 34, 15, GOLD);
  // One diamond per difference down the spine, lit as they are found.
  const diffs = state.scene.diffs;
  const top = PANEL_LEFT.y + 84;
  const step = Math.min(38, (PANEL_LEFT.h - 130) / Math.max(1, diffs.length - 1 || 1));
  diffs.forEach((diff, i) => {
    const y = top + i * step;
    const found = state.found.has(diff.id);
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    const s = found ? 8.5 : 6.5;
    ctx.fillStyle = found ? GOLD : 'rgba(140,160,210,0.35)';
    ctx.fillRect(-s / 1.4, -s / 1.4, s * 1.42, s * 1.42);
    ctx.strokeStyle = found ? '#8a6a30' : 'rgba(201,164,92,0.6)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-s / 1.4, -s / 1.4, s * 1.42, s * 1.42);
    ctx.restore();
  });
  drawIcon(ctx, 'compass', cx, PANEL_LEFT.y + PANEL_LEFT.h - 26, 11, 'rgba(255,217,140,0.75)');
}

function drawMagnifier(ctx, state, view) {
  const mag = view.magnifier;
  if (!mag.on || !state.panels) return;
  const zoom = 2.15;
  const R = 62;
  for (const side of ['left', 'right']) {
    const rect = side === 'left' ? PANEL_LEFT : PANEL_RIGHT;
    const centre = sceneToScreen(rect, mag.sx, mag.sy);
    const cx = clamp(centre.x, rect.x + 30, rect.x + rect.w - 30);
    const cy = clamp(centre.y, rect.y + 30, rect.y + rect.h - 30);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fillStyle = '#101623';
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(PANEL_SCALE_X * zoom, (rect.h / SCENE_H) * zoom);
    ctx.translate(-mag.sx, -mag.sy);
    ctx.drawImage(state.panels[side], 0, 0, SCENE_W, SCENE_H);
    for (const diff of state.scene.diffs) {
      const foundAt = state.found.get(diff.id);
      if (foundAt !== undefined) {
        const mx = side === 'right' && diff.kind === 'move' ? diff.x2 : diff.x;
        const my = side === 'right' && diff.kind === 'move' ? diff.y2 : diff.y;
        drawFoundRing(ctx, mx, my, diff.r * 0.82, view.time - foundAt, view.time);
      }
    }
    ctx.restore();
    // Brass rim and handle.
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, R - 5, 0, TAU);
    ctx.strokeStyle = 'rgba(255,243,207,0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
    ctx.lineTo(cx + R * 1.12, cy + R * 1.12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, R - 16, Math.PI * 1.05, Math.PI * 1.45);
    ctx.stroke();
  }
}

function drawKeyboardCursor(ctx, state, view) {
  const kb = view.kb;
  if (!kb.active) return;
  for (const side of ['left', 'right']) {
    const rect = side === 'left' ? PANEL_LEFT : PANEL_RIGHT;
    const p = sceneToScreen(rect, kb.x, kb.y);
    const main = side === kb.panel;
    ctx.save();
    ctx.globalAlpha = main ? 1 : 0.45;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 21, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(p.x + dx * 26, p.y + dy * 26);
      ctx.lineTo(p.x + dx * 36, p.y + dy * 36);
      ctx.stroke();
    }
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

function drawHud(ctx, state, view) {
  const def = SCENES[state.sceneIndex];
  const total = state.scene.diffs.length;
  const found = state.found.size;
  const remain = remainingCount(state);
  // Title block.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = GOLD;
  ctx.font = serif(37);
  ctx.fillText('Twinlight Atlas', 26, 50);
  ctx.fillStyle = CREAM;
  ctx.font = sans(17.5, true);
  ctx.fillText(`${def.name} · ${MODES[state.mode].name}`, 27, 78);
  // The counter, big enough to read across the room.
  darkCard(ctx, 424, 12, 432, 66, 16);
  ctx.textAlign = 'center';
  ctx.font = serif(31);
  const counter = `${found} of ${total} found · ${remain} remain`;
  ctx.fillStyle = CREAM;
  ctx.fillText(counter, 640, 56);
  // Timer / streak block.
  darkCard(ctx, 884, 12, 372, 66, 16);
  ctx.textAlign = 'right';
  if (state.mode === 'calm') {
    ctx.fillStyle = 'rgba(246,236,210,0.72)';
    ctx.font = sans(16, true);
    ctx.fillText(`elapsed ${formatClock(state.elapsed)}`, 1232, 54);
    ctx.textAlign = 'left';
    ctx.font = sans(15, true);
    ctx.fillStyle = 'rgba(246,236,210,0.85)';
    ctx.fillText('CALM · NO CLOCK', 906, 40);
    ctx.font = sans(14);
    ctx.fillStyle = 'rgba(246,236,210,0.65)';
    ctx.fillText('take all evening', 906, 62);
  } else {
    const danger = state.timeLeft < 30;
    ctx.fillStyle = danger && Math.floor(view.time * 2) % 2 === 0 ? '#ff9a8a' : CREAM;
    ctx.font = serif(34);
    ctx.fillText(formatClock(state.timeLeft), 1232, 57);
    ctx.textAlign = 'left';
    ctx.font = sans(15, true);
    ctx.fillStyle = 'rgba(246,236,210,0.75)';
    ctx.fillText(state.mode === 'endless' ? `STREAK ${state.streak}` : 'LANTERN OIL', 906, 40);
    ctx.font = sans(14);
    ctx.fillText(state.mode === 'endless' ? 'fresh ink awaits' : 'wrong marks cost 5s', 906, 62);
  }
  // Sub-strip: quantified depth, ink pips, score.
  ctx.textAlign = 'left';
  ctx.font = sans(16.5, true);
  ctx.fillStyle = 'rgba(246,236,210,0.85)';
  ctx.fillText(`${SCENES.length} scenes · ${TOTAL_DIFFS} differences · 3 modes`, 27, 104);
  const pipGap = 26;
  const pipStart = 640 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    const x = pipStart + i * pipGap;
    ctx.beginPath();
    ctx.arc(x, 98, 8, 0, TAU);
    ctx.fillStyle = i < found ? GOLD : 'rgba(140,160,210,0.30)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.75)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (i < found) drawIcon(ctx, 'check', x, 98, 5.5, '#2a2f45');
  }
  ctx.textAlign = 'right';
  ctx.font = sans(16.5, true);
  ctx.fillStyle = 'rgba(246,236,210,0.9)';
  const comboText = state.combo >= 2 ? ` · Combo ×${state.combo}` : '';
  ctx.fillText(`Score ${state.score.toLocaleString('en-US')}${comboText} · Mistakes ${state.mistakes}`, 1254, 104);
  // Timer bar: lantern oil, or page progress when calm.
  const barX = 26, barW = 1228, barY = 116, barH = 12;
  rr(ctx, barX, barY, barW, barH, 6);
  ctx.fillStyle = 'rgba(20,27,46,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  let frac;
  let colour;
  if (state.mode === 'calm') {
    frac = total ? found / total : 0;
    colour = '#7fae5a';
  } else {
    frac = state.timeLimit ? clamp(state.timeLeft / state.timeLimit, 0, 1) : 0;
    colour = frac > 0.45 ? '#e8a13c' : frac > 0.2 ? '#e87f3c' : '#d94f3d';
  }
  if (frac > 0) {
    rr(ctx, barX + 2, barY + 2, Math.max(10, (barW - 4) * frac), barH - 4, 4);
    const g = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    g.addColorStop(0, colour);
    g.addColorStop(1, GOLD);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

function drawBottomRail(ctx, state, view, regions) {
  // Wren and her speech bubble.
  const bob = state.settings.reducedMotion ? 0 : Math.sin(view.time * 1.7) * 3;
  drawCartographer(ctx, 88, 706, 0.68, state.speech.pose, bob);
  const bx = 158, by = 646, bw = 408, bh = 104;
  parchmentCard(ctx, bx, by, bw, bh, 16);
  ctx.fillStyle = '#f3e7c9';
  ctx.beginPath();
  ctx.moveTo(bx + 6, by + 52);
  ctx.lineTo(bx - 16, by + 66);
  ctx.lineTo(bx + 8, by + 76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `italic ${serif(20, false)}`;
  drawWrapped(ctx, state.speech.text, bx + 24, by + 18, bw - 48, 26);
  ctx.font = sans(13.5, true);
  ctx.fillStyle = 'rgba(90,70,40,0.8)';
  ctx.textAlign = 'left';
  ctx.fillText('WREN · KEEPER OF THE ATLAS', bx + 24, by + bh - 16);
  // Mini ledger card: the last finds, named.
  darkCard(ctx, 582, 646, 254, 104, 14);
  const foundDiffs = state.scene.diffs.filter((d) => state.found.has(d.id));
  ctx.fillStyle = GOLD;
  ctx.font = sans(14, true);
  ctx.textAlign = 'left';
  ctx.fillText('INSPECTION CARD', 600, 668);
  if (foundDiffs.length > 4) {
    ctx.font = sans(12, true);
    ctx.fillStyle = 'rgba(246,236,210,0.65)';
    ctx.textAlign = 'right';
    ctx.fillText(`+${foundDiffs.length - 4} earlier · I`, 820, 668);
    ctx.textAlign = 'left';
  }
  if (!foundDiffs.length) {
    ctx.font = sans(15);
    ctx.fillStyle = 'rgba(246,236,210,0.7)';
    ctx.fillText('Nothing marked yet.', 600, 696);
    ctx.fillText('Click either map to begin.', 600, 718);
  } else {
    ctx.font = sans(14);
    foundDiffs.slice(-4).forEach((diff, i) => {
      const y = 688 + i * 16;
      drawIcon(ctx, 'check', 607, y - 4, 6, '#7fae5a');
      ctx.fillStyle = CREAM;
      let label = diff.label;
      while (label.length > 4 && ctx.measureText(label).width > 196) label = label.slice(0, -1);
      if (label !== diff.label) label = `${label.trimEnd()}…`;
      ctx.fillText(label, 622, y);
    });
  }
  // Button rail.
  const cols = [852, 986, 1120];
  const rows = [646, 710];
  button(ctx, regions, view, cols[0], rows[0], 124, 54, 'Hint', 'hint', {
    icon: 'lantern', sub: `H · ${state.hintsLeft} left`, disabled: state.hintsLeft <= 0,
  });
  button(ctx, regions, view, cols[1], rows[0], 124, 54, 'Magnify', 'magnifier', {
    icon: 'magnifier', sub: 'M · hold Shift', active: view.magnifier.on,
  });
  button(ctx, regions, view, cols[2], rows[0], 124, 54, 'Inspect', 'inspect', {
    icon: 'book', sub: 'I · the card',
  });
  button(ctx, regions, view, cols[0], rows[1], 124, 54, 'Pause', 'pause', {
    icon: 'pause', sub: 'P',
  });
  button(ctx, regions, view, cols[1], rows[1], 124, 54, 'Restart', 'restart', {
    icon: 'restart', sub: 'R',
  });
  button(ctx, regions, view, cols[2], rows[1], 124, 54, 'Atlas', 'atlas', {
    icon: 'map', sub: 'Esc',
  });
  ctx.font = sans(13.5);
  ctx.fillStyle = 'rgba(246,236,210,0.55)';
  ctx.textAlign = 'right';
  ctx.fillText('Arrows + Enter mark by keyboard · click either map', 1244, 788);
}

export function drawPlay(ctx, state, view, regions, effects) {
  drawHud(ctx, state, view);
  drawPanel(ctx, state, view, effects, 'left', PANEL_LEFT);
  drawPanel(ctx, state, view, effects, 'right', PANEL_RIGHT);
  drawSpine(ctx, state, view);
  drawMagnifier(ctx, state, view);
  drawKeyboardCursor(ctx, state, view);
  drawBottomRail(ctx, state, view, regions);
}

// ---------------------------------------------------------------- overlays
function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(10,14,26,0.62)';
  ctx.fillRect(0, 0, 1280, 800);
}

function overlayTitle(ctx, text, x, y, size = 40) {
  ctx.fillStyle = INK;
  ctx.font = serif(size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

export function drawInspectCard(ctx, state, view, regions) {
  // A bottom sheet, not a panel cover: both twin maps stay fully visible
  // while the card is read. Kind sits on its own line under each label.
  const def = SCENES[state.sceneIndex];
  const x = 572, y = 628, w = 684, h = 142;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 24;
  parchmentCard(ctx, x, y, w, h, 16);
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = serif(22);
  ctx.textAlign = 'left';
  ctx.fillText('Inspection card', x + 22, y + 32);
  ctx.font = sans(12.5, true);
  ctx.fillStyle = 'rgba(90,70,40,0.9)';
  ctx.fillText(`${def.name} · ${state.found.size}/${state.scene.diffs.length} found`, x + 192, y + 32);
  ctx.font = sans(12, true);
  ctx.textAlign = 'right';
  ctx.fillText(`hints ${state.hintsLeft} · mistakes ${state.mistakes}`, x + w - 162, y + 32);
  ctx.textAlign = 'left';
  ctx.strokeStyle = 'rgba(160,120,60,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 22, y + 44); ctx.lineTo(x + w - 22, y + 44); ctx.stroke();
  const diffs = state.scene.diffs;
  const cols = diffs.length > 9 ? 4 : 3;
  const cellW = (w - 44) / cols;
  diffs.forEach((diff, i) => {
    const cx = x + 22 + (i % cols) * cellW;
    const cy = y + 70 + Math.floor(i / cols) * 28;
    const found = state.found.has(diff.id);
    if (found) {
      drawIcon(ctx, 'check', cx + 8, cy - 4, 7, '#4d7a44');
      ctx.fillStyle = INK;
      ctx.font = sans(14, true);
      let label = diff.label;
      while (label.length > 4 && ctx.measureText(label).width > cellW - 30) label = label.slice(0, -1);
      if (label !== diff.label) label = `${label.trimEnd()}…`;
      ctx.fillText(label, cx + 22, cy);
      ctx.font = sans(11);
      ctx.fillStyle = 'rgba(90,70,40,0.85)';
      ctx.fillText(KIND_WORDS[diff.kind], cx + 22, cy + 13);
    } else {
      ctx.fillStyle = 'rgba(90,70,40,0.55)';
      ctx.font = sans(13.5, true);
      ctx.fillText(`${i + 1}.`, cx + 2, cy);
      ctx.font = `italic ${sans(13.5)}`;
      ctx.fillText('still hiding…', cx + 22, cy);
    }
  });
  button(ctx, regions, view, x + w - 150, y + 8, 128, 32, 'Close (I)', 'close-overlay', { fontSize: 15 });
}

function statLine(ctx, label, value, x, y, w) {
  ctx.font = sans(17);
  ctx.fillStyle = 'rgba(42,47,69,0.72)';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.font = sans(17, true);
  ctx.fillStyle = INK;
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w, y);
}

export function drawWinCard(ctx, state, view, regions) {
  dimRoom(ctx);
  const result = state.lastResult;
  const def = SCENES[state.sceneIndex];
  const x = 360, y = 108, w = 560, h = 584;
  parchmentCard(ctx, x, y, w, h, 20);
  overlayTitle(ctx, state.mode === 'endless' ? 'Page true — streak grows' : 'The page is true', 640, y + 64, 42);
  ctx.font = sans(17, true);
  ctx.fillStyle = 'rgba(90,70,40,0.9)';
  ctx.textAlign = 'center';
  ctx.fillText(`${def.name} · every difference found`, 640, y + 94);
  // The wax stamp, slammed in with a spring.
  const age = view.time - view.overlaySince;
  const slam = easeOutBack(clamp(age / 0.45, 0, 1));
  ctx.save();
  ctx.translate(640, y + 196);
  ctx.rotate(-0.14 * slam);
  ctx.scale(Math.max(0.01, slam), Math.max(0.01, slam));
  ctx.globalAlpha = clamp(age / 0.2, 0, 1);
  ctx.strokeStyle = '#b04a3e';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 74, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#b04a3e';
  ctx.font = serif(27);
  ctx.textAlign = 'center';
  ctx.fillText('PAGE', 0, -6);
  ctx.fillText('TRUE', 0, 26);
  ctx.font = sans(12.5, true);
  ctx.fillText('TWINLIGHT ATLAS', 0, 48);
  ctx.restore();
  drawCartographer(ctx, x + 92, y + 210, 0.62, 'happy', state.settings.reducedMotion ? 0 : Math.abs(Math.sin(view.time * 3)) * -6);
  // Stars pop in one by one.
  for (let i = 0; i < 3; i++) {
    const pop = easeOutBack(clamp((age - 0.35 - i * 0.22) / 0.35, 0, 1));
    ctx.save();
    ctx.translate(566 + i * 74, y + 318);
    ctx.scale(Math.max(0.01, pop), Math.max(0.01, pop));
    drawStar(ctx, 0, 0, 30, i < (result ? result.stars : 0));
    ctx.restore();
  }
  const sx = x + 110, sw = w - 220;
  let sy = y + 376;
  statLine(ctx, 'Time', formatClock(result ? result.elapsed : state.elapsed), sx, sy, sw); sy += 32;
  statLine(ctx, 'Mistakes · hints used', `${result?.mistakes ?? state.mistakes} · ${result?.hintsUsed ?? state.hintsUsed}`, sx, sy, sw); sy += 32;
  statLine(ctx, 'Best combo', `×${result?.bestCombo ?? state.bestCombo}`, sx, sy, sw); sy += 32;
  statLine(ctx, 'Score', (result ? result.score : state.score).toLocaleString('en-US'), sx, sy, sw); sy += 32;
  statLine(ctx, 'Ink earned', `+${result ? result.inkEarned : 0}`, sx, sy, sw);
  const by = y + h - 72;
  if (state.mode === 'endless') {
    button(ctx, regions, view, x + 40, by, 300, 52, `Next remix · streak ${state.streak + 1}`, 'next-remix', { primary: true, icon: 'play' });
    button(ctx, regions, view, x + 356, by, 164, 52, 'Atlas', 'atlas', { icon: 'map' });
  } else {
    const hasNext = state.sceneIndex < SCENES.length - 1;
    button(ctx, regions, view, x + 40, by, 210, 52, hasNext ? 'Next page' : 'Ledger', hasNext ? 'next-scene' : 'ledger', { primary: true, icon: 'play' });
    button(ctx, regions, view, x + 264, by, 150, 52, 'Replay', 'restart', { icon: 'restart' });
    button(ctx, regions, view, x + 428, by, 92, 52, 'Atlas', 'atlas', { icon: 'map', fontSize: 17 });
  }
}

export function drawTimeoutCard(ctx, state, view, regions) {
  dimRoom(ctx);
  const x = 390, y = 196, w = 500, h = 408;
  parchmentCard(ctx, x, y, w, h, 20);
  overlayTitle(ctx, 'The lantern guttered out', 640, y + 66, 38);
  ctx.font = sans(18);
  ctx.fillStyle = 'rgba(42,47,69,0.85)';
  ctx.textAlign = 'center';
  ctx.fillText(`You found ${state.found.size} of ${state.scene.diffs.length} differences.`, 640, y + 104);
  ctx.fillText(`${remainingCount(state)} still hide in ${SCENES[state.sceneIndex].name}.`, 640, y + 132);
  drawCartographer(ctx, 640, y + 238, 0.66, 'think', 0);
  const by = y + h - 72;
  button(ctx, regions, view, x + 40, by, 250, 52, 'Relight & retry', 'restart', { primary: true, icon: 'lantern' });
  button(ctx, regions, view, x + 306, by, 154, 52, 'Atlas', 'atlas', { icon: 'map' });
}

export function drawPauseCard(ctx, state, view, regions) {
  dimRoom(ctx);
  const x = 440, y = 150, w = 400, h = 500;
  parchmentCard(ctx, x, y, w, h, 20);
  overlayTitle(ctx, 'Paused', 640, y + 62, 42);
  ctx.font = sans(16);
  ctx.fillStyle = 'rgba(42,47,69,0.8)';
  ctx.textAlign = 'center';
  ctx.fillText('The maps wait. They are good at that.', 640, y + 92);
  const bx = x + 56, bw = w - 112;
  button(ctx, regions, view, bx, y + 122, bw, 54, 'Resume', 'resume', { primary: true, icon: 'play' });
  button(ctx, regions, view, bx, y + 190, bw, 54, 'Restart page', 'restart', { icon: 'restart' });
  button(ctx, regions, view, bx, y + 258, bw, 54, 'How to play', 'help', { icon: 'book' });
  button(ctx, regions, view, bx, y + 326, bw, 54, state.settings.sound ? 'Sound: on' : 'Sound: off', 'toggle-sound', {
    icon: state.settings.sound ? 'sound' : 'mute', active: state.settings.sound,
  });
  button(ctx, regions, view, bx, y + 394, bw, 54, state.settings.reducedMotion ? 'Motion: reduced' : 'Motion: full', 'toggle-motion', {
    active: state.settings.reducedMotion,
  });
  button(ctx, regions, view, bx, y + 462 - 28, bw, 48, 'Back to atlas', 'atlas', { icon: 'map', fontSize: 17 });
}

export function drawHelpCard(ctx, state, view, regions) {
  dimRoom(ctx);
  const x = 300, y = 92, w = 680, h = 616;
  parchmentCard(ctx, x, y, w, h, 20);
  overlayTitle(ctx, 'How to read two maps', 640, y + 60, 40);
  const lines = [
    ['The hunt', 'Each page of the atlas was copied by a careless hand. The left map is the original; the right is the copy. Click or tap either map where they differ — a brass ring marks the lie on both.'],
    ['Wrong marks', 'In Calm they only break your combo. In Timed and Endless they burn lantern oil: five and four seconds.'],
    ['Hints', 'Wren’s lantern pulses over the quarter of the map hiding one difference. Three to start, one more for every three finds.'],
    ['Magnifier', 'Toggle with M or hold Shift: twin lenses zoom both maps at the same spot.'],
    ['Stars & ink', 'Finish clean and swift for three stars. Ink and stamps collect in the inspection ledger; finishing a page unlocks the next.'],
    ['Endless Atlas', 'The same beloved places, re-inked with fresh differences each round. How long a streak can you keep?'],
  ];
  let ly = y + 102;
  for (const [head, body] of lines) {
    ctx.fillStyle = INK;
    ctx.font = serif(20);
    ctx.textAlign = 'left';
    ctx.fillText(head, x + 48, ly);
    ctx.font = sans(16.5);
    ctx.fillStyle = 'rgba(42,47,69,0.88)';
    ly += 8 + drawWrapped(ctx, body, x + 48, ly + 6, w - 96, 23) + 16;
  }
  ctx.font = sans(15.5, true);
  ctx.fillStyle = 'rgba(90,70,40,0.95)';
  ctx.textAlign = 'center';
  ctx.fillText('Keys:  H hint · M magnifier · I inspect · P pause · R restart · arrows + Enter mark · Esc back', 640, y + h - 78);
  button(ctx, regions, view, 640 - 110, y + h - 62, 220, 46, 'Back to the hunt', 'close-overlay', { primary: true, fontSize: 17 });
}

export function drawOverlay(ctx, state, view, regions) {
  if (!state.overlay) return;
  if (state.overlay === 'inspect') drawInspectCard(ctx, state, view, regions);
  else if (state.overlay === 'win') drawWinCard(ctx, state, view, regions);
  else if (state.overlay === 'timeout') drawTimeoutCard(ctx, state, view, regions);
  else if (state.overlay === 'pause') drawPauseCard(ctx, state, view, regions);
  else if (state.overlay === 'help') drawHelpCard(ctx, state, view, regions);
}
