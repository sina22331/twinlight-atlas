// The illustrated vocabulary of the atlas: one painter per kind of thing
// that can stand in a scene, drawn around its origin in a box roughly 80
// units wide. Painters read o.c (main colour), o.c2 (accent), o.text (signs
// and sails) and o.pat (a 0/1 pattern variant) — exactly what a difference
// may mutate. Grouped statements keep the whole shelf inside the dossier.

import { shade, TAU } from './rng.js';

const INK = '#2a2f45';
function ink(ctx, width = 2.4) {
  ctx.strokeStyle = INK; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
}
function fill(ctx, colour) { ctx.fillStyle = colour; ctx.fill(); }
function poly(ctx, points) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
function box(ctx, x, y, w, h, r = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
}
function signText(ctx, text, x, y, size, colour) {
  ctx.fillStyle = colour; ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y);
}

export const PAINTERS = {
  sun(ctx, o) {
    glow(ctx, 0, 0, 74, 'rgba(255,205,110,0.55)');
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.2, r2 = i % 2 ? 46 : 54;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); ctx.stroke();
    }
    circle(ctx, 0, 0, 30); fill(ctx, o.c); ink(ctx); ctx.stroke();
    circle(ctx, -9, -3, 3); fill(ctx, INK);
    circle(ctx, 9, -3, 3); fill(ctx, INK);
    ctx.beginPath(); ctx.arc(0, 4, 11, 0.25, Math.PI - 0.25); ink(ctx, 3); ctx.stroke();
  },
  moon(ctx, o) {
    glow(ctx, 0, 0, 66, 'rgba(240,238,200,0.4)');
    circle(ctx, 0, 0, 30); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.save(); circle(ctx, 0, 0, 30); ctx.clip();
    circle(ctx, 15, -9, 25); fill(ctx, o.c2);
    circle(ctx, -12, 12, 6); fill(ctx, shade(o.c, -0.12));
    circle(ctx, -18, -8, 4); fill(ctx, shade(o.c, -0.12));
    ctx.restore();
    circle(ctx, 0, 0, 30); ink(ctx); ctx.stroke();
  },
  star(ctx, o) {
    glow(ctx, 0, 0, 30, 'rgba(255,232,160,0.5)');
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU, r = i % 2 ? 7 : 16;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); fill(ctx, o.c); ink(ctx, 2); ctx.stroke();
  },
  cloud(ctx, o) {
    ctx.beginPath();
    ctx.arc(-24, 6, 17, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(-8, -6, 21, Math.PI * 0.95, Math.PI * 1.95);
    ctx.arc(14, -3, 18, Math.PI * 1.05, Math.PI * 2.02);
    ctx.arc(27, 7, 13, Math.PI * 1.45, Math.PI * 0.5);
    ctx.closePath(); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, 12); ctx.quadraticCurveTo(0, 19, 24, 11);
    ctx.strokeStyle = shade(o.c, -0.14); ctx.lineWidth = 3; ctx.stroke();
  },
  bird(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -8); ctx.quadraticCurveTo(-14, -20, -2, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, -10); ctx.quadraticCurveTo(14, -21, 2, -4); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, -0.15, 0, TAU); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    poly(ctx, [[10, -3], [20, -1], [10, 3]]); fill(ctx, '#e8a13c');
    circle(ctx, 6, -3, 1.8); fill(ctx, INK);
  },
  kite(ctx, o) {
    poly(ctx, [[0, -34], [22, -6], [0, 30], [-22, -6]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    poly(ctx, [[0, -34], [22, -6], [0, -6]]); fill(ctx, o.c2);
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 30); ink(ctx, 1.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(-16, 48, -6, 66);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    for (const [x, y, c] of [[-8, 44, o.c2], [-11, 56, o.c], [-6, 66, o.c2]]) {
      poly(ctx, [[x - 6, y], [x + 6, y - 3], [x, y + 6]]); fill(ctx, c); ink(ctx, 1.6); ctx.stroke();
    }
  },
  balloon(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, -22, 30, 36, 0, 0, TAU); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -22, 30, 36, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = o.c2; ctx.fillRect(-11, -60, 22, 78);
    ctx.fillStyle = shade(o.c, -0.16); ctx.fillRect(14, -60, 16, 78);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -22, 30, 36, 0, 0, TAU); ink(ctx); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, 8); ctx.lineTo(-9, 30); ctx.moveTo(16, 8); ctx.lineTo(9, 30); ctx.stroke();
    box(ctx, -13, 30, 26, 18, 3); fill(ctx, '#a9713f'); ink(ctx); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-13, 38); ctx.lineTo(13, 38); ink(ctx, 1.8); ctx.stroke();
  },
  planet(ctx, o) {
    glow(ctx, 0, 0, 58, 'rgba(190,170,255,0.35)');
    circle(ctx, 0, 0, 26); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.save(); circle(ctx, 0, 0, 26); ctx.clip();
    ctx.fillStyle = o.c2; ctx.fillRect(-26, -8, 52, 8); ctx.fillRect(-26, 8, 52, 6);
    circle(ctx, -10, -16, 6); fill(ctx, shade(o.c, 0.18));
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 4, 46, 12, -0.28, 0, TAU);
    ctx.strokeStyle = shade(o.c2, 0.1); ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 4, 46, 12, -0.28, Math.PI * 0.05, Math.PI * 0.95);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  },
  comet(ctx, o) {
    const g = ctx.createLinearGradient(0, 0, -86, 34);
    g.addColorStop(0, 'rgba(200,230,255,0.85)'); g.addColorStop(1, 'rgba(200,230,255,0)');
    ctx.fillStyle = g; poly(ctx, [[2, -10], [-88, 40], [-70, 8], [8, 8]]); ctx.fill();
    glow(ctx, 0, 0, 34, 'rgba(210,240,255,0.7)');
    circle(ctx, 0, 0, 13); fill(ctx, o.c); ink(ctx, 2); ctx.stroke();
    circle(ctx, -4, -3, 3.4); fill(ctx, shade(o.c, -0.14));
  },
  boat(ctx, o) {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -58); ctx.stroke();
    poly(ctx, [[4, -56], [4, 14], [44, 14]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    poly(ctx, [[-4, -48], [-4, 14], [-34, 14]]); fill(ctx, shade(o.c, -0.1)); ink(ctx); ctx.stroke();
    if (o.text) signText(ctx, o.text, 17, -16, 26, o.c2);
    poly(ctx, [[-48, 18], [52, 18], [38, 44], [-34, 44]]); fill(ctx, o.c2); ink(ctx); ctx.stroke();
    ctx.fillStyle = shade(o.c2, -0.22); ctx.fillRect(-42, 26, 88, 6);
    circle(ctx, -18, 35, 5); fill(ctx, '#f4e3bb'); ink(ctx, 1.8); ctx.stroke();
    circle(ctx, 8, 35, 5); fill(ctx, '#f4e3bb'); ink(ctx, 1.8); ctx.stroke();
    poly(ctx, [[0, -58], [20, -52], [0, -45]]); fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
  },
  rowboat(ctx, o) {
    poly(ctx, [[-46, 6], [46, 6], [32, 30], [-32, 30]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.fillStyle = shade(o.c, 0.22); ctx.fillRect(-46, 0, 92, 8);
    ink(ctx, 2); ctx.strokeRect(-46, 0, 92, 8);
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 2); ctx.lineTo(-38, -22); ctx.moveTo(10, 2); ctx.lineTo(40, -20); ctx.stroke();
    box(ctx, -14, -12, 28, 14, 3); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
  },
  lighthouse(ctx, o) {
    glow(ctx, 0, -78, 52, 'rgba(255,224,150,0.55)');
    poly(ctx, [[-20, 70], [-13, -52], [13, -52], [20, 70]]); fill(ctx, '#f2ead8'); ink(ctx); ctx.stroke();
    ctx.save(); poly(ctx, [[-20, 70], [-13, -52], [13, -52], [20, 70]]); ctx.clip();
    ctx.fillStyle = o.c;
    ctx.fillRect(-22, -34, 44, 22); ctx.fillRect(-22, 8, 44, 24); ctx.fillRect(-22, 50, 44, 22);
    ctx.restore();
    poly(ctx, [[-20, 70], [-13, -52], [13, -52], [20, 70]]); ink(ctx); ctx.stroke();
    box(ctx, -7, -24, 14, 18, 6); fill(ctx, '#ffd98c'); ink(ctx, 2); ctx.stroke();
    box(ctx, -8, 34, 16, 36, 7); fill(ctx, '#5b4632'); ink(ctx, 2); ctx.stroke();
    box(ctx, -17, -66, 34, 16, 3); fill(ctx, '#ffe9a8'); ink(ctx); ctx.stroke();
    poly(ctx, [[-22, -66], [0, -88], [22, -66]]); fill(ctx, o.c2); ink(ctx); ctx.stroke();
    circle(ctx, 0, -90, 4); fill(ctx, o.c2); ink(ctx, 1.6); ctx.stroke();
  },
  buoy(ctx, o) {
    poly(ctx, [[-16, 22], [16, 22], [9, -16], [-9, -16]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(-13, -2, 26, 9);
    ink(ctx, 1.8); ctx.strokeRect(-13, -2, 26, 9);
    circle(ctx, 0, -24, 7); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 30); ctx.quadraticCurveTo(-12, 22, 0, 30);
    ctx.quadraticCurveTo(12, 38, 24, 30);
    ctx.strokeStyle = 'rgba(240,250,255,0.85)'; ctx.lineWidth = 3.4; ctx.stroke();
  },
  house(ctx, o) {
    box(ctx, -38, -6, 76, 62, 3); fill(ctx, o.c); ink(ctx); ctx.stroke();
    poly(ctx, [[-46, -4], [0, -44], [46, -4]]); fill(ctx, o.c2); ink(ctx); ctx.stroke();
    box(ctx, 20, -52, 13, 24, 2); fill(ctx, shade(o.c, -0.18)); ink(ctx, 2); ctx.stroke();
    const lit = o.pat ? [0, 3] : [1, 2]; // which windows glow: a hiding place
    [[-27, 6], [12, 6], [-27, 32], [12, 32]].forEach(([x, y], i) => {
      box(ctx, x, y, 15, 17, 2); fill(ctx, lit.includes(i) ? '#ffd98c' : '#46536e');
      ink(ctx, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 7.5, y); ctx.lineTo(x + 7.5, y + 17); ink(ctx, 1.4); ctx.stroke();
    });
    box(ctx, -8, 24, 17, 32, 7); fill(ctx, shade(o.c2, -0.15)); ink(ctx, 2); ctx.stroke();
    circle(ctx, 4, 41, 2.2); fill(ctx, '#f4e3bb');
  },
  tower(ctx, o) {
    box(ctx, -24, -58, 48, 128, 4); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.fillStyle = shade(o.c, -0.14);
    for (let y = -44; y < 66; y += 22) ctx.fillRect(-24, y, 48, 3);
    poly(ctx, [[-32, -56], [0, -96], [32, -56]]); fill(ctx, o.c2); ink(ctx); ctx.stroke();
    circle(ctx, 0, -100, 5); fill(ctx, '#e8c584'); ink(ctx, 1.8); ctx.stroke();
    circle(ctx, 0, -30, 19); fill(ctx, '#f6ecd2'); ink(ctx, 3); ctx.stroke();
    const hour = o.pat ? 4.2 : 10.1; // the clock tells two different times
    ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -30);
    ctx.lineTo(Math.sin(hour / 12 * TAU) * 10, -30 - Math.cos(hour / 12 * TAU) * 10); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -30);
    ctx.lineTo(Math.sin(0.35 * TAU) * 15, -30 - Math.cos(0.35 * TAU) * 15); ctx.stroke();
    box(ctx, -8, 34, 16, 36, 8); fill(ctx, '#5b4632'); ink(ctx, 2); ctx.stroke();
    box(ctx, -7, 2, 14, 18, 6); fill(ctx, '#ffd98c'); ink(ctx, 2); ctx.stroke();
  },
  stall(ctx, o) {
    box(ctx, -42, 6, 84, 44, 3); fill(ctx, '#8a6238'); ink(ctx); ctx.stroke();
    ctx.fillStyle = shade('#8a6238', -0.2);
    for (let x = -42; x < 42; x += 14) ctx.fillRect(x, 6, 2.4, 44);
    for (let i = 0; i < 6; i++) { // striped awning; o.pat flips the lead colour
      const x = -48 + i * 16, c = (i + (o.pat ? 1 : 0)) % 2 ? o.c : '#f2ead8';
      poly(ctx, [[x, -34], [x + 16, -34], [x + 13, -6], [x + 3, -6]]);
      fill(ctx, c); ink(ctx, 1.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 8, -6, 5, 0, Math.PI); fill(ctx, c);
    }
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-44, -6); ctx.lineTo(-44, 50); ctx.moveTo(44, -6); ctx.lineTo(44, 50); ctx.stroke();
    for (const [gx, gc] of [[-28, o.c2], [0, '#e8a13c'], [28, '#7fae5a']]) {
      for (const [dx, dy] of [[-9, 0], [0, -7], [9, 0], [-4, -12], [5, -12]]) {
        circle(ctx, gx + dx, 2 + dy, 7); fill(ctx, gc); ink(ctx, 1.6); ctx.stroke();
      }
    }
    if (o.text) {
      box(ctx, -26, 56, 52, 17, 3); fill(ctx, '#f6ecd2'); ink(ctx, 2); ctx.stroke();
      signText(ctx, o.text, 0, 65, 12, INK);
    }
  },
  lamp(ctx, o) {
    glow(ctx, 0, -44, 46, 'rgba(255,220,150,0.55)');
    ctx.strokeStyle = '#33405c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(0, -34); ctx.stroke();
    poly(ctx, [[-14, 58], [14, 58], [8, 44], [-8, 44]]); fill(ctx, '#33405c'); ink(ctx, 2); ctx.stroke();
    poly(ctx, [[-13, -34], [13, -34], [9, -58], [-9, -58]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    poly(ctx, [[-17, -58], [0, -72], [17, -58]]); fill(ctx, '#33405c'); ink(ctx, 2); ctx.stroke();
    circle(ctx, 0, -46, 6); fill(ctx, '#fff3cf');
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -58); ink(ctx, 1.6); ctx.stroke();
  },
  lantern(ctx, o) {
    glow(ctx, 0, 0, 44, 'rgba(255,214,140,0.5)');
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, -30); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 30, 0, 0, TAU); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.strokeStyle = shade(o.c, -0.28); ctx.lineWidth = 2.4;
    for (const dx of [-15, -7, 0, 7, 15]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(dx) + 3, 30, 0, 0, TAU); ctx.stroke();
    }
    box(ctx, -11, -36, 22, 8, 2); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    box(ctx, -11, 28, 22, 8, 2); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    ctx.strokeStyle = o.c2; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 36); ctx.lineTo(0, 52); ctx.stroke();
    circle(ctx, 0, 0, 7); fill(ctx, '#fff3cf');
  },
  sign(ctx, o) {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(0, -6); ctx.stroke();
    box(ctx, -44, -40, 88, 38, 5); fill(ctx, o.c); ink(ctx); ctx.stroke();
    box(ctx, -38, -34, 76, 26, 4);
    ctx.strokeStyle = shade(o.c, -0.3); ctx.lineWidth = 2; ctx.stroke();
    signText(ctx, o.text || '·', 0, -20, 17, o.c2);
    circle(ctx, -38, -34, 2.4); fill(ctx, INK);
    circle(ctx, 38, -34, 2.4); fill(ctx, INK);
  },
  crate(ctx, o) {
    box(ctx, -30, -26, 60, 52, 3); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.strokeStyle = shade(o.c, -0.3); ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-30, -26); ctx.lineTo(30, 26); ctx.moveTo(30, -26); ctx.lineTo(-30, 26); ctx.stroke();
    box(ctx, -30, -26, 60, 52, 3); ink(ctx, 2.4); ctx.stroke();
    if (o.text) signText(ctx, o.text, 0, 0, 15, o.c2);
  },
  barrel(ctx, o) {
    ctx.beginPath();
    ctx.moveTo(-24, -32); ctx.quadraticCurveTo(-32, 0, -24, 32);
    ctx.lineTo(24, 32); ctx.quadraticCurveTo(32, 0, 24, -32);
    ctx.closePath(); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.strokeStyle = shade(o.c, -0.35); ctx.lineWidth = 5;
    for (const y of [-18, 0, 18]) {
      ctx.beginPath(); ctx.moveTo(-28, y); ctx.quadraticCurveTo(0, y + 5, 28, y); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, -32, 24, 7, 0, 0, TAU);
    fill(ctx, shade(o.c, 0.16)); ink(ctx, 2); ctx.stroke();
  },
  tree(ctx, o) {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 56); ctx.quadraticCurveTo(2, 26, 0, 2); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 24); ctx.quadraticCurveTo(-18, 12, -26, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(18, 8, 26, -6); ctx.stroke();
    for (const [x, y, r] of [[-26, -14, 24], [24, -18, 26], [0, -38, 30], [-6, -10, 26], [14, -2, 20]]) {
      circle(ctx, x, y, r); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    }
    for (const [x, y] of [[-24, -26], [16, -40], [28, -8], [-4, -18], [4, -52]]) {
      circle(ctx, x, y, 5); fill(ctx, o.c2); ink(ctx, 1.6); ctx.stroke();
    }
  },
  pine(ctx, o) {
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-5, 34, 10, 26);
    ink(ctx, 2); ctx.strokeRect(-5, 34, 10, 26);
    const tiers = [[-40, 40], [-32, 8], [-23, -22]];
    tiers.forEach(([half, y], i) => {
      poly(ctx, [[half, y], [0, y - 44], [-half, y]]);
      fill(ctx, shade(o.c, i * 0.07)); ink(ctx, 2.2); ctx.stroke();
    });
    if (o.pat || o.snowy) { // snow on the boughs; the copy keeps only the top tier
      ctx.fillStyle = 'rgba(245,250,255,0.92)';
      for (const [half, y] of (o.pat ? tiers : tiers.slice(2))) {
        poly(ctx, [[half * 0.72, y - 12], [0, y - 44], [-half * 0.72, y - 12], [0, y - 24]]);
        ctx.fill();
      }
    }
    circle(ctx, 0, -70, 4); fill(ctx, o.c2); ink(ctx, 1.6); ctx.stroke();
  },
};

// Second shelf: creatures, fairground pieces and props.
Object.assign(PAINTERS, {
  cat(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(24, 26); ctx.quadraticCurveTo(46, 18, 40, -8); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 16, 27, 20, 0, 0, TAU); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    circle(ctx, -20, -8, 17); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    poly(ctx, [[-34, -18], [-32, -34], [-20, -22]]); fill(ctx, o.c); ink(ctx, 2); ctx.stroke();
    poly(ctx, [[-16, -23], [-8, -36], [-4, -20]]); fill(ctx, o.c); ink(ctx, 2); ctx.stroke();
    circle(ctx, -26, -10, 2.4); fill(ctx, INK);
    circle(ctx, -14, -10, 2.4); fill(ctx, INK);
    ctx.beginPath(); ctx.arc(-20, -3, 5, 0.2, Math.PI - 0.6); ink(ctx, 2); ctx.stroke();
    ctx.strokeStyle = shade(o.c, -0.25); ctx.lineWidth = 4;
    for (const x of [-2, 10, 20]) { ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(x + 3, 16); ctx.stroke(); }
    box(ctx, -30, 4, 20, 7, 3); fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
    circle(ctx, -20, 14, 4); fill(ctx, '#e8c584'); ink(ctx, 1.6); ctx.stroke();
  },
  owl(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, 6, 24, 32, 0, 0, TAU); fill(ctx, o.c); ink(ctx); ctx.stroke();
    poly(ctx, [[-22, -18], [-26, -38], [-8, -26]]); fill(ctx, o.c); ink(ctx, 2); ctx.stroke();
    poly(ctx, [[22, -18], [26, -38], [8, -26]]); fill(ctx, o.c); ink(ctx, 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 18, 14, 18, 0, 0, TAU); fill(ctx, shade(o.c, 0.3));
    circle(ctx, -10, -10, 9); fill(ctx, '#f6ecd2'); ink(ctx, 2); ctx.stroke();
    circle(ctx, 10, -10, 9); fill(ctx, '#f6ecd2'); ink(ctx, 2); ctx.stroke();
    circle(ctx, -10, -10, 4); fill(ctx, INK);
    circle(ctx, 10, -10, 4); fill(ctx, INK);
    poly(ctx, [[-4, 0], [4, 0], [0, 7]]); fill(ctx, '#e8a13c'); ink(ctx, 1.6); ctx.stroke();
    ctx.strokeStyle = shade(o.c, -0.3); ctx.lineWidth = 3;
    for (const y of [12, 22, 32]) {
      ctx.beginPath(); ctx.arc(-6, y, 5, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(6, y, 5, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    ctx.strokeStyle = '#e8a13c'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 38); ctx.lineTo(-10, 46); ctx.moveTo(10, 38); ctx.lineTo(10, 46); ctx.stroke();
  },
  moth(ctx, o) {
    glow(ctx, 0, 0, 40, 'rgba(255,230,170,0.35)');
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * 24, -12, 24, 13, side * -0.5, 0, TAU);
      fill(ctx, o.c); ink(ctx, 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(side * 18, 12, 17, 10, side * 0.45, 0, TAU);
      fill(ctx, shade(o.c, -0.12)); ink(ctx, 2); ctx.stroke();
      circle(ctx, side * 28, -16, 5); fill(ctx, o.c2); ink(ctx, 1.6); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, 2, 7, 20, 0, 0, TAU);
    fill(ctx, shade(o.c, -0.3)); ink(ctx, 2); ctx.stroke();
    circle(ctx, 0, -18, 7); fill(ctx, shade(o.c, -0.3)); ink(ctx, 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-3, -24); ctx.quadraticCurveTo(-16, -38, -24, -36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -24); ctx.quadraticCurveTo(16, -38, 24, -36); ctx.stroke();
  },
  mushroom(ctx, o) {
    box(ctx, -11, 2, 22, 34, 8); fill(ctx, '#f0e2c8'); ink(ctx, 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 6, 38, Math.PI, 0); ctx.closePath();
    fill(ctx, o.c); ink(ctx); ctx.stroke();
    for (const [x, y, r] of [[-20, -12, 6], [4, -24, 7], [22, -10, 5], [-4, -6, 4]]) {
      circle(ctx, x, y, r); fill(ctx, '#f6ecd2');
    }
    box(ctx, -6, 18, 12, 18, 5); fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
    circle(ctx, 0, 27, 2); fill(ctx, '#f4e3bb');
  },
  flowerpot(ctx, o) {
    poly(ctx, [[-24, 6], [24, 6], [17, 44], [-17, 44]]); fill(ctx, o.c2); ink(ctx); ctx.stroke();
    box(ctx, -27, -4, 54, 13, 3); fill(ctx, shade(o.c2, -0.14)); ink(ctx, 2); ctx.stroke();
    ctx.strokeStyle = '#4d7a44'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(dx, -22, dx * 1.3, -34); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(dx * 0.7, -18, 9, 4.4, dx > 0 ? -0.6 : 0.6, 0, TAU);
      fill(ctx, '#5d9151'); ink(ctx, 1.6); ctx.stroke();
    }
    for (const [x, y] of [[-19, -38], [0, -46], [19, -38]]) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        circle(ctx, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6.4);
        fill(ctx, o.c); ink(ctx, 1.5); ctx.stroke();
      }
      circle(ctx, x, y, 5); fill(ctx, '#e8a13c'); ink(ctx, 1.5); ctx.stroke();
    }
  },
  bench(ctx, o) {
    ctx.fillStyle = o.c;
    for (const y of [-26, -12]) { box(ctx, -46, y, 92, 9, 3); ctx.fill(); ink(ctx, 2); ctx.stroke(); }
    box(ctx, -48, 8, 96, 10, 3); fill(ctx, shade(o.c, 0.08)); ink(ctx, 2); ctx.stroke();
    ctx.strokeStyle = '#33405c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-38, -30); ctx.lineTo(-38, 40); ctx.moveTo(38, -30); ctx.lineTo(38, 40); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-44, 40); ctx.lineTo(-30, 40); ctx.moveTo(30, 40); ctx.lineTo(44, 40); ctx.stroke();
    if (o.pat) { // a forgotten scarf draped on the seat
      ctx.strokeStyle = o.c2; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-18, 4); ctx.quadraticCurveTo(2, -4, 20, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 6); ctx.lineTo(24, 26); ctx.stroke();
    }
  },
  cart(ctx, o) {
    box(ctx, -44, -18, 88, 34, 4); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.fillStyle = shade(o.c, -0.2);
    for (let x = -44; x < 44; x += 15) ctx.fillRect(x, -18, 2.6, 34);
    for (const [x, y, c] of [[-28, -26, o.c2], [-8, -32, '#e8a13c'], [14, -28, o.c2], [32, -24, '#7fae5a'], [2, -22, '#c95d4e']]) {
      circle(ctx, x, y, 11); fill(ctx, c); ink(ctx, 2); ctx.stroke();
    }
    for (const x of [-28, 28]) {
      circle(ctx, x, 28, 15); fill(ctx, '#5b4632'); ink(ctx, 2.4); ctx.stroke();
      circle(ctx, x, 28, 5); fill(ctx, '#e8c584');
      ctx.strokeStyle = '#e8c584'; ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4;
        ctx.beginPath(); ctx.moveTo(x, 28);
        ctx.lineTo(x + Math.cos(a) * 13, 28 + Math.sin(a) * 13); ctx.stroke();
      }
    }
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(44, -6); ctx.lineTo(66, -18); ctx.stroke();
  },
  fountain(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, 40, 58, 16, 0, 0, TAU); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 36, 48, 11, 0, 0, TAU); fill(ctx, '#7fc4d8'); ink(ctx, 2); ctx.stroke();
    box(ctx, -7, -16, 14, 54, 4); fill(ctx, shade(o.c, -0.1)); ink(ctx, 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -18, 30, 9, 0, 0, TAU); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    circle(ctx, 0, -34, 8); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(170,225,245,0.95)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-26, -13, 13, 26]) {
      ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(dx, -52, dx * 1.25, -16); ctx.stroke();
    }
    for (const dx of [-38, 38]) {
      ctx.beginPath(); ctx.moveTo(dx * 0.6, -14); ctx.quadraticCurveTo(dx, -2, dx * 1.1, 32); ctx.stroke();
    }
  },
  bunting(ctx, o) {
    const cols = [o.c, o.c2, '#e8a13c', '#7fae5a', '#c95d4e'];
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-70, -26); ctx.quadraticCurveTo(0, 6, 70, -26); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7, x = -70 + t * 140, y = -26 + Math.sin(t * Math.PI) * 26;
      poly(ctx, [[x - 9, y - 2], [x + 9, y - 2], [x, y + 18]]);
      fill(ctx, cols[(i + (o.pat ? 2 : 0)) % cols.length]); ink(ctx, 1.8); ctx.stroke();
    }
  },
  flagpole(ctx, o) {
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, -62); ctx.stroke();
    circle(ctx, 0, -66, 5); fill(ctx, '#e8c584'); ink(ctx, 1.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -60);
    ctx.quadraticCurveTo(26, -68, 50, -56); ctx.quadraticCurveTo(26, -46, 0, -38);
    ctx.closePath(); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    circle(ctx, 20, -52, 7); fill(ctx, o.c2); ink(ctx, 1.6); ctx.stroke();
    if (o.text) signText(ctx, o.text, 20, -52, 13, '#f6ecd2');
  },
  telescope(ctx, o) {
    ctx.save(); ctx.rotate(-0.62);
    box(ctx, -58, -13, 116, 26, 8); fill(ctx, o.c); ink(ctx); ctx.stroke();
    box(ctx, 40, -16, 22, 32, 6); fill(ctx, o.c2); ink(ctx, 2.2); ctx.stroke();
    box(ctx, -70, -8, 16, 16, 4); fill(ctx, shade(o.c, -0.2)); ink(ctx, 2); ctx.stroke();
    ctx.fillStyle = '#e8c584'; ctx.fillRect(-30, -13, 8, 26); ctx.fillRect(12, -13, 8, 26);
    ctx.restore();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 12); ctx.lineTo(-30, 62); ctx.moveTo(0, 12); ctx.lineTo(30, 62);
    ctx.moveTo(0, 12); ctx.lineTo(2, 62); ctx.stroke();
    circle(ctx, 0, 10, 8); fill(ctx, '#e8c584'); ink(ctx, 2); ctx.stroke();
  },
  dome(ctx, o) {
    box(ctx, -62, 6, 124, 64, 4); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 8, 58, Math.PI, 0); ctx.closePath();
    fill(ctx, o.c2); ink(ctx); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 8, 58, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = shade(o.c2, -0.25); ctx.lineWidth = 3;
    for (const dx of [-36, -18, 0, 18, 36]) {
      ctx.beginPath(); ctx.moveTo(dx, -52); ctx.quadraticCurveTo(dx * 1.4, -10, dx * 1.5, 8); ctx.stroke();
    }
    ctx.fillStyle = o.pat ? shade(o.c2, -0.35) : '#1d2942'; // slit open or shuttered
    ctx.fillRect(14, -52, 17, 60);
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 8, 58, Math.PI, 0); ink(ctx); ctx.stroke();
    for (const x of [-42, -14, 14, 42]) {
      box(ctx, x - 8, 26, 16, 24, 7); fill(ctx, '#ffd98c'); ink(ctx, 2); ctx.stroke();
    }
    box(ctx, -10, 40, 20, 30, 9); fill(ctx, '#5b4632'); ink(ctx, 2); ctx.stroke();
  },
  ferris(ctx, o) {
    ctx.strokeStyle = '#33405c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6); ctx.lineTo(-44, 92); ctx.moveTo(0, 6); ctx.lineTo(44, 92); ctx.stroke();
    circle(ctx, 0, 0, 74); ctx.strokeStyle = o.c; ctx.lineWidth = 6; ctx.stroke();
    circle(ctx, 0, 0, 56); ctx.strokeStyle = shade(o.c, -0.2); ctx.lineWidth = 3; ctx.stroke();
    const cols = [o.c2, '#e8a13c', '#7fae5a', '#c95d4e', '#6a8fc9', '#b07fc9'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.39, x = Math.cos(a) * 74, y = Math.sin(a) * 74;
      ctx.strokeStyle = shade(o.c, -0.15); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, y); ctx.stroke();
      box(ctx, x - 13, y - 2, 26, 20, 6); fill(ctx, cols[i % cols.length]); ink(ctx, 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.fillRect(x - 8, y + 3, 16, 7);
    }
    circle(ctx, 0, 0, 13); fill(ctx, '#f6ecd2'); ink(ctx, 2.6); ctx.stroke();
    signText(ctx, o.text || '★', 0, 1, 15, INK);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      circle(ctx, Math.cos(a) * 74, Math.sin(a) * 74, 3.4);
      fill(ctx, i % 2 ? '#ffd98c' : '#fff3cf');
    }
  },
  carousel(ctx, o) {
    poly(ctx, [[-72, -34], [0, -84], [72, -34]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.save(); poly(ctx, [[-72, -34], [0, -84], [72, -34]]); ctx.clip();
    ctx.fillStyle = '#f2ead8';
    for (const x of [-54, -18, 18, 54]) { poly(ctx, [[x - 12, -30], [0, -84], [x + 12, -30]]); ctx.fill(); }
    ctx.restore();
    poly(ctx, [[-72, -34], [0, -84], [72, -34]]); ink(ctx); ctx.stroke();
    circle(ctx, 0, -88, 6); fill(ctx, '#e8c584'); ink(ctx, 2); ctx.stroke();
    box(ctx, -72, -36, 144, 13, 5); fill(ctx, o.c2); ink(ctx, 2.2); ctx.stroke();
    for (let i = 0; i < 9; i++) { circle(ctx, -64 + i * 16, -29.5, 3.6); fill(ctx, '#ffd98c'); }
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
    for (const x of [-52, -18, 18, 52]) { ctx.beginPath(); ctx.moveTo(x, -24); ctx.lineTo(x, 44); ctx.stroke(); }
    for (const [hx, hc] of [[-36, '#f2ead8'], [36, '#e8d8c8']]) { // two painted horses
      ctx.beginPath(); ctx.ellipse(hx, 18, 24, 13, 0, 0, TAU); fill(ctx, hc); ink(ctx, 2.2); ctx.stroke();
      poly(ctx, [[hx + 16, 10], [hx + 30, -12], [hx + 38, -4], [hx + 26, 16]]);
      fill(ctx, hc); ink(ctx, 2); ctx.stroke();
      ctx.strokeStyle = shade(hc, -0.3); ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx + 24, -10); ctx.quadraticCurveTo(hx + 14, 2, hx + 18, 12); ctx.stroke();
      ctx.strokeStyle = hc; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(hx - 14, 28); ctx.lineTo(hx - 20, 46);
      ctx.moveTo(hx + 14, 28); ctx.lineTo(hx + 22, 44); ctx.stroke();
      box(ctx, hx - 10, 2, 20, 12, 4); fill(ctx, hx < 0 ? o.c : o.c2); ink(ctx, 1.8); ctx.stroke();
      circle(ctx, hx + 31, -6, 2); fill(ctx, INK);
    }
    ctx.beginPath(); ctx.ellipse(0, 56, 78, 13, 0, 0, TAU);
    fill(ctx, shade(o.c2, -0.15)); ink(ctx, 2.4); ctx.stroke();
  },
  tent(ctx, o) {
    poly(ctx, [[-58, 52], [0, -58], [58, 52]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.save(); poly(ctx, [[-58, 52], [0, -58], [58, 52]]); ctx.clip();
    ctx.fillStyle = '#f2ead8';
    for (const x of [-36, 0, 36]) { poly(ctx, [[x - 13, 52], [0, -58], [x + 13, 52]]); ctx.fill(); }
    ctx.restore();
    poly(ctx, [[-58, 52], [0, -58], [58, 52]]); ink(ctx); ctx.stroke();
    poly(ctx, [[-17, 52], [0, 2], [17, 52]]); fill(ctx, '#2a2f45'); ink(ctx, 2); ctx.stroke();
    poly(ctx, [[0, 2], [17, 52], [30, 52]]); fill(ctx, shade(o.c, -0.18)); ink(ctx, 2); ctx.stroke();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -78); ctx.stroke();
    poly(ctx, [[0, -78], [26, -71], [0, -63]]); fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
    if (o.text) signText(ctx, o.text, 0, -30, 15, '#f6ecd2');
  },
  snowman(ctx, o) {
    circle(ctx, 0, 34, 30); fill(ctx, '#f4f8fc'); ink(ctx, 2.4); ctx.stroke();
    circle(ctx, 0, -8, 21); fill(ctx, '#f4f8fc'); ink(ctx, 2.4); ctx.stroke();
    circle(ctx, 0, -38, 15); fill(ctx, '#f4f8fc'); ink(ctx, 2.4); ctx.stroke();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -12); ctx.lineTo(-44, -30); ctx.moveTo(16, -12); ctx.lineTo(42, -34); ctx.stroke();
    box(ctx, -17, -66, 34, 8, 3); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    box(ctx, -12, -86, 24, 22, 3); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    ctx.fillStyle = shade(o.c2, 0.35); ctx.fillRect(-12, -70, 24, 6);
    circle(ctx, -5, -41, 2.2); fill(ctx, INK);
    circle(ctx, 5, -41, 2.2); fill(ctx, INK);
    poly(ctx, [[0, -37], [17, -34], [0, -32]]); fill(ctx, '#e87f3c'); ink(ctx, 1.6); ctx.stroke();
    ctx.strokeStyle = o.c; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-13, -24); ctx.quadraticCurveTo(0, -17, 13, -24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -22); ctx.lineTo(16, 2); ctx.stroke();
    for (const y of [-2, 14, 30]) { circle(ctx, 0, y, 3); fill(ctx, INK); }
  },
  gift(ctx, o) {
    box(ctx, -26, -8, 52, 44, 3); fill(ctx, o.c); ink(ctx); ctx.stroke();
    box(ctx, -30, -22, 60, 16, 3); fill(ctx, shade(o.c, 0.12)); ink(ctx, 2.2); ctx.stroke();
    ctx.fillStyle = o.c2; ctx.fillRect(-6, -22, 12, 58);
    ctx.strokeStyle = o.c2; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(-13, -32, 13, 8, -0.5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(13, -32, 13, 8, 0.5, 0, TAU); ctx.stroke();
    circle(ctx, 0, -26, 6); fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
  },
  wreath(ctx, o) {
    circle(ctx, 0, 0, 30); ctx.strokeStyle = o.c; ctx.lineWidth = 17; ctx.stroke();
    circle(ctx, 0, 0, 38); ink(ctx, 2); ctx.stroke();
    circle(ctx, 0, 0, 21); ink(ctx, 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.3;
      circle(ctx, Math.cos(a) * 30, Math.sin(a) * 30, 4.6);
      fill(ctx, i % 2 ? o.c2 : '#e8c584'); ink(ctx, 1.4); ctx.stroke();
    }
    poly(ctx, [[0, 34], [-16, 50], [-4, 52], [0, 42], [4, 52], [16, 50]]);
    fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
  },
  laundry(ctx, o) {
    const cols = [o.c, '#f2ead8', o.c2, '#e8a13c'];
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-72, -30); ctx.quadraticCurveTo(0, -8, 72, -30); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) / 4, x = -72 + t * 144, y = -30 + Math.sin(t * Math.PI) * 18;
      const w = i % 2 ? 26 : 32, h = i % 2 ? 30 : 38;
      box(ctx, x - w / 2, y, w, h, 2);
      fill(ctx, cols[(i + (o.pat && i === 1 ? 1 : 0)) % cols.length]); ink(ctx, 2); ctx.stroke();
      ctx.fillStyle = 'rgba(42,47,69,0.16)'; ctx.fillRect(x - w / 2, y + h - 7, w, 7);
    }
  },
  arch(ctx, o) {
    box(ctx, -52, -52, 22, 112, 4); fill(ctx, o.c); ink(ctx); ctx.stroke();
    box(ctx, 30, -52, 22, 112, 4); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -40, 52, Math.PI, 0); ctx.lineTo(30, -40);
    ctx.arc(0, -40, 30, 0, Math.PI, true); ctx.closePath();
    fill(ctx, shade(o.c, 0.06)); ink(ctx); ctx.stroke();
    for (const x of [-41, 41]) {
      box(ctx, x - 7, -30, 14, 20, 6); fill(ctx, '#ffd98c'); ink(ctx, 2); ctx.stroke();
    }
    if (o.text) signText(ctx, o.text, 0, -78, 16, o.c2);
    circle(ctx, 0, -40, 6); fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
  },
  bookshelf(ctx, o) {
    box(ctx, -44, -56, 88, 116, 4); fill(ctx, '#6b4a2f'); ink(ctx); ctx.stroke();
    const cols = [o.c, o.c2, '#7fae5a', '#e8a13c', '#6a8fc9', '#c95d4e', '#b07fc9'];
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = -44 + shelf * 38;
      let x = -38, i = shelf * 3;
      while (x < 30) {
        const w = 9 + ((i * 7) % 5), h = 26 + ((i * 11) % 7);
        box(ctx, x, y + 30 - h, w, h, 1.5);
        fill(ctx, cols[(i + (o.pat && shelf === 1 ? 2 : 0)) % cols.length]);
        ink(ctx, 1.5); ctx.stroke();
        x += w + 2.4; i++;
      }
      ctx.fillStyle = '#54382a'; ctx.fillRect(-44, y + 30, 88, 6);
    }
  },
  jar(ctx, o) {
    glow(ctx, 0, 4, 46, 'rgba(255,236,160,0.45)');
    box(ctx, -24, -26, 48, 66, 12); fill(ctx, 'rgba(205,232,240,0.5)'); ink(ctx, 2.6); ctx.stroke();
    box(ctx, -20, -38, 40, 14, 4); fill(ctx, o.c2); ink(ctx, 2.2); ctx.stroke();
    for (const [x, y] of [[-11, 8], [8, -6], [13, 20], [-6, 28], [2, 12]]) {
      circle(ctx, x, y, 4.6); fill(ctx, '#ffe98c'); ink(ctx, 1.4); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(-15, 22); ctx.stroke();
  },
  umbrella(ctx, o) {
    ctx.beginPath(); ctx.arc(0, 2, 48, Math.PI, 0); ctx.closePath();
    fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 2, 48, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = o.c2;
    for (const x of [-32, 0, 32]) { poly(ctx, [[x - 13, 4], [0, -48], [x + 13, 4]]); ctx.fill(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 2, 48, Math.PI, 0); ink(ctx); ctx.stroke();
    for (let i = 0; i <= 6; i++) {
      ctx.beginPath(); ctx.arc(-48 + i * 16 + 8, 2, 8, Math.PI, 0); ink(ctx, 2); ctx.stroke();
    }
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, 44); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, 44, 9, Math.PI, 0, true); ctx.stroke();
  },
  pumpkin(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, 8, 36, 30, 0, 0, TAU); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.strokeStyle = shade(o.c, -0.25); ctx.lineWidth = 3;
    for (const dx of [-20, -9, 9, 20]) {
      ctx.beginPath(); ctx.ellipse(dx * 0.4, 8, Math.abs(dx), 29, 0, 0, TAU); ctx.stroke();
    }
    box(ctx, -5, -32, 10, 16, 4); fill(ctx, '#4d7a44'); ink(ctx, 2); ctx.stroke();
    if (o.pat) { // a carved face appears
      poly(ctx, [[-18, -2], [-6, -2], [-12, 8]]); fill(ctx, '#ffd98c'); ink(ctx, 1.8); ctx.stroke();
      poly(ctx, [[6, -2], [18, -2], [12, 8]]); fill(ctx, '#ffd98c'); ink(ctx, 1.8); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, 20); ctx.lineTo(-8, 14); ctx.lineTo(0, 21); ctx.lineTo(8, 14); ctx.lineTo(16, 20);
      ctx.lineTo(10, 27); ctx.lineTo(-10, 27); ctx.closePath();
      fill(ctx, '#ffd98c'); ink(ctx, 1.8); ctx.stroke();
    }
  },
  chimney(ctx, o) {
    box(ctx, -17, -30, 34, 66, 3); fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.fillStyle = shade(o.c, -0.2);
    for (let y = -18; y < 34; y += 13) ctx.fillRect(-17, y, 34, 2.6);
    box(ctx, -21, -40, 42, 12, 3); fill(ctx, shade(o.c, -0.12)); ink(ctx, 2.2); ctx.stroke();
    ctx.fillStyle = 'rgba(245,248,252,0.9)';
    circle(ctx, -6, -56, 10); ctx.fill();
    if (o.pat) { // the copy's smoke thins to one puff
      circle(ctx, 8, -70, 13); ctx.fill();
      circle(ctx, 24, -86, 16); ctx.fill();
    }
  },
  pigeon(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, 6, 22, 15, -0.25, 0, TAU); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    circle(ctx, 18, -8, 10); fill(ctx, shade(o.c, -0.08)); ink(ctx, 2.2); ctx.stroke();
    poly(ctx, [[27, -10], [37, -6], [27, -3]]); fill(ctx, '#e8a13c'); ink(ctx, 1.6); ctx.stroke();
    circle(ctx, 20, -11, 2.2); fill(ctx, INK);
    ctx.beginPath(); ctx.ellipse(-4, 4, 14, 9, -0.35, 0, TAU);
    fill(ctx, shade(o.c, -0.2)); ink(ctx, 1.8); ctx.stroke();
    poly(ctx, [[-20, 10], [-38, 20], [-34, 6], [-18, 0]]);
    fill(ctx, shade(o.c, -0.28)); ink(ctx, 1.8); ctx.stroke();
    ctx.strokeStyle = '#c95d4e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 20); ctx.lineTo(-4, 30); ctx.moveTo(6, 19); ctx.lineTo(6, 30); ctx.stroke();
    ctx.beginPath(); ctx.arc(12, -2, 7, 0.4, 2.4);
    ctx.strokeStyle = o.c2; ctx.lineWidth = 5; ctx.stroke();
  },
  skater(ctx, o) {
    circle(ctx, 0, -44, 11); fill(ctx, '#f0c8a0'); ink(ctx, 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -48, 11, Math.PI, 0); ctx.closePath();
    fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    circle(ctx, 0, -60, 4.6); fill(ctx, '#f2ead8'); ink(ctx, 1.6); ctx.stroke();
    poly(ctx, [[-12, -32], [12, -32], [19, 8], [-19, 8]]); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(-19, 2, 38, 6);
    ctx.strokeStyle = o.c; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -26); ctx.lineTo(-34, -12); ctx.moveTo(10, -26); ctx.lineTo(32, -36); ctx.stroke();
    ctx.strokeStyle = '#33405c'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-6, 10); ctx.lineTo(-10, 40); ctx.moveTo(7, 10); ctx.lineTo(26, 34); ctx.stroke();
    ctx.strokeStyle = '#c9d6e2'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, 44); ctx.lineTo(2, 44); ctx.moveTo(18, 40); ctx.lineTo(38, 34); ctx.stroke();
    ctx.strokeStyle = o.c2; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-11, -34); ctx.quadraticCurveTo(0, -28, 11, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -32); ctx.lineTo(16, -14); ctx.stroke();
  },
  reindeer(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, 14, 36, 22, 0, 0, TAU); fill(ctx, o.c); ink(ctx, 2.4); ctx.stroke();
    poly(ctx, [[26, 2], [44, -30], [56, -24], [40, 12]]); fill(ctx, o.c); ink(ctx, 2.2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(52, -26, 15, 11, 0.5, 0, TAU);
    fill(ctx, shade(o.c, 0.12)); ink(ctx, 2.2); ctx.stroke();
    circle(ctx, 64, -20, 5); fill(ctx, o.c2); ink(ctx, 1.8); ctx.stroke();
    circle(ctx, 50, -32, 2.6); fill(ctx, INK);
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    for (const dx of [40, 52]) {
      ctx.beginPath(); ctx.moveTo(dx, -38); ctx.quadraticCurveTo(dx - 4, -58, dx - 14, -66); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dx - 6, -52); ctx.lineTo(dx - 20, -54);
      ctx.moveTo(dx - 10, -60); ctx.lineTo(dx - 12, -74); ctx.stroke();
    }
    ctx.strokeStyle = shade(o.c, -0.18); ctx.lineWidth = 8;
    for (const x of [-24, -10, 18, 30]) {
      ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x + 2, 52); ctx.stroke();
    }
    box(ctx, -18, -6, 34, 16, 5); fill(ctx, o.c2); ink(ctx, 2); ctx.stroke();
    circle(ctx, 30, -2, 5); fill(ctx, '#e8c584'); ink(ctx, 1.6); ctx.stroke();
    poly(ctx, [[-34, 4], [-48, 16], [-32, 20]]); fill(ctx, shade(o.c, 0.2)); ink(ctx, 1.8); ctx.stroke();
  },
  stone(ctx, o) {
    poly(ctx, [[-24, 48], [-19, -40], [-4, -52], [15, -44], [23, 48]]);
    fill(ctx, o.c); ink(ctx); ctx.stroke();
    ctx.strokeStyle = shade(o.c, -0.22); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(-4, 30); ctx.stroke();
    if (o.text) signText(ctx, o.text, 2, -8, 22, o.c2);
    ctx.fillStyle = 'rgba(110,160,90,0.8)';
    ctx.beginPath(); ctx.ellipse(-14, 44, 16, 7, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16, 46, 13, 6, 0, 0, TAU); ctx.fill();
  },
  windmill(ctx, o) {
    poly(ctx, [[-30, 70], [-18, -34], [18, -34], [30, 70]]); fill(ctx, o.c); ink(ctx); ctx.stroke();
    poly(ctx, [[-24, -32], [0, -58], [24, -32]]); fill(ctx, o.c2); ink(ctx, 2.2); ctx.stroke();
    box(ctx, -8, 36, 16, 34, 8); fill(ctx, '#5b4632'); ink(ctx, 2); ctx.stroke();
    box(ctx, -7, -6, 14, 18, 6); fill(ctx, '#ffd98c'); ink(ctx, 2); ctx.stroke();
    ctx.save(); ctx.translate(0, -44); ctx.rotate(o.pat ? 0.46 : 0.1);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate((i / 4) * TAU);
      poly(ctx, [[0, 0], [7, -62], [24, -58], [12, -4]]);
      fill(ctx, '#f2ead8'); ink(ctx, 2); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    circle(ctx, 0, -44, 7); fill(ctx, '#8a6238'); ink(ctx, 2); ctx.stroke();
  },
});
