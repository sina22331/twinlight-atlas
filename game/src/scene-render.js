// Painting a map: layered backdrops per chapter, the object cast sorted by
// depth, paper grain and a vignette. Each twin panel is pre-rendered once to
// its own canvas (the right one with the scene's differences applied), so
// play, markers and the magnifier all sample finished paintings.

import { PAINTERS } from './scene-objects.js';
import { SCENE_W, SCENE_H } from './scenes-data.js';
import { mulberry32, shade, TAU } from './rng.js';

const SKY_TYPES = new Set(['sun', 'moon', 'star', 'cloud', 'bird', 'kite', 'balloon', 'planet', 'comet', 'moth']);

function skyGradient(ctx, palette) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, palette[0]);
  g.addColorStop(0.52, palette[1]);
  g.addColorStop(0.78, palette[2]);
  g.addColorStop(1, palette[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function hillBand(ctx, rng, baseY, amp, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= SCENE_W; x += 38) {
    ctx.quadraticCurveTo(x + 19, baseY - amp * (0.4 + rng()), x + 38, baseY - amp * rng() * 0.5);
  }
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.closePath();
  ctx.fill();
}

function roofline(ctx, rng, baseY, colour, litWindows) {
  ctx.fillStyle = colour;
  let x = -10;
  while (x < SCENE_W + 10) {
    const w = 54 + rng() * 56;
    const h = 44 + rng() * 66;
    ctx.fillRect(x, baseY - h, w, h + 30);
    ctx.beginPath();
    ctx.moveTo(x - 4, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - 24 - rng() * 18);
    ctx.lineTo(x + w + 4, baseY - h);
    ctx.closePath();
    ctx.fill();
    if (litWindows) {
      ctx.fillStyle = 'rgba(255,217,140,0.85)';
      for (let i = 0; i < 4; i++) {
        if (rng() > 0.45) ctx.fillRect(x + 8 + rng() * (w - 18), baseY - h + 12 + rng() * (h - 26), 6, 8);
      }
      ctx.fillStyle = colour;
    }
    x += w + 3;
  }
}

function cobbleGround(ctx, rng, topY, ground, shadeColour) {
  ctx.fillStyle = ground;
  ctx.fillRect(0, topY, SCENE_W, SCENE_H - topY);
  ctx.strokeStyle = shadeColour;
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    const y = topY + 16 + row * ((SCENE_H - topY) / 6);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_W, y); ctx.stroke();
    const step = 64 - row * 4;
    for (let x = (row % 2) * 30; x < SCENE_W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + (SCENE_H - topY) / 6); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    ctx.ellipse(rng() * SCENE_W, topY + rng() * (SCENE_H - topY), 7 + rng() * 13, 3 + rng() * 4, 0, 0, TAU);
    ctx.fill();
  }
}

const BACKDROPS = {
  harbor(ctx, def, rng) {
    const p = def.palette;
    skyGradient(ctx, p);
    hillBand(ctx, rng, 372, 54, shade(p[3], 0.16));
    roofline(ctx, rng, 392, p[3], def.variant === 2);
    // Water with a glitter path.
    const g = ctx.createLinearGradient(0, 392, 0, 552);
    g.addColorStop(0, shade(p[6], 0.18));
    g.addColorStop(1, shade(p[6], -0.14));
    ctx.fillStyle = g;
    ctx.fillRect(0, 392, SCENE_W, 160);
    ctx.strokeStyle = 'rgba(255,246,220,0.5)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 64; i++) {
      const x = rng() * SCENE_W, y = 404 + rng() * 138, w = 14 + rng() * 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,214,140,0.20)';
    const sunX = def.variant === 1 ? 648 : 112;
    ctx.beginPath();
    ctx.moveTo(sunX - 26, 392); ctx.lineTo(sunX + 26, 392);
    ctx.lineTo(sunX + 64, 552); ctx.lineTo(sunX - 64, 552);
    ctx.closePath(); ctx.fill();
    // Stone quay.
    cobbleGround(ctx, rng, 548, p[4], p[5]);
    ctx.fillStyle = shade(p[5], -0.1);
    ctx.fillRect(0, 542, SCENE_W, 10);
  },

  market(ctx, def, rng) {
    const p = def.palette;
    skyGradient(ctx, p);
    hillBand(ctx, rng, 420, 40, shade(p[3], 0.2));
    roofline(ctx, rng, 448, p[3], false);
    cobbleGround(ctx, rng, 448, p[4], p[5]);
    // A woven market rug down the middle of the square.
    ctx.fillStyle = 'rgba(160,64,74,0.55)';
    ctx.beginPath();
    ctx.moveTo(268, 448); ctx.lineTo(492, 448); ctx.lineTo(556, 620); ctx.lineTo(204, 620);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(246,236,210,0.6)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      ctx.beginPath();
      ctx.moveTo(268 + (204 - 268) * t, 448 + 172 * t);
      ctx.lineTo(492 + (556 - 492) * t, 448 + 172 * t);
      ctx.stroke();
    }
  },

  observatory(ctx, def, rng) {
    const p = def.palette;
    skyGradient(ctx, p);
    hillBand(ctx, rng, 452, 92, shade(p[3], 0.1));
    // A pine treeline silhouette.
    ctx.fillStyle = p[3];
    for (let x = 6; x < SCENE_W; x += 34) {
      const h = 52 + rng() * 54;
      ctx.beginPath();
      ctx.moveTo(x - 17, 472); ctx.lineTo(x, 472 - h); ctx.lineTo(x + 17, 472);
      ctx.closePath(); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, 462, 0, SCENE_H);
    g.addColorStop(0, p[4]);
    g.addColorStop(1, p[5]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 462, SCENE_W, SCENE_H - 462);
    // Winding path and grass tufts with tiny night flowers.
    ctx.fillStyle = 'rgba(232,217,180,0.35)';
    ctx.beginPath();
    ctx.moveTo(330, 462); ctx.quadraticCurveTo(380, 540, 322, 620);
    ctx.lineTo(452, 620); ctx.quadraticCurveTo(430, 536, 420, 462);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 90; i++) {
      const x = rng() * SCENE_W, y = 478 + rng() * 134;
      ctx.strokeStyle = 'rgba(140,190,150,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 8); ctx.moveTo(x + 3, y); ctx.lineTo(x + 6, y - 7); ctx.stroke();
      if (rng() > 0.72) {
        ctx.fillStyle = rng() > 0.5 ? '#e8c8e0' : '#ffe9a8';
        ctx.beginPath(); ctx.arc(x, y - 9, 2.6, 0, TAU); ctx.fill();
      }
    }
  },

  fair(ctx, def, rng) {
    const p = def.palette;
    skyGradient(ctx, p);
    hillBand(ctx, rng, 446, 66, shade(p[3], 0.12));
    ctx.fillStyle = p[3];
    for (let x = 4; x < SCENE_W; x += 40) {
      const h = 60 + rng() * 58;
      ctx.beginPath();
      ctx.moveTo(x - 19, 466); ctx.lineTo(x, 466 - h); ctx.lineTo(x + 19, 466);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(240,248,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(x - 8, 466 - h + 22); ctx.lineTo(x, 466 - h); ctx.lineTo(x + 8, 466 - h + 22);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = p[3];
    }
    const g = ctx.createLinearGradient(0, 452, 0, SCENE_H);
    g.addColorStop(0, p[4]);
    g.addColorStop(1, p[5]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 452, SCENE_W, SCENE_H - 452);
    // The ice rink, scratched by a day of skaters.
    ctx.fillStyle = 'rgba(178,216,236,0.85)';
    ctx.beginPath(); ctx.ellipse(392, 574, 300, 52, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 22; i++) {
      const x = 140 + rng() * 500, y = 540 + rng() * 62;
      ctx.beginPath(); ctx.arc(x, y, 16 + rng() * 42, rng() * 2, rng() * 2 + 1.4); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 60; i++) {
      ctx.beginPath(); ctx.arc(rng() * SCENE_W, 460 + rng() * 154, 1.8 + rng() * 2.4, 0, TAU); ctx.fill();
    }
  },
};

// Paper grain, generated once and tiled over every painting.
let grainTile = null;
function makeGrain() {
  const c = document.createElement('canvas');
  c.width = 180; c.height = 180;
  const ctx = c.getContext('2d');
  const rng = mulberry32(987654);
  const img = ctx.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 118 + Math.floor(rng() * 120);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function finishPainting(ctx) {
  if (!grainTile) grainTile = makeGrain();
  ctx.save();
  ctx.globalAlpha = 0.055;
  ctx.globalCompositeOperation = 'overlay';
  const pattern = ctx.createPattern(grainTile, 'repeat');
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  ctx.restore();
  const v = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.42, SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.86);
  v.addColorStop(0, 'rgba(20,16,40,0)');
  v.addColorStop(1, 'rgba(20,16,40,0.26)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

// Apply one difference to a copy of its object for the right-hand map.
function mutated(obj, diff) {
  const o = { ...obj };
  switch (diff.kind) {
    case 'recolor':
      if (o.altC) o.c = o.altC;
      if (o.altC2) o.c2 = o.altC2;
      break;
    case 'move': o.x = diff.x2; o.y = diff.y2; break;
    case 'scale': o.s = obj.s * (diff.param || 1.3); break;
    case 'text': if (o.text2) o.text = o.text2; break;
    case 'pat': o.pat = o.pat ? 0 : 1; break;
    case 'flip': o.flip = !o.flip; break;
    default: break;
  }
  return o;
}

export const PANEL_SCALE = 2;

// Pre-render one side of the twin maps at twice scene resolution.
export function renderPanel(scene, side) {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE_W * PANEL_SCALE;
  canvas.height = SCENE_H * PANEL_SCALE;
  const ctx = canvas.getContext('2d');
  ctx.scale(PANEL_SCALE, PANEL_SCALE);
  const rng = mulberry32(scene.def.seed * 7 + 13);
  BACKDROPS[scene.def.theme](ctx, scene.def, rng);
  const diffByObj = new Map(scene.diffs.map((d) => [d.objId, d]));
  const sorted = [...scene.objects].sort((a, b) => (a.layer - b.layer) || (a.y - b.y));
  for (const obj of sorted) {
    if (obj.onlyRight && side === 'left') continue;
    const diff = side === 'right' ? diffByObj.get(obj.id) : null;
    if (diff && diff.kind === 'hide') continue;
    const o = diff ? mutated(obj, diff) : obj;
    if (!SKY_TYPES.has(o.type) && o.layer >= 2) {
      ctx.fillStyle = 'rgba(24,20,44,0.20)';
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + 52 * o.s, 42 * o.s, 9 * o.s, 0, 0, TAU);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.scale(o.flip ? -o.s : o.s, o.s);
    PAINTERS[o.type](ctx, o);
    ctx.restore();
  }
  finishPainting(ctx);
  return canvas;
}

// ------------------------------------------------------- the cartographer
// Wren, keeper of the Twinlight Atlas: bun, scarf, lantern and a rolled map.
// pose: 'point' (lantern raised), 'happy' (both arms up), 'think' (quill to chin).
export function drawCartographer(ctx, x, y, s, pose = 'point', bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  const INK = '#2a2f45';
  const line = (w = 2.6) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; };
  // Coat skirt and body.
  ctx.beginPath();
  ctx.moveTo(-17, -58); ctx.quadraticCurveTo(-26, 6, -30, 62);
  ctx.lineTo(30, 62); ctx.quadraticCurveTo(26, 6, 17, -58);
  ctx.closePath();
  ctx.fillStyle = '#3f6a7d'; ctx.fill(); line(); ctx.stroke();
  ctx.fillStyle = '#33586a';
  ctx.beginPath();
  ctx.moveTo(2, -58); ctx.quadraticCurveTo(24, 4, 30, 62); ctx.lineTo(12, 62);
  ctx.quadraticCurveTo(8, 0, 2, -58); ctx.closePath(); ctx.fill();
  // Belt, buttons, map tube across the back.
  ctx.fillStyle = '#8a6238'; ctx.fillRect(-24, 8, 48, 9);
  line(2); ctx.strokeRect(-24, 8, 48, 9);
  ctx.fillStyle = '#e8c584';
  for (const by of [-38, -22, -6]) { ctx.beginPath(); ctx.arc(0, by, 3, 0, TAU); ctx.fill(); }
  ctx.save();
  ctx.rotate(0.5);
  ctx.fillStyle = '#f0e2c8';
  ctx.beginPath(); ctx.roundRect(-52, -34, 16, 74, 7); ctx.fill(); line(2.2); ctx.stroke();
  ctx.fillStyle = '#c95d4e'; ctx.fillRect(-52, -6, 16, 8);
  ctx.restore();
  // Boots.
  ctx.fillStyle = '#4a3626';
  ctx.beginPath(); ctx.roundRect(-26, 60, 20, 13, 4); ctx.fill(); line(2); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(7, 60, 20, 13, 4); ctx.fill(); line(2); ctx.stroke();
  // Left arm holding the rolled map down; right arm by pose.
  ctx.strokeStyle = '#3f6a7d'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -48); ctx.quadraticCurveTo(-34, -22, -36, 4); ctx.stroke();
  ctx.fillStyle = '#f0e2c8';
  ctx.beginPath(); ctx.roundRect(-46, -2, 15, 44, 7); ctx.fill(); line(2.2); ctx.stroke();
  ctx.fillStyle = '#3f7d8c'; ctx.fillRect(-46, 16, 15, 7);
  const armEnd = pose === 'happy' ? [40, -84] : pose === 'think' ? [16, -66] : [42, -34];
  ctx.strokeStyle = '#3f6a7d'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(16, -48);
  ctx.quadraticCurveTo(34, -52, armEnd[0], armEnd[1]); ctx.stroke();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(armEnd[0], armEnd[1], 7, 0, TAU); ctx.fill(); line(2); ctx.stroke();
  if (pose !== 'think') {
    // The lantern, glowing.
    const lx = armEnd[0] + 4, ly = armEnd[1] + 22;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 44);
    g.addColorStop(0, 'rgba(255,220,150,0.65)');
    g.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lx, ly, 44, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(armEnd[0], armEnd[1]); ctx.lineTo(lx, ly - 18); ctx.stroke();
    ctx.fillStyle = '#ffd98c';
    ctx.beginPath(); ctx.roundRect(lx - 11, ly - 16, 22, 30, 5); ctx.fill(); line(2.4); ctx.stroke();
    ctx.fillStyle = '#33405c';
    ctx.beginPath(); ctx.moveTo(lx - 14, ly - 16); ctx.lineTo(lx, ly - 26); ctx.lineTo(lx + 14, ly - 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(lx, ly, 6, 0, TAU); ctx.fill();
  } else {
    // Quill to chin.
    ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(armEnd[0], armEnd[1]); ctx.lineTo(armEnd[0] + 20, armEnd[1] - 26); ctx.stroke();
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath(); ctx.ellipse(armEnd[0] + 22, armEnd[1] - 30, 6, 13, 0.6, 0, TAU); ctx.fill(); line(1.8); ctx.stroke();
  }
  // Head, hair bun, scarf.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(0, -78, 21, 0, TAU); ctx.fill(); line(); ctx.stroke();
  ctx.fillStyle = '#5a3d2c';
  ctx.beginPath(); ctx.arc(0, -86, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.quadraticCurveTo(0, -104, -21, -86); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -102, 10, 0, TAU); ctx.fill(); line(2.2); ctx.stroke();
  ctx.fillStyle = '#e8c584';
  ctx.beginPath(); ctx.arc(14, -102, 3.4, 0, TAU); ctx.fill();
  ctx.fillStyle = INK;
  const eyeY = pose === 'happy' ? -80 : -78;
  ctx.beginPath(); ctx.arc(-7, eyeY, 2.4, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(8, eyeY, 2.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  if (pose === 'happy') ctx.arc(0, -70, 8, 0.15, Math.PI - 0.15);
  else if (pose === 'think') { ctx.moveTo(-4, -66); ctx.lineTo(5, -67); }
  else ctx.arc(0, -72, 7, 0.3, Math.PI - 0.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,140,120,0.55)';
  ctx.beginPath(); ctx.ellipse(-13, -70, 5, 3.4, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14, -70, 5, 3.4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#c95d4e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-15, -58); ctx.quadraticCurveTo(0, -50, 15, -58); ctx.stroke();
  ctx.strokeStyle = '#b04a3e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(12, -54); ctx.quadraticCurveTo(20, -38, 16, -24); ctx.stroke();
  ctx.restore();
}
