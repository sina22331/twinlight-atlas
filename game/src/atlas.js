// The two bookend screens: the atlas map (four chapters, twelve pages, mode
// pills, stars and locks) and the inspection ledger (a calendar of nights,
// wax stamps for finished pages, and each page's named differences).

import { SCENES, CHAPTERS, TOTAL_DIFFS, KIND_WORDS } from './scenes-data.js';
import { MODES, sceneUnlocked } from './game-state.js';
import { drawCartographer } from './scene-render.js';
import { PAINTERS } from './scene-objects.js';
import {
  INK, BRASS, GOLD, CREAM, serif, sans, rr, parchmentCard, darkCard,
  drawStars, drawStar, button, pill, drawIcon, drawWrapped,
} from './ui-kit.js';
import { formatClock, TAU } from './rng.js';

// One distinct glyph per page, so locked pages still read as twelve places.
const NODE_GLYPH = [
  { type: 'boat', c: '#f2ead8', c2: '#c95d4e', text: 'A', s: 0.42, dy: 4 },
  { type: 'lantern', c: '#e8a13c', c2: '#7a3b4f', text: '', s: 0.5, dy: 2 },
  { type: 'flagpole', c: '#3f7d8c', c2: '#ffd98c', text: '7', s: 0.42, dy: 2 },
  { type: 'stall', c: '#c95d4e', c2: '#e87f3c', text: '', s: 0.5, dy: 0 },
  { type: 'tower', c: '#d9b48c', c2: '#7a3b4f', text: '', s: 0.36, dy: 6 },
  { type: 'windmill', c: '#e8dcc0', c2: '#8a5a44', text: '', s: 0.38, dy: 6 },
  { type: 'dome', c: '#cbb8a0', c2: '#5a6a9a', text: '', s: 0.45, dy: 2 },
  { type: 'bookshelf', c: '#c95d4e', c2: '#3f7d8c', text: '', s: 0.45, dy: 2 },
  { type: 'moth', c: '#e8d8a8', c2: '#c95d8e', text: '', s: 0.55, dy: 4 },
  { type: 'snowman', c: '#c95d4e', c2: '#33405c', text: '', s: 0.36, dy: 8 },
  { type: 'carousel', c: '#c95d4e', c2: '#3f7d8c', text: '', s: 0.36, dy: 4 },
  { type: 'ferris', c: '#c95d8e', c2: '#e8c584', text: '★', s: 0.34, dy: 8 },
];

export function nodePosition(index) {
  const chapter = SCENES[index].chapter;
  const row = index % 3;
  const offsets = [-48, 42, -28];
  return {
    x: 36 + chapter * 302 + 151 + offsets[row],
    y: 288 + row * 118,
  };
}

function drawAtlasMap(ctx, state, view, regions) {
  const x = 36, y = 164, w = 1208, h = 452;
  parchmentCard(ctx, x, y, w, h, 20);
  // Chapter bands with ribbons.
  CHAPTERS.forEach((chapter, c) => {
    const bx = x + c * 302;
    ctx.fillStyle = `${chapter.colour}2e`;
    rr(ctx, bx + 8, y + 8, 286, h - 16, 14);
    ctx.fill();
    if (c > 0) {
      ctx.strokeStyle = 'rgba(160,120,60,0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 7]);
      ctx.beginPath();
      ctx.moveTo(bx, y + 20);
      ctx.lineTo(bx, y + h - 20);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = chapter.colour;
    rr(ctx, bx + 36, y + 20, 230, 40, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(42,47,69,0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fff8e8';
    ctx.font = serif(21);
    ctx.textAlign = 'center';
    ctx.fillText(chapter.name, bx + 151, y + 48);
    ctx.font = `italic ${sans(14)}`;
    ctx.fillStyle = 'rgba(90,70,40,0.9)';
    ctx.fillText(chapter.event, bx + 151, y + 82);
  });
  // The winding path through all twelve pages.
  ctx.strokeStyle = 'rgba(122,84,44,0.65)';
  ctx.lineWidth = 3.4;
  ctx.setLineDash([2, 11]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  SCENES.forEach((scene, i) => {
    const p = nodePosition(i);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else {
      const prev = nodePosition(i - 1);
      ctx.quadraticCurveTo((prev.x + p.x) / 2, (prev.y + p.y) / 2 + (i % 2 ? 12 : -12), p.x, p.y);
    }
  });
  ctx.stroke();
  ctx.setLineDash([]);
  // Page nodes.
  SCENES.forEach((scene, i) => {
    const p = nodePosition(i);
    const unlocked = sceneUnlocked(state.progress, i);
    const stars = state.progress.stars[i];
    const hover = Math.hypot(view.mouse.x - p.x, view.mouse.y - p.y) < 46;
    ctx.save();
    if (hover && unlocked) { ctx.shadowColor = 'rgba(232,161,60,0.8)'; ctx.shadowBlur = 22; }
    ctx.beginPath();
    ctx.arc(p.x, p.y, 33, 0, TAU);
    const g = ctx.createRadialGradient(p.x - 10, p.y - 12, 6, p.x, p.y, 37);
    if (unlocked) { g.addColorStop(0, '#fdf6e0'); g.addColorStop(1, '#e8d5a8'); }
    else { g.addColorStop(0, '#b8b4ac'); g.addColorStop(1, '#8f8c94'); }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 33, 0, TAU);
    ctx.strokeStyle = stars > 0 ? '#b04a3e' : BRASS;
    ctx.lineWidth = stars > 0 ? 3.4 : 2.4;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, 30.5, 0, TAU);
    ctx.clip();
    if (!unlocked) ctx.globalAlpha = 0.45;
    const glyph = NODE_GLYPH[i];
    ctx.translate(p.x, p.y + glyph.dy);
    ctx.scale(glyph.s, glyph.s);
    PAINTERS[glyph.type](ctx, { ...glyph, pat: glyph.type === 'pine' ? 1 : 0, flip: false, s: 1 });
    ctx.restore();
    if (!unlocked) drawIcon(ctx, 'lock', p.x + 20, p.y + 20, 10, 'rgba(42,47,69,0.85)');
    // Page number badge.
    ctx.beginPath();
    ctx.arc(p.x + 27, p.y - 27, 13, 0, TAU);
    ctx.fillStyle = CHAPTERS[scene.chapter].colour;
    ctx.fill();
    ctx.strokeStyle = '#f6ecd2';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#fff8e8';
    ctx.font = sans(15, true);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), p.x + 27, p.y - 26);
    // Name, stars, difference count — on a parchment halo so the dashed
    // path never crosses the words, and clear of the next node below.
    ctx.fillStyle = 'rgba(247,237,210,0.82)';
    rr(ctx, p.x - 92, p.y + 38, 184, 44, 9);
    ctx.fill();
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = unlocked ? INK : 'rgba(42,47,69,0.6)';
    ctx.font = sans(15.5, true);
    ctx.fillText(scene.name, p.x, p.y + 56);
    drawStars(ctx, p.x - 66, p.y + 72, 9.5, stars, 24);
    ctx.font = sans(13, true);
    ctx.fillStyle = 'rgba(90,70,40,0.9)';
    ctx.textAlign = 'left';
    ctx.fillText(unlocked ? `${scene.diffs.length} differences` : 'locked', p.x - 4, p.y + 77);
    ctx.textAlign = 'center';
    regions.push({ x: p.x - 46, y: p.y - 40, w: 92, h: 126, action: unlocked ? 'scene' : 'locked-scene', data: i });
  });
}

export function drawAtlas(ctx, state, view, regions) {
  const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = serif(54);
  ctx.fillText('Twinlight Atlas', 640, 56);
  ctx.fillStyle = CREAM;
  ctx.font = sans(19, true);
  ctx.fillText(`The Cartographer's Two Maps · ${SCENES.length} scenes · ${TOTAL_DIFFS} differences · 3 modes`, 640, 86);
  // Progress pills in the corners.
  pill(ctx, 36, 24, 252, 44, 'rgba(20,27,46,0.85)');
  drawStar(ctx, 66, 46, 13, true);
  ctx.fillStyle = CREAM;
  ctx.font = sans(17, true);
  ctx.textAlign = 'left';
  ctx.fillText(`${totalStars} / ${SCENES.length * 3} stars`, 88, 52);
  drawIcon(ctx, 'ink', 206, 46, 11, GOLD);
  ctx.fillText(`${state.progress.ink} ink`, 224, 52);
  pill(ctx, 992, 24, 252, 44, 'rgba(20,27,46,0.85)');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = sans(17, true);
  ctx.fillStyle = CREAM;
  ctx.fillText(state.progress.bestStreak > 0
    ? `Best endless streak ${state.progress.bestStreak}`
    : 'Every page hides a liar', 1118, 52);
  // Mode pills.
  const modes = ['calm', 'timed', 'endless'];
  modes.forEach((mode, i) => {
    button(ctx, regions, view, 283 + i * 244, 100, 230, 50, MODES[mode].name, 'mode', {
      data: mode, active: state.mode === mode, sub: MODES[mode].blurb, fontSize: 20,
    });
  });
  drawAtlasMap(ctx, state, view, regions);
  // Bottom rail: Wren, speech, utility buttons.
  const bob = state.settings.reducedMotion ? 0 : Math.sin(view.time * 1.7) * 3;
  drawCartographer(ctx, 88, 706, 0.68, state.speech.pose, bob);
  parchmentCard(ctx, 158, 646, 408, 104, 16);
  ctx.fillStyle = '#f3e7c9';
  ctx.beginPath();
  ctx.moveTo(164, 698); ctx.lineTo(142, 712); ctx.lineTo(166, 722); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `italic ${serif(20, false)}`;
  drawWrapped(ctx, state.speech.text, 182, 664, 360, 26);
  ctx.font = sans(13.5, true);
  ctx.fillStyle = 'rgba(90,70,40,0.8)';
  ctx.textAlign = 'left';
  ctx.fillText('WREN · KEEPER OF THE ATLAS', 182, 734);
  button(ctx, regions, view, 590, 646, 240, 64, 'Inspection ledger', 'ledger', { icon: 'book', sub: 'stamps · stars · ink' });
  button(ctx, regions, view, 846, 646, 196, 64, 'How to play', 'help', { icon: 'compass', sub: 'the rules of the hunt' });
  button(ctx, regions, view, 1058, 646, 186, 64, state.settings.sound ? 'Sound on' : 'Sound off', 'toggle-sound', {
    icon: state.settings.sound ? 'sound' : 'mute', active: state.settings.sound,
  });
  ctx.font = sans(14.5);
  ctx.fillStyle = 'rgba(246,236,210,0.65)';
  ctx.textAlign = 'center';
  ctx.fillText('Pick a page to begin in the chosen mode · finishing a page unlocks the next', 917, 742);
}

// ------------------------------------------------------------------ ledger
function drawNightCalendar(ctx, state) {
  const x = 36, y = 104, w = 1208;
  darkCard(ctx, x, y, w, 66, 14);
  ctx.fillStyle = GOLD;
  ctx.font = sans(14, true);
  ctx.textAlign = 'left';
  ctx.fillText('TWELVE NIGHTS', x + 20, y + 26);
  ctx.font = `italic ${sans(13.5)}`;
  ctx.fillStyle = 'rgba(246,236,210,0.75)';
  ctx.fillText('Gull tide · saffron bell · comet due · frost coming', x + 20, y + 50);
  SCENES.forEach((scene, i) => {
    const cx = x + 430 + i * 63;
    const done = state.progress.stars[i] > 0;
    ctx.beginPath();
    ctx.arc(cx, y + 30, 15, 0, TAU);
    ctx.fillStyle = done ? '#f2ead8' : 'rgba(140,160,210,0.3)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.8)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (!done) {
      ctx.beginPath();
      ctx.arc(cx + 7, y + 25, 12, 0, TAU);
      ctx.fillStyle = '#1f2a47';
      ctx.fill();
    }
    ctx.fillStyle = CREAM;
    ctx.font = sans(12.5, true);
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx, y + 60);
  });
}

function drawStampGrid(ctx, state, view, regions) {
  const gx = 36, gy = 186, cw = 252, ch = 112, gap = 10;
  SCENES.forEach((scene, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = gx + col * (cw + gap), y = gy + row * (ch + gap);
    const stars = state.progress.stars[i];
    const selected = state.ledgerIndex === i;
    const hover = view.mouse.x >= x && view.mouse.x <= x + cw && view.mouse.y >= y && view.mouse.y <= y + ch;
    darkCard(ctx, x, y, cw, ch, 14);
    if (selected || hover) {
      rr(ctx, x, y, cw, ch, 14);
      ctx.strokeStyle = selected ? GOLD : 'rgba(255,217,140,0.5)';
      ctx.lineWidth = selected ? 3 : 2;
      ctx.stroke();
    }
    ctx.fillStyle = CHAPTERS[scene.chapter].colour;
    rr(ctx, x, y, 8, ch, 4);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = sans(17.5, true);
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${scene.name}`, x + 22, y + 32);
    ctx.font = sans(13.5, true);
    ctx.fillStyle = 'rgba(246,236,210,0.65)';
    ctx.fillText(`${CHAPTERS[scene.chapter].name} · ${scene.diffs.length} differences`, x + 22, y + 54);
    drawStars(ctx, x + 34, y + 82, 12, stars, 30);
    ctx.font = sans(14, true);
    ctx.fillStyle = 'rgba(246,236,210,0.8)';
    const best = state.progress.bestTimes[i];
    ctx.fillText(best ? `best ${formatClock(best)}` : 'not yet true', x + 112, y + 88);
    if (stars > 0) {
      ctx.save();
      ctx.translate(x + cw - 31, y + 80);
      ctx.rotate(-0.18);
      ctx.strokeStyle = 'rgba(217,106,85,0.95)';
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,154,138,0.95)';
      ctx.font = serif(12);
      ctx.textAlign = 'center';
      ctx.fillText('TRUE', 0, 5);
      ctx.restore();
    }
    regions.push({ x, y, w: cw, h: ch, action: 'ledger-select', data: i });
  });
}

function drawLedgerCard(ctx, state) {
  const i = state.ledgerIndex;
  const scene = SCENES[i];
  const x = 836, y = 186, w = 408, h = 478;
  parchmentCard(ctx, x, y, w, h, 16);
  ctx.fillStyle = INK;
  ctx.font = serif(28);
  ctx.textAlign = 'left';
  ctx.fillText(scene.name, x + 28, y + 46);
  ctx.font = sans(15, true);
  ctx.fillStyle = 'rgba(90,70,40,0.9)';
  ctx.fillText(`${CHAPTERS[scene.chapter].name} · ${CHAPTERS[scene.chapter].event}`, x + 28, y + 72);
  drawStars(ctx, x + 44, y + 102, 14, state.progress.stars[i], 36);
  ctx.font = sans(15, true);
  ctx.fillStyle = 'rgba(90,70,40,0.9)';
  const best = state.progress.bestTimes[i];
  ctx.fillText(best ? `best time ${formatClock(best)}` : 'no true page yet', x + 150, y + 108);
  ctx.strokeStyle = 'rgba(160,120,60,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 28, y + 126); ctx.lineTo(x + w - 28, y + 126); ctx.stroke();
  const done = state.progress.stars[i] > 0;
  let rowY = y + 156;
  if (done) {
    ctx.font = sans(14, true);
    ctx.fillStyle = 'rgba(90,70,40,0.85)';
    ctx.fillText('THE LIES, AS RECORDED', x + 28, rowY);
    rowY += 14;
    for (const [, kind, label] of scene.diffs) {
      rowY += 27;
      drawIcon(ctx, 'check', x + 40, rowY - 6, 8, '#4d7a44');
      ctx.fillStyle = INK;
      ctx.font = sans(16.5, true);
      ctx.fillText(label, x + 58, rowY);
      ctx.font = sans(13.5);
      ctx.fillStyle = 'rgba(90,70,40,0.8)';
      ctx.textAlign = 'right';
      ctx.fillText(KIND_WORDS[kind], x + w - 28, rowY);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.fillStyle = INK;
    ctx.font = `italic ${serif(19, false)}`;
    drawWrapped(ctx, `This page is unexamined. ${scene.diffs.length} differences hide in it, and the ledger keeps their names secret until the page is made true.`, x + 28, rowY + 8, w - 56, 27);
    drawCartographer(ctx, x + w / 2, y + 330, 0.72, 'think', 0);
  }
}

export function drawLedger(ctx, state, view, regions) {
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD;
  ctx.font = serif(42);
  ctx.fillText('The Inspection Ledger', 36, 58);
  ctx.fillStyle = CREAM;
  ctx.font = sans(17, true);
  const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
  ctx.fillText(`Stamps, stars and ink · ${totalStars} / ${SCENES.length * 3} stars · ${state.progress.ink} ink · ${state.progress.pagesDone} pages made true`, 38, 86);
  button(ctx, regions, view, 1010, 22, 234, 52, 'Back to atlas', 'atlas', { icon: 'map' });
  drawNightCalendar(ctx, state);
  drawStampGrid(ctx, state, view, regions);
  drawLedgerCard(ctx, state);
  const unlocked = sceneUnlocked(state.progress, state.ledgerIndex);
  button(ctx, regions, view, 836, 680, 408, 58, unlocked ? `Play ${SCENES[state.ledgerIndex].name}` : 'Locked — finish the page before', 'ledger-play', {
    primary: unlocked, disabled: !unlocked, icon: 'play', fontSize: 19,
  });
  ctx.font = sans(14.5);
  ctx.fillStyle = 'rgba(246,236,210,0.65)';
  ctx.textAlign = 'left';
  ctx.fillText('Select a page to read its card. A red TRUE stamp means every lie was found.', 38, 712);
  ctx.fillText(state.progress.bestStreak > 0
    ? `Best Endless Atlas streak: ${state.progress.bestStreak} pages in a row.`
    : 'Endless Atlas re-inks a page each round — try it from the map.', 38, 738);
}
