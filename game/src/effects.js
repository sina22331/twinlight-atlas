// The satisfying layer: brass rings that pop onto both maps when a
// difference is found, ink sparks, floating score text, wrong-mark blots and
// the pulsing quadrant a hint leaves behind.

import { easeOutBack, easeOutCubic, TAU } from './rng.js';

export class Effects {
  constructor() {
    this.particles = [];
    this.floaters = [];
    this.blots = [];
    this.rings = [];
  }

  clear() {
    this.particles = [];
    this.floaters = [];
    this.blots = [];
    this.rings = [];
  }

  // A find, in panel space: sparks and a shock ring at the difference.
  burst(x, y, colour = '#ffd98c') {
    this.rings.push({ x, y, t: 0 });
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + Math.random() * 0.3;
      const speed = 60 + Math.random() * 150;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 40,
        t: 0,
        life: 0.55 + Math.random() * 0.45,
        size: 2.4 + Math.random() * 3.6,
        colour: i % 3 === 0 ? '#fff3cf' : colour,
        star: i % 5 === 0,
      });
    }
  }

  floatText(x, y, text, colour = '#ffe9a8', size = 30) {
    this.floaters.push({ x, y, text, colour, size, t: 0 });
  }

  blot(x, y, panel = 'left') {
    this.blots.push({ x, y, panel, t: 0, seed: Math.random() * 10 });
  }

  update(dt) {
    for (const p of this.particles) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.vx *= 0.94;
    }
    this.particles = this.particles.filter((p) => p.t < p.life);
    for (const f of this.floaters) { f.t += dt; f.y -= 44 * dt; }
    this.floaters = this.floaters.filter((f) => f.t < 1.25);
    for (const b of this.blots) b.t += dt;
    this.blots = this.blots.filter((b) => b.t < 0.9);
    for (const r of this.rings) r.t += dt;
    this.rings = this.rings.filter((r) => r.t < 0.55);
  }

  // Drawn inside a panel's transform, so coordinates are scene units.
  drawPanel(ctx, panel = 'left') {
    for (const r of this.rings) {
      const k = easeOutCubic(Math.min(1, r.t / 0.55));
      ctx.strokeStyle = `rgba(255,217,140,${0.85 * (1 - k)})`;
      ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 18 + k * 62, 0, TAU);
      ctx.stroke();
    }
    for (const b of this.blots) {
      if (b.panel !== panel) continue;
      const k = Math.min(1, b.t / 0.85);
      const pop = easeOutBack(Math.min(1, b.t / 0.15));
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(pop, pop);
      ctx.fillStyle = `rgba(122,47,63,${0.4 * (1 - k * 0.6)})`;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        const r = 13 + Math.sin(b.seed + i * 2.7) * 6;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.lineCap = 'round';
      for (const [style, width] of [[`rgba(246,236,210,${0.95 * (1 - k * 0.5)})`, 11],
        [`rgba(229,72,77,${1 - k * 0.45})`, 6.5]]) {
        ctx.strokeStyle = style;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(-16, -16); ctx.lineTo(16, 16);
        ctx.moveTo(16, -16); ctx.lineTo(-16, 16);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (const p of this.particles) {
      const k = 1 - p.t / p.life;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = Math.max(0, k);
      ctx.fillStyle = p.colour;
      if (p.star) {
        ctx.rotate(p.t * 6);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          const r = i % 2 ? p.size * 0.45 : p.size * 1.5;
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * k + 0.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Floating score text, also in scene units.
  drawFloaters(ctx) {
    for (const f of this.floaters) {
      const k = Math.min(1, f.t / 1.25);
      const pop = easeOutBack(Math.min(1, f.t / 0.22));
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(pop, pop);
      ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      ctx.font = `bold ${f.size}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(26,22,48,0.85)';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.colour;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }
}

// The brass ring that marks a found difference on both maps. age drives the
// pop-in; after that it breathes very gently so the eye can rest on it.
export function drawFoundRing(ctx, x, y, r, age, time, colour = '#ffd98c') {
  const pop = easeOutBack(Math.min(1, age / 0.38));
  const breathe = 1 + Math.sin(time * 2.2 + x * 0.01) * 0.02;
  const radius = Math.max(6, r * pop * breathe);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(26,22,48,0.55)';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 2, radius, 0, TAU); ctx.stroke();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,243,207,0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 9]);
  ctx.lineDashOffset = -time * 14;
  ctx.beginPath(); ctx.arc(0, 0, radius + 6, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  // A small wax-seal tick at the top of the ring.
  ctx.fillStyle = '#c95d4e';
  ctx.beginPath(); ctx.arc(0, -radius, 11, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#f6ecd2';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -radius);
  ctx.lineTo(-1.5, -radius + 4);
  ctx.lineTo(5.5, -radius - 4.5);
  ctx.stroke();
  ctx.restore();
}

// A hint: a pulsing quadrant frame around the neighbourhood of a difference,
// never the difference itself.
export function drawHintPulse(ctx, x, y, age, time) {
  const fade = age > 3.4 ? Math.max(0, 1 - (age - 3.4) / 0.8) : 1;
  if (fade <= 0) return;
  const half = 74 + Math.sin(time * 5) * 6;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(255,217,140,0.07)';
  ctx.beginPath();
  ctx.roundRect(-half, -half * 0.82, half * 2, half * 1.64, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,140,0.85)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -time * 42;
  ctx.beginPath();
  ctx.roundRect(-half, -half * 0.82, half * 2, half * 1.64, 16);
  ctx.stroke();
  ctx.setLineDash([]);
  // A small HINT tag so the dashed quarter reads as guidance, not damage.
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.roundRect(-30, -half * 0.82 - 13, 60, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#2a2f45';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HINT', 0, -half * 0.82);
  ctx.restore();
}
