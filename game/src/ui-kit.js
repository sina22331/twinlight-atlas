// Shared interface furniture: parchment cards, brass buttons, pills, stars
// and little painted icons. Every button drawn also registers its hit
// rectangle, so what the player sees is exactly what they can click.

import { TAU, shade } from './rng.js';

export const INK = '#2a2f45';
export const PARCHMENT = '#f3e7c9';
export const PARCHMENT_DARK = '#e3d0a4';
export const BRASS = '#c9a45c';
export const GOLD = '#ffd98c';
export const CREAM = '#f6ecd2';
export const ROOM = '#141b2e';
export const ROOM_LIGHT = '#1f2a47';

export const serif = (size, bold = true) => `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
export const sans = (size, bold = false) => `${bold ? 'bold ' : ''}${size}px 'Segoe UI', system-ui, sans-serif`;

export function rr(ctx, x, y, w, h, r = 12) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function parchmentCard(ctx, x, y, w, h, r = 16) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#f7edd2');
  g.addColorStop(1, '#ecd9ac');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  rr(ctx, x + 7, y + 7, w - 14, h - 14, Math.max(6, r - 6));
  ctx.strokeStyle = 'rgba(160,120,60,0.4)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function darkCard(ctx, x, y, w, h, r = 14) {
  rr(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, ROOM_LIGHT);
  g.addColorStop(1, '#182238');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.55)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

export function drawStar(ctx, x, y, r, filled, colour = '#e8a13c') {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const rad = i % 2 ? r * 0.48 : r;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? colour : 'rgba(120,120,140,0.35)';
  ctx.fill();
  ctx.strokeStyle = filled ? shade(colour, -0.3) : 'rgba(120,120,140,0.6)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function drawStars(ctx, x, y, r, count, gap = null) {
  const step = gap ?? r * 2.3;
  for (let i = 0; i < 3; i++) drawStar(ctx, x + i * step, y, r, i < count);
}

// A brass button. Registers {x,y,w,h,action,data} into regions.
export function button(ctx, regions, view, x, y, w, h, label, action, opts = {}) {
  const hover = view.mouse.x >= x && view.mouse.x <= x + w && view.mouse.y >= y && view.mouse.y <= y + h;
  const active = !!opts.active;
  const disabled = !!opts.disabled;
  ctx.save();
  if (hover && !disabled) { ctx.shadowColor = 'rgba(255,217,140,0.5)'; ctx.shadowBlur = 16; }
  rr(ctx, x, y, w, h, opts.r ?? 12);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (disabled) { g.addColorStop(0, '#3a415c'); g.addColorStop(1, '#2c3350'); }
  else if (active) { g.addColorStop(0, '#e8c584'); g.addColorStop(1, '#c9a45c'); }
  else if (opts.primary) { g.addColorStop(0, '#d96a55'); g.addColorStop(1, '#b04a3e'); }
  else { g.addColorStop(0, '#2c3a5e'); g.addColorStop(1, '#1f2a47'); }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, opts.r ?? 12);
  ctx.strokeStyle = active ? '#8a6a30' : 'rgba(201,164,92,0.8)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = disabled ? '#8a94b8' : active ? '#2a2f45' : CREAM;
  ctx.font = opts.font || sans(opts.fontSize || 19, true);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const labelX = opts.icon ? x + w / 2 + 17 : x + w / 2;
  ctx.fillText(label, labelX, y + h / 2 + (opts.sub ? -8 : 1));
  if (opts.icon) drawIcon(ctx, opts.icon, x + 24, y + h / 2, 13, disabled ? '#8a94b8' : active ? '#2a2f45' : GOLD);
  if (opts.sub) {
    ctx.font = sans(13.5);
    ctx.fillStyle = active ? 'rgba(42,47,69,0.75)' : 'rgba(246,236,210,0.72)';
    ctx.fillText(opts.sub, labelX, y + h / 2 + 15);
  }
  if (!disabled) regions.push({ x, y, w, h, action, data: opts.data });
  return hover;
}

export function pill(ctx, x, y, w, h, fill, stroke = 'rgba(201,164,92,0.8)') {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

// Little painted icons, drawn with paths so no emoji ever stands in for art.
export function drawIcon(ctx, name, x, y, s, colour = GOLD) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (name === 'lantern') {
    ctx.beginPath(); ctx.roundRect(-s * 0.55, -s * 0.7, s * 1.1, s * 1.4, 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.32, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.7); ctx.lineTo(0, -s * 1.15); ctx.lineTo(s * 0.7, -s * 0.7); ctx.stroke();
  } else if (name === 'magnifier') {
    ctx.beginPath(); ctx.arc(-s * 0.25, -s * 0.25, s * 0.72, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.3); ctx.lineTo(s * 0.95, s * 0.95); ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.45, -s * 0.45, s * 0.3, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
  } else if (name === 'pause') {
    ctx.fillRect(-s * 0.55, -s * 0.8, s * 0.38, s * 1.6);
    ctx.fillRect(s * 0.17, -s * 0.8, s * 0.38, s * 1.6);
  } else if (name === 'play') {
    ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.85); ctx.lineTo(s * 0.85, 0); ctx.lineTo(-s * 0.5, s * 0.85); ctx.closePath(); ctx.fill();
  } else if (name === 'book') {
    ctx.beginPath(); ctx.roundRect(-s * 0.8, -s * 0.95, s * 1.6, s * 1.9, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.95); ctx.lineTo(-s * 0.45, s * 0.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.2, s * 0.34, 0, TAU); ctx.stroke();
  } else if (name === 'map') {
    ctx.beginPath();
    ctx.moveTo(-s, -s * 0.6); ctx.lineTo(-s * 0.33, -s * 0.95); ctx.lineTo(s * 0.33, -s * 0.6);
    ctx.lineTo(s, -s * 0.95); ctx.lineTo(s, s * 0.6); ctx.lineTo(s * 0.33, s * 0.95);
    ctx.lineTo(-s * 0.33, s * 0.6); ctx.lineTo(-s, s * 0.95); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.33, -s * 0.95); ctx.lineTo(-s * 0.33, s * 0.6);
    ctx.moveTo(s * 0.33, -s * 0.6); ctx.lineTo(s * 0.33, s * 0.95); ctx.stroke();
  } else if (name === 'sound') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.9, -s * 0.3); ctx.lineTo(-s * 0.35, -s * 0.3); ctx.lineTo(s * 0.25, -s * 0.85);
    ctx.lineTo(s * 0.25, s * 0.85); ctx.lineTo(-s * 0.35, s * 0.3); ctx.lineTo(-s * 0.9, s * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.35, 0, s * 0.55, -0.9, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.35, 0, s * 0.95, -0.9, 0.9); ctx.stroke();
  } else if (name === 'mute') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.9, -s * 0.3); ctx.lineTo(-s * 0.35, -s * 0.3); ctx.lineTo(s * 0.25, -s * 0.85);
    ctx.lineTo(s * 0.25, s * 0.85); ctx.lineTo(-s * 0.35, s * 0.3); ctx.lineTo(-s * 0.9, s * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.45); ctx.lineTo(s * 1.0, s * 0.45);
    ctx.moveTo(s * 1.0, -s * 0.45); ctx.lineTo(s * 0.45, s * 0.45); ctx.stroke();
  } else if (name === 'restart') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.8, -0.4, Math.PI * 1.45); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.95, -s * 0.75); ctx.lineTo(s * 0.55, -s * 0.28); ctx.lineTo(s * 1.05, -s * 0.1);
    ctx.closePath(); ctx.fill();
  } else if (name === 'check') {
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-s * 0.85, 0); ctx.lineTo(-s * 0.25, s * 0.65); ctx.lineTo(s * 0.9, -s * 0.7); ctx.stroke();
  } else if (name === 'lock') {
    ctx.beginPath(); ctx.roundRect(-s * 0.7, -s * 0.1, s * 1.4, s * 1.05, 4); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.48, Math.PI, 0); ctx.lineWidth = 3.4; ctx.stroke();
    ctx.fillStyle = ROOM;
    ctx.beginPath(); ctx.arc(0, s * 0.38, s * 0.2, 0, TAU); ctx.fill();
  } else if (name === 'compass') {
    ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.85); ctx.lineTo(s * 0.22, 0); ctx.lineTo(0, s * 0.85); ctx.lineTo(-s * 0.22, 0);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, 0); ctx.lineTo(0, -s * 0.22); ctx.lineTo(s * 0.85, 0); ctx.lineTo(0, s * 0.22);
    ctx.closePath(); ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  } else if (name === 'ink') {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.8, s * 0.1, s * 0.55, s * 0.55);
    ctx.quadraticCurveTo(s * 0.3, s * 0.95, 0, s * 0.95);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.95, -s * 0.55, s * 0.55);
    ctx.quadraticCurveTo(-s * 0.8, s * 0.1, 0, -s);
    ctx.fill();
  }
  ctx.restore();
}

// Wrap text into lines that fit maxWidth under the current font.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawWrapped(ctx, text, x, y, maxWidth, lineHeight, align = 'left') {
  const lines = wrapText(ctx, text, maxWidth);
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return lines.length * lineHeight;
}

// The room behind everything: deep ink blue, a soft lantern glow, faint
// contour lines like a map under the desk lamp.
export function drawRoom(ctx, time, reducedMotion) {
  const g = ctx.createRadialGradient(640, 360, 120, 640, 420, 900);
  g.addColorStop(0, '#243356');
  g.addColorStop(0.55, '#182238');
  g.addColorStop(1, '#0d1322');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.strokeStyle = 'rgba(140,160,210,0.07)';
  ctx.lineWidth = 1.6;
  const drift = reducedMotion ? 0 : Math.sin(time * 0.12) * 6;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(640 + drift, 420, 240 + i * 130, 130 + i * 76, -0.08, 0, TAU);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(640, 120, 10, 640, 120, 560);
  glow.addColorStop(0, 'rgba(255,214,140,0.13)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 800);
}
