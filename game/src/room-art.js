// room-art.js — the glasshouse at night, painted procedurally on one canvas:
// deep-teal glass and mint moonlight, four specimen cards (the clue, hidden
// in plain sight), a grow bench where the moonflower is raised step by step,
// the seed cabinet (LOCK I), the keypad irrigation safe (LOCK II), and the
// door whose three bloom dials are LOCK III, held by a living vine.
// One frame holds the whole escape room; what matters catches the eye second.

import { SPECIMEN_CARDS, DIAL_SOLUTION, dialSymbolAt } from './puzzles.js';
import { drawItemIcon, drawBee, drawBloom } from './inventory.js';
import { drawDial, CONSOLE_DIAL_CENTERS, DIAL_CONSOLE, drawDialSymbol } from './dial-lock.js';
import { drawKeypadDevice } from './keypad-panel.js';
import { roundRectPath } from './input.js';

export const CARDS = { x: 28, y: 80, w: 400, h: 238 };
export const POSTER = { x: 28, y: 330, w: 150, h: 106 };
export const GROW = { x: 192, y: 322, w: 236, h: 126 };
export const BENCH = { x: 28, y: 458, w: 400, h: 124 };
export const VINEPOT = { x: 330, y: 400, w: 88, h: 58 };
export const CABINET = { x: 452, y: 80, w: 236, h: 252 };
export const SAFE = { x: 452, y: 348, w: 236, h: 234 };
export const DOOR = { x: 712, y: 80, w: 264, h: 502 };
export const WINDOW = { x: 1000, y: 80, w: 252, h: 148 };
export const SHELF = { x: 1000, y: 238, w: 252, h: 36 };
export const TRAYS = { x: 1000, y: 282, w: 252, h: 138 };
export const SINK = { x: 1000, y: 432, w: 148, h: 150 };
export const TERRARIUM = { x: 1162, y: 432, w: 90, h: 150 };
// small zones inside the one room — every one is a real, clickable hotspot
export const MISTPIPE = { x: 28, y: 60, w: 1224, h: 18 };
export const ORCHIDS = { x: 712, y: 80, w: 264, h: 54 };
export const VINE = { x: 952, y: 140, w: 24, h: 340 };
export const THERMOMETER = { x: 1212, y: 96, w: 32, h: 104 };
export const RAINGAUGE = { x: 1206, y: 196, w: 38, h: 70 };
export const FLYTRAP = { x: 366, y: 350, w: 54, h: 62 };
export const COMPOST = { x: 36, y: 486, w: 64, h: 84 };
export const SOIL = { x: 150, y: 500, w: 96, h: 72 };
export const BEE_SPOTS = {
  'bee-window': { x: 1104, y: 122, w: 44, h: 40 },
  'bee-grow': { x: 296, y: 390, w: 44, h: 40 },
  'bee-terrarium': { x: 1182, y: 486, w: 48, h: 44 },
};

function seeded(n) {
  let s = (n * 2654435761) % 4294967296;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.save(); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y); ctx.restore();
}
function panel(ctx, r, fill, stroke, lw = 2.5, rad = 12) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRectPath(ctx, r.x + 4, r.y + 6, r.w, r.h, rad); ctx.fill();
  ctx.fillStyle = fill; roundRectPath(ctx, r.x, r.y, r.w, r.h, rad); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}
function leaf(ctx, cx, cy, s, angle, color = '#57b47e') {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(s * 0.5, 0, s * 0.55, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(8,50,38,0.6)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s, 0); ctx.stroke();
  ctx.restore();
}

// A lock's nameplate: cream on deep teal, green once open. Big enough to
// read at contact-sheet size — that is the point.
export function drawLockPlaque(ctx, x, y, w, h, title, sub, open) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRectPath(ctx, x + 3, y + 4, w, h, 8); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (open) { g.addColorStop(0, '#2e7d4f'); g.addColorStop(1, '#17452c'); }
  else { g.addColorStop(0, '#0f4234'); g.addColorStop(1, '#06231c'); }
  ctx.fillStyle = g; roundRectPath(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = open ? '#9fe89f' : '#ffd23f'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, (open ? '✓ ' : '') + title, x + w / 2, y + h / 2 - (sub ? 11 : 0), '700 23px Georgia, serif', '#fdf6e0');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 14, '700 14px Georgia, serif', open ? '#b9e8c4' : '#ffd23f');
  ctx.restore();
}

export function drawGlasshouse(ctx, state, timeMs, fx) {
  drawWall(ctx, timeMs);
  drawCards(ctx, state);
  drawPoster(ctx);
  drawGrowBench(ctx, state, timeMs);
  drawBench(ctx, state);
  drawCabinet(ctx, state);
  drawSafe(ctx, state, timeMs);
  drawDoor(ctx, state, fx, timeMs);
  drawWindow(ctx, state, timeMs);
  drawShelf(ctx);
  drawTrays(ctx, state, timeMs);
  drawSinkAndTerrarium(ctx, state, timeMs);
  drawMistPipe(ctx, timeMs);
  drawBees(ctx, state, timeMs);
  drawFloor(ctx);
  drawMoonGlow(ctx, timeMs);
  drawVignette(ctx);
}

function drawWall(ctx, timeMs) {
  const g = ctx.createLinearGradient(0, 56, 0, 582);
  g.addColorStop(0, '#17503f'); g.addColorStop(0.55, '#0f3d31'); g.addColorStop(1, '#082a22');
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 526);
  // glass panes: pale mint seams with a diagonal sheen, sweating at night
  ctx.strokeStyle = 'rgba(190,240,215,0.13)'; ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 106) { ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x, 582); ctx.stroke(); }
  for (let y = 56; y <= 582; y += 88) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  const sheen = ctx.createLinearGradient(0, 56, 1280, 582);
  sheen.addColorStop(0, 'rgba(210,250,230,0.10)');
  sheen.addColorStop(0.45, 'rgba(210,250,230,0.02)');
  sheen.addColorStop(0.75, 'rgba(255,240,190,0.07)');
  sheen.addColorStop(1, 'rgba(210,250,230,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 56, 1280, 526);
  // condensation droplets, seeded so stills never shimmer between frames
  const rnd = seeded(7);
  ctx.fillStyle = 'rgba(220,250,240,0.28)';
  for (let i = 0; i < 90; i++) {
    ctx.beginPath(); ctx.arc(rnd() * 1280, 64 + rnd() * 510, 1.6 + rnd() * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  // silhouetted leaves pressing against the glass from outside — unease
  ctx.save(); ctx.globalAlpha = 0.35;
  const rnd2 = seeded(19);
  for (let i = 0; i < 16; i++) {
    leaf(ctx, rnd2() * 1280, 70 + rnd2() * 120, 46 + rnd2() * 40, rnd2() * Math.PI, '#06231c');
  }
  ctx.restore();
}

function drawPlantIcon(ctx, plant, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy);
  if (plant === 'ORCHID') {
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.quadraticCurveTo(s * 0.1, 0, 0, -s * 0.55); ctx.stroke();
    leaf(ctx, 0, s * 0.75, s * 0.85, 2.7); leaf(ctx, 0, s * 0.85, s * 0.85, 0.45);
    drawBloom(ctx, 0, -s * 0.62, s * 0.52, '#f27bb0', '#a81e5a');
    drawBloom(ctx, -s * 0.5, -s * 0.25, s * 0.36, '#f7a8c8', '#a81e5a');
  } else if (plant === 'FERN') {
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const tipX = i * s * 0.42, tipY = -s * (0.95 - Math.abs(i) * 0.16);
      ctx.beginPath(); ctx.moveTo(0, s * 0.9);
      ctx.quadraticCurveTo(i * s * 0.2, 0, tipX, tipY); ctx.stroke();
      for (let k = 1; k <= 4; k++) {
        const t = k / 5;
        const px = i * s * 0.2 * t + tipX * t * t, py = s * 0.9 + (tipY - s * 0.9) * t;
        leaf(ctx, px, py, s * 0.34 * (1 - t * 0.5), -0.7 + i * 0.25, '#57b47e');
        leaf(ctx, px, py, s * 0.34 * (1 - t * 0.5), 2.4 + i * 0.25, '#57b47e');
      }
    }
  } else if (plant === 'VENUS') {
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.95); ctx.quadraticCurveTo(s * 0.15, s * 0.2, 0, -s * 0.2); ctx.stroke();
    leaf(ctx, 0, s * 0.85, s * 0.9, 2.8); leaf(ctx, 0, s * 0.9, s * 0.9, 0.35);
    // the trap: two toothed jaws, red inside
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(0, -s * 0.28); ctx.rotate(dir * 0.62);
      ctx.fillStyle = '#57b47e';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.34, s * 0.52, s * 0.36, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d63a5e';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.34, s * 0.42, s * 0.27, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 2.4;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * s * 0.14, -s * 0.62);
        ctx.lineTo(i * s * 0.17, -s * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else { // CACTUS
    ctx.fillStyle = '#2e8a5b';
    roundRectPath(ctx, -s * 0.3, -s * 0.95, s * 0.6, s * 1.85, s * 0.3); ctx.fill();
    roundRectPath(ctx, -s * 0.85, -s * 0.35, s * 0.34, s * 0.75, s * 0.17); ctx.fill();
    ctx.fillRect(-s * 0.85, s * 0.18, s * 0.6, s * 0.24);
    roundRectPath(ctx, s * 0.52, -s * 0.55, s * 0.34, s * 0.75, s * 0.17); ctx.fill();
    ctx.fillRect(s * 0.28, -s * 0.02, s * 0.58, s * 0.24);
    ctx.strokeStyle = 'rgba(253,246,224,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    const rnd = seeded(5);
    for (let i = 0; i < 14; i++) {
      const px = (rnd() - 0.5) * s * 1.3, py = (rnd() - 0.5) * s * 1.6;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 4, py - 5); ctx.stroke();
    }
    drawBloom(ctx, 0, -s * 1.02, s * 0.3, '#ffd23f', '#e84a8a');
  }
  ctx.restore();
}

function drawCards(ctx, state) {
  const r = CARDS;
  panel(ctx, r, '#0d352b', '#57b47e', 3);
  text(ctx, 'SPECIMEN CARDS · CLUE IN PLAIN SIGHT', r.x + r.w / 2, r.y + 24, '700 15px Georgia, serif', '#ffd23f');
  ctx.strokeStyle = 'rgba(253,246,224,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(r.x + 14, r.y + 44); ctx.quadraticCurveTo(r.x + r.w / 2, r.y + 58, r.x + r.w - 14, r.y + 44); ctx.stroke();
  SPECIMEN_CARDS.forEach((card, i) => {
    const px = r.x + 18 + i * 95, py = r.y + 52 + (i % 2) * 7, pw = 86, ph = 158;
    ctx.save();
    ctx.translate(px + pw / 2, py); ctx.rotate((i - 1.5) * 0.018); ctx.translate(-pw / 2, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(4, 6, pw, ph);
    ctx.fillStyle = '#fdf6e0'; ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, pw - 4, ph - 4);
    drawPlantIcon(ctx, card.plant, pw / 2, 44, 27);
    text(ctx, card.drops, pw / 2 - 12, 106, '700 36px Georgia, serif', '#1d6a9a');
    ctx.save(); ctx.translate(pw / 2 + 20, 104);
    drawDialSymbol(ctx, 'drop', 13, '#57b8d8'); ctx.restore();
    text(ctx, card.plant, pw / 2, 132, '700 15px Georgia, serif', '#14342a');
    text(ctx, 'BED ' + card.bed, pw / 2, 149, '700 13px "Courier New", monospace', '#e84a8a');
    ctx.fillStyle = '#c25e35'; ctx.fillRect(pw / 2 - 5, -8, 10, 16); // peg
    ctx.restore();
  });
  if (state.hasNote) text(ctx, 'water drops · in BED order', r.x + r.w / 2, r.y + r.h - 14, 'italic 15px Georgia, serif', '#a8d8c0');
}

function drawPoster(ctx) {
  const r = POSTER;
  panel(ctx, r, '#fdf0d0', '#a81e5a', 2.5, 6);
  text(ctx, 'WATER', r.x + r.w / 2, r.y + 22, '700 21px Georgia, serif', '#1d6a9a');
  text(ctx, 'BEFORE FEED', r.x + r.w / 2, r.y + 47, '700 19px Georgia, serif', '#a81e5a');
  text(ctx, '— or the bloom bites —', r.x + r.w / 2, r.y + 71, 'italic 13.5px Georgia, serif', '#5a4a22');
  text(ctx, 'SHE IS HUNGRY', r.x + r.w / 2, r.y + 93, '700 12.5px Georgia, serif', '#a84a28');
}

function drawGrowBench(ctx, state, timeMs) {
  const r = GROW;
  panel(ctx, r, '#0d352b', '#57b47e', 2.5);
  text(ctx, 'GROW BENCH · MOONFLOWER', r.x + r.w / 2, r.y + 18, '700 15px Georgia, serif', '#ffd23f');
  // bench slats
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(r.x + 14, r.y + 104, r.w - 28, 9);
  ctx.fillStyle = 'rgba(64,40,18,0.4)';
  for (let i = 0; i < 5; i++) ctx.fillRect(r.x + 30 + i * 42, r.y + 104, 4, 9);
  // the moonflower pot, growing through its stages in plain sight
  const cx = r.x + 78, baseY = r.y + 104;
  if (!state.planted) {
    ctx.save(); ctx.globalAlpha = 0.55;
    drawItemIcon(ctx, 'clay-pot', cx, baseY - 18, 1.15);
    ctx.restore();
    text(ctx, state.hasSeeds ? 'seeds + pot → plant her' : 'one night only', cx, baseY - 52, 'italic 13px Georgia, serif', '#8fc4ab');
  } else if (!state.watered) {
    drawItemIcon(ctx, 'planted-pot', cx, baseY - 18, 1.3);
    text(ctx, 'planted — she thirsts', cx, baseY - 56, 'italic 13px Georgia, serif', '#a8d8c0');
  } else if (!state.bloomed) {
    drawItemIcon(ctx, 'watered-sprout', cx, baseY - 18, 1.35);
    text(ctx, 'watered — now feed her', cx, baseY - 62, 'italic 13px Georgia, serif', '#a8d8c0');
  } else {
    const glow = 0.75 + 0.25 * Math.sin(timeMs / 600);
    ctx.save();
    ctx.shadowColor = `rgba(255,240,190,${0.9 * glow})`; ctx.shadowBlur = 30;
    drawItemIcon(ctx, state.pollinated ? 'pollinated-bloom' : 'night-bloom', cx, baseY - 18, 1.3);
    ctx.restore();
    text(ctx, state.pollinated ? 'BEE · DROP · BLOOM' : 'she blooms — pollinate her',
      cx, baseY - 74, '700 13.5px Georgia, serif', '#ffd23f');
  }
  // the venus flytrap, counting fingers (its own hotspot)
  const f = FLYTRAP;
  ctx.fillStyle = '#c25e35';
  ctx.beginPath();
  ctx.moveTo(f.x + 8, f.y + f.h - 16); ctx.lineTo(f.x + f.w - 8, f.y + f.h - 16);
  ctx.lineTo(f.x + f.w - 14, f.y + f.h); ctx.lineTo(f.x + 14, f.y + f.h);
  ctx.closePath(); ctx.fill();
  const snap = state.flytrapSnaps > 0 && (timeMs % 4000) < 500;
  ctx.save();
  ctx.translate(f.x + f.w / 2, f.y + 26);
  if (snap) ctx.scale(1, 0.55);
  drawPlantIcon(ctx, 'VENUS', 0, 0, 24);
  ctx.restore();
  text(ctx, 'VENUS', f.x + f.w / 2, f.y + f.h + 12, '700 11px Georgia, serif', '#f7a8c8');
}

function drawBench(ctx, state) {
  const r = BENCH;
  ctx.fillStyle = '#6e4a2e'; ctx.fillRect(r.x, r.y, r.w, 16);
  ctx.fillStyle = '#4a2f1a'; ctx.fillRect(r.x, r.y + 16, r.w, r.h - 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
  for (let i = 0; i < 3; i++) {
    const dx = r.x + 118 + i * 96;
    if (dx + 86 > r.x + r.w - 8) break;
    ctx.fillStyle = '#5a3a22'; roundRectPath(ctx, dx, r.y + 30, 86, 60, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,170,0.25)'; ctx.stroke();
    ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.arc(dx + 43, r.y + 60, 6, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'POTTING BENCH', r.x + 300, r.y + 112, '700 13px Georgia, serif', 'rgba(255,230,190,0.6)');
  // compost bin (own hotspot, left)
  const c = COMPOST;
  ctx.fillStyle = '#2e5a44'; roundRectPath(ctx, c.x, c.y + 12, c.w, c.h - 12, 7); ctx.fill();
  ctx.strokeStyle = '#57b47e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#1d4232'; roundRectPath(ctx, c.x - 3, c.y, c.w + 6, 16, 6); ctx.fill();
  leaf(ctx, c.x + 14, c.y + 34, 22, 0.5); leaf(ctx, c.x + 30, c.y + 52, 20, 2.6, '#8a6a2e');
  text(ctx, 'COMPOST', c.x + c.w / 2, c.y + c.h - 12, '700 11px Georgia, serif', '#c8ecd8');
  // soil sacks (own hotspot, middle)
  const so = SOIL;
  for (const [dx, dy, label] of [[0, 18, 'SOIL'], [44, 8, 'MOON']]) {
    ctx.fillStyle = dx ? '#8a6a42' : '#6e5230';
    roundRectPath(ctx, so.x + dx, so.y + dy, 52, so.h - dy, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fdf6e0'; roundRectPath(ctx, so.x + dx + 7, so.y + dy + 16, 38, 20, 3); ctx.fill();
    text(ctx, label, so.x + dx + 26, so.y + dy + 27, '700 11px Georgia, serif', '#5a3a1e');
  }
  // seed trays + a trowel on the bench top
  ctx.save(); ctx.translate(r.x + 52, r.y - 8); ctx.rotate(-0.05);
  ctx.fillStyle = '#2e5a44'; ctx.fillRect(-36, -6, 72, 12);
  ctx.fillStyle = '#57b47e';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-26 + i * 13, -8, 4.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // pruning shears on the bench (until taken)
  if (!state.hasShears) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,210,63,0.85)'; ctx.shadowBlur = 10;
    drawItemIcon(ctx, 'shears', r.x + 120, r.y - 14, 1.25);
    ctx.restore();
  }
  // terracotta pot sealed by a living vine
  const p = VINEPOT;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h + 3, p.w / 2, 7, 0, 0, Math.PI * 2); ctx.fill();
  const pg = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y);
  pg.addColorStop(0, '#a84a28'); pg.addColorStop(0.5, '#d06a3a'); pg.addColorStop(1, '#8a3a1e');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(p.x + 8, p.y + 14); ctx.lineTo(p.x + p.w - 8, p.y + 14);
  ctx.lineTo(p.x + p.w - 18, p.y + p.h); ctx.lineTo(p.x + 18, p.y + p.h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b85530'; roundRectPath(ctx, p.x, p.y, p.w, 16, 5); ctx.fill();
  ctx.strokeStyle = '#6e2f16'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = state.vineCut ? '#33200f' : '#4a2f1a';
  ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + 6, p.w / 2 - 8, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (!state.vineCut) {
    // the vine wraps the lid shut, leaves and all
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y + 30);
    ctx.quadraticCurveTo(p.x + p.w / 2, p.y - 8, p.x + p.w + 4, p.y + 26);
    ctx.quadraticCurveTo(p.x + p.w / 2, p.y + 44, p.x + 2, p.y + 40);
    ctx.stroke();
    leaf(ctx, p.x + 16, p.y + 2, 24, -0.7); leaf(ctx, p.x + 52, p.y - 4, 26, 0.3);
    leaf(ctx, p.x + 70, p.y + 22, 22, 1.1, '#2e8a5b');
  } else if (!state.hasSeedKey) {
    ctx.shadowColor = 'rgba(255,215,120,0.95)'; ctx.shadowBlur = 14;
    drawItemIcon(ctx, 'seed-key', p.x + p.w / 2, p.y + 2, 0.95);
    ctx.shadowBlur = 0;
  }
  text(ctx, 'VINE POT', p.x + p.w / 2, p.y + 38, '700 13px Georgia, serif', '#fdf0d0');
  ctx.restore();
}

function packetRow(ctx, x, y, labels, colors) {
  labels.forEach((label, i) => {
    const bx = x + i * 58;
    ctx.fillStyle = colors[i % colors.length];
    roundRectPath(ctx, bx, y, 46, 52, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(bx, y, 46, 10);
    drawBloom(ctx, bx + 23, y + 21, 8, '#fdf6e0', '#ffd23f');
    text(ctx, label, bx + 23, y + 43, '700 10px Georgia, serif', '#fdf6e0');
  });
}

function drawCabinet(ctx, state) {
  const r = CABINET;
  panel(ctx, r, '#0d352b', '#57b47e', 3);
  drawLockPlaque(ctx, r.x + 18, r.y + 14, r.w - 36, 52, 'LOCK I', 'SEED CABINET · KEY', state.lock1);
  const gx = r.x + 18, gy = r.y + 80, gw = r.w - 36, gh = 118;
  ctx.fillStyle = '#06231c'; roundRectPath(ctx, gx, gy, gw, gh, 8); ctx.fill();
  packetRow(ctx, gx + 14, gy + 10, ['MOON', 'FERN', 'ORCHID'], ['#7a2a6e', '#2e7d5b', '#a81e5a']);
  packetRow(ctx, gx + 14, gy + 64, ['VENUS', 'CACTUS', 'BEE'], ['#c23a5e', '#2e8a5b', '#c98a1e']);
  ctx.fillStyle = 'rgba(210,250,230,0.10)';
  ctx.beginPath(); ctx.moveTo(gx + 20, gy + gh); ctx.lineTo(gx + 90, gy); ctx.lineTo(gx + 140, gy); ctx.lineTo(gx + 70, gy + gh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = state.lock1 ? '#7dd87d' : '#ffd23f'; ctx.lineWidth = 3;
  roundRectPath(ctx, gx, gy, gw, gh, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, gy); ctx.lineTo(r.x + r.w / 2, gy + gh); ctx.stroke();
  if (state.lock1) text(ctx, 'open — note · seeds · pot · can taken', r.x + r.w / 2, r.y + 222, 'italic 13.5px Georgia, serif', '#b9e8c4');
  else {
    ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 218, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(r.x + r.w / 2 - 3.5, r.y + 218, 7, 14);
    text(ctx, 'brass keyhole', r.x + r.w / 2, r.y + 242, 'italic 13.5px Georgia, serif', '#a8d8c0');
  }
}

function drawSafe(ctx, state, timeMs) {
  const r = SAFE;
  panel(ctx, r, '#0d352b', '#57b47e', 3);
  drawLockPlaque(ctx, r.x + 18, r.y + 14, r.w - 36, 52, 'LOCK II', 'KEYPAD SAFE · 4 DIGITS', state.lock2);
  const wx = r.x + 58, wy = r.y + 142;
  ctx.save(); ctx.translate(wx, wy);
  ctx.strokeStyle = '#e3b34e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + (state.lock2 ? 0.7 : 0);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke();
  }
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  text(ctx, state.lock2 ? 'OPEN' : 'IRRIGATION', wx, wy + 56, '700 13px Georgia, serif', state.lock2 ? '#9fe89f' : '#a8d8c0');
  text(ctx, state.lock2 ? 'brush · crank · feed' : 'FEED & TOOLS', wx, wy + 74, '700 11.5px Georgia, serif', '#8fc4ab');
  drawKeypadDevice(ctx, state, timeMs);
}

function drawDoor(ctx, state, fx, timeMs) {
  const r = DOOR;
  panel(ctx, r, '#0a2e26', '#57b47e', 3, 14);
  const open = fx.doorOpen01;
  if (open > 0) {
    const lg = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
    lg.addColorStop(0, `rgba(255,246,210,${0.97 * open})`);
    lg.addColorStop(1, `rgba(190,240,200,${0.8 * open})`);
    ctx.fillStyle = lg; roundRectPath(ctx, r.x + 14, r.y + 14, r.w - 28, r.h - 28, 10); ctx.fill();
    // dawn garden silhouettes in the doorway
    ctx.save(); ctx.globalAlpha = open * 0.5;
    leaf(ctx, r.x + 60, r.y + 420, 90, -0.9, '#2e7d5b');
    leaf(ctx, r.x + 180, r.y + 460, 100, 2.6, '#2e7d5b');
    drawBloom(ctx, r.x + 190, r.y + 150, 30, '#ffffff', '#ffd23f');
    ctx.restore();
  }
  const doorW = (r.w - 28) * (1 - open * 0.82);
  ctx.save();
  const dg = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
  dg.addColorStop(0, '#1d6a50'); dg.addColorStop(0.5, '#24805f'); dg.addColorStop(1, '#14453a');
  ctx.fillStyle = dg; roundRectPath(ctx, r.x + 14, r.y + 14, doorW, r.h - 28, 10); ctx.fill();
  ctx.strokeStyle = '#06231c'; ctx.lineWidth = 3; ctx.stroke();
  // glass panes in the door leaf
  ctx.strokeStyle = 'rgba(210,250,230,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const px = r.x + 14 + (doorW / 4) * i;
    ctx.beginPath(); ctx.moveTo(px, r.y + 14); ctx.lineTo(px, r.y + r.h - 14); ctx.stroke();
  }
  ctx.restore();
  if (open < 0.6) {
    const px = r.x + r.w / 2, py = r.y + 108;
    ctx.fillStyle = '#06231c'; ctx.beginPath(); ctx.arc(px, py, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e3b34e'; ctx.lineWidth = 5; ctx.stroke();
    const pg = ctx.createRadialGradient(px - 12, py - 14, 6, px, py, 38);
    pg.addColorStop(0, '#c8f2dc'); pg.addColorStop(1, '#2e8a6e');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 36, 0, Math.PI * 2); ctx.fill();
    drawBloom(ctx, px, py - 15, 13, '#ffffff', '#ffd23f');
    text(ctx, 'GLASSHOUSE', px, py + 13, '700 10.5px Georgia, serif', '#0d352b');
    text(ctx, 'DO NOT FEED', px, py + 26, '700 9.5px Georgia, serif', '#a81e5a');
    [['I', state.lock1], ['II', state.lock2], ['III', state.lock3]].forEach(([label, isOpen], i) => {
      const lx = r.x + 62 + i * 70, ly = r.y + 182;
      ctx.fillStyle = isOpen ? '#7dd87d' : '#e84a8a';
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(lx, ly, 10, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      text(ctx, label, lx, ly + 26, '700 15px Georgia, serif', '#fdf6e0');
    });
    text(ctx, '· BLOOM DIALS ·', r.x + r.w / 2, r.y + 232, '700 15px Georgia, serif', '#ffd23f');
  }
  // hanging orchids across the door head (own hotspot)
  for (let i = 0; i < 3; i++) {
    const hx = r.x + 52 + i * 80, hy = r.y + 34;
    ctx.strokeStyle = 'rgba(253,246,224,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx, r.y + 6); ctx.lineTo(hx, hy - 8); ctx.stroke();
    ctx.fillStyle = '#c25e35';
    ctx.beginPath();
    ctx.moveTo(hx - 17, hy - 8); ctx.lineTo(hx + 17, hy - 8);
    ctx.lineTo(hx + 12, hy + 14); ctx.lineTo(hx - 12, hy + 14);
    ctx.closePath(); ctx.fill();
    drawBloom(ctx, hx - 8, hy - 18, 11, '#f27bb0', '#a81e5a');
    drawBloom(ctx, hx + 10, hy - 24, 9, '#f7a8c8', '#a81e5a');
    leaf(ctx, hx - 4, hy - 10, 22, 2.9); leaf(ctx, hx + 2, hy - 8, 22, 0.3);
  }
  // dial console plate
  const dc = DIAL_CONSOLE;
  ctx.fillStyle = '#0d352b'; roundRectPath(ctx, dc.x, dc.y, dc.w, dc.h, 12); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.stroke();
  CONSOLE_DIAL_CENTERS.forEach((c, i) => {
    drawDial(ctx, c.x, c.y, c.r, fx.dialRotations[i],
      dialSymbolAt(state.dialSteps[i]) === DIAL_SOLUTION[i] && state.pollinated);
  });
  drawLockPlaque(ctx, dc.x + 14, dc.y + 98, dc.w - 28, 48, 'LOCK III',
    state.pollinated ? 'BEE · DROP · BLOOM' : 'GROW THE BLOOM FIRST', state.lock3);
  // the living vine winding the door's right edge (own hotspot) —
  // it visibly loosens once the bloom is pollinated
  ctx.save();
  ctx.strokeStyle = state.pollinated ? '#57b47e' : '#1d6a44';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  const sway = state.pollinated ? Math.sin(timeMs / 700) * 3 : 0;
  ctx.moveTo(r.x + r.w - 16 + sway, r.y + 60);
  for (let yy = 60; yy <= 470; yy += 46) {
    ctx.quadraticCurveTo(r.x + r.w - 34 + sway, r.y + yy + 23, r.x + r.w - 14 + sway, r.y + yy + 46);
  }
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    leaf(ctx, r.x + r.w - 26 + sway, r.y + 96 + i * 66, 26, i % 2 ? 2.7 : 0.4,
      state.pollinated ? '#7dd87d' : '#2e8a5b');
  }
  if (state.pollinated) drawBloom(ctx, r.x + r.w - 22 + sway, r.y + 150, 13, '#ffffff', '#ffd23f');
  ctx.restore();
  if (open > 0.5) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,240,190,${0.85 * open})`; ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(255,230,160,0.95)'; ctx.shadowBlur = 26;
    roundRectPath(ctx, r.x + 10, r.y + 10, r.w - 20, r.h - 20, 12); ctx.stroke();
    ctx.restore();
  }
  // crank socket
  const sx = r.x + r.w / 2, sy = r.y + r.h - 18;
  ctx.fillStyle = '#06231c'; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = state.crankFitted ? '#7dd87d' : '#e3b34e'; ctx.lineWidth = 3; ctx.stroke();
  if (state.crankFitted) drawItemIcon(ctx, 'iron-crank', sx + 16, sy - 4, 0.8);
  else text(ctx, 'crank socket', sx + 58, sy, 'italic 12.5px Georgia, serif', 'rgba(253,246,224,0.65)', 'left');
}

function drawWindow(ctx, state, timeMs) {
  const r = WINDOW;
  panel(ctx, r, '#0a2e26', '#57b47e', 2.5);
  text(ctx, 'RAIN ON GLASS', r.x + 104, r.y + 20, '700 15px Georgia, serif', '#ffd23f');
  // night sky, moon, rain streaks behind the panes
  const sky = ctx.createLinearGradient(0, r.y + 34, 0, r.y + r.h - 12);
  sky.addColorStop(0, '#123a4a'); sky.addColorStop(1, '#1d5a50');
  ctx.fillStyle = sky; roundRectPath(ctx, r.x + 14, r.y + 34, r.w - 62, r.h - 48, 8); ctx.fill();
  ctx.save();
  roundRectPath(ctx, r.x + 14, r.y + 34, r.w - 62, r.h - 48, 8); ctx.clip();
  ctx.fillStyle = '#fdf6e0'; ctx.shadowColor = '#fdf6e0'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(r.x + 58, r.y + 66, 17, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#123a4a';
  ctx.beginPath(); ctx.arc(r.x + 67, r.y + 60, 14, 0, Math.PI * 2); ctx.fill();
  const rnd = seeded(31);
  ctx.strokeStyle = 'rgba(200,240,255,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const rx = r.x + 20 + rnd() * (r.w - 76);
    const ry = r.y + 40 + ((rnd() * 90 + timeMs / 14) % 92);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 13); ctx.stroke();
  }
  leaf(ctx, r.x + 30, r.y + r.h - 26, 52, -0.5, '#06231c');
  leaf(ctx, r.x + 150, r.y + r.h - 20, 58, 2.8, '#06231c');
  ctx.restore();
  ctx.strokeStyle = 'rgba(210,250,230,0.5)'; ctx.lineWidth = 2;
  roundRectPath(ctx, r.x + 14, r.y + 34, r.w - 62, r.h - 48, 8); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(r.x + 14 + (r.w - 62) / 2, r.y + 34); ctx.lineTo(r.x + 14 + (r.w - 62) / 2, r.y + r.h - 14);
  ctx.moveTo(r.x + 14, r.y + 34 + (r.h - 48) / 2); ctx.lineTo(r.x + r.w - 48, r.y + 34 + (r.h - 48) / 2);
  ctx.stroke();
  // thermometer on the window's right edge (own hotspot, clue)
  const t = THERMOMETER;
  ctx.fillStyle = '#fdf6e0'; roundRectPath(ctx, t.x + 6, t.y, 20, t.h, 9); ctx.fill();
  ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e84a8a';
  ctx.fillRect(t.x + 14, t.y + 30, 4, t.h - 44);
  ctx.beginPath(); ctx.arc(t.x + 16, t.y + t.h - 14, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a9a8e'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(t.x + 8, t.y + 14 + i * 16); ctx.lineTo(t.x + 13, t.y + 14 + i * 16); ctx.stroke();
  }
  text(ctx, '21°', t.x + 16, t.y - 8, '700 13px Georgia, serif', '#ffd23f');
}

function drawShelf(ctx) {
  const r = SHELF;
  ctx.fillStyle = '#6e4a2e'; ctx.fillRect(r.x, r.y + r.h - 8, r.w, 8);
  // little pots and dregs bottles
  const labels = ['H₂O', 'pH', 'MIST'];
  labels.forEach((label, i) => {
    const bx = r.x + 16 + i * 52;
    ctx.fillStyle = ['#2e8ab8', '#7a2a6e', '#2e7d5b'][i];
    roundRectPath(ctx, bx, r.y - 26, 36, 54, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; roundRectPath(ctx, bx, r.y - 26, 36, 12, 5); ctx.fill();
    ctx.fillStyle = '#06231c'; ctx.fillRect(bx + 11, r.y - 36, 14, 11);
    ctx.fillStyle = '#fdf6e0'; roundRectPath(ctx, bx + 4, r.y - 8, 28, 20, 3); ctx.fill();
    text(ctx, label, bx + 18, r.y + 3, '700 11px Georgia, serif', '#14453a');
  });
  // a sprouting pot
  drawItemIcon(ctx, 'watered-sprout', r.x + 186, r.y + 2, 0.85);
  // rain gauge at the shelf's right end (own hotspot, clue)
  const g = RAINGAUGE;
  ctx.fillStyle = 'rgba(190,230,245,0.35)';
  roundRectPath(ctx, g.x + 7, g.y, 24, g.h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(220,250,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(87,184,216,0.75)';
  ctx.fillRect(g.x + 10, g.y + g.h - 34, 18, 31);
  ctx.strokeStyle = '#fdf6e0'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(g.x + 9, g.y + 12 + i * 15); ctx.lineTo(g.x + 17, g.y + 12 + i * 15); ctx.stroke();
  }
}

function drawTrays(ctx, state, timeMs) {
  const r = TRAYS;
  panel(ctx, r, '#0d352b', '#57b47e', 2.5);
  text(ctx, 'GERMINATION TRAYS', r.x + r.w / 2, r.y + 20, '700 16px Georgia, serif', '#ffd23f');
  const steps = [
    { label: '1 PLANT', done: state.planted },
    { label: '2 WATER', done: state.watered },
    { label: '3 FEED', done: state.bloomed },
    { label: '4 POLLINATE', done: state.pollinated },
  ];
  steps.forEach((step, i) => {
    const tx = r.x + 12 + i * 60, ty = r.y + 38, tw = 54, th = 66;
    ctx.fillStyle = '#06231c'; roundRectPath(ctx, tx, ty, tw, th, 7); ctx.fill();
    ctx.strokeStyle = step.done ? '#7dd87d' : '#57b47e'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#33200f'; roundRectPath(ctx, tx + 5, ty + th - 22, tw - 10, 16, 4); ctx.fill();
    // sprouts grow taller tray by tray; finished trays glow
    const h = 14 + i * 9 + (step.done ? 8 : 0);
    ctx.strokeStyle = step.done ? '#7dd87d' : '#2e8a5b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx + tw / 2, ty + th - 20);
    ctx.quadraticCurveTo(tx + tw / 2 + 3, ty + th - 20 - h * 0.6, tx + tw / 2, ty + th - 20 - h); ctx.stroke();
    leaf(ctx, tx + tw / 2, ty + th - 20 - h * 0.7, 17, 2.8, step.done ? '#7dd87d' : '#57b47e');
    leaf(ctx, tx + tw / 2, ty + th - 20 - h * 0.85, 17, 0.35, step.done ? '#7dd87d' : '#57b47e');
    if (i === 3) drawBloom(ctx, tx + tw / 2, ty + th - 26 - h, 10, '#ffffff', '#ffd23f');
    if (step.done) text(ctx, '✓', tx + tw - 10, ty + 12, '700 15px Georgia, serif', '#7dd87d');
    text(ctx, step.label, tx + tw / 2, ty + th + 14, '700 10.5px Georgia, serif', '#fdf6e0');
  });
  const drip = Math.sin(timeMs / 500) * 1.5;
  ctx.fillStyle = 'rgba(87,184,216,0.8)';
  ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + 32 + drip, 3, 4.6, 0, 0, Math.PI * 2); ctx.fill();
}

function drawSinkAndTerrarium(ctx, state, timeMs) {
  const s = SINK;
  panel(ctx, s, '#0d352b', '#57b47e', 2.5);
  text(ctx, 'TAP & SINK', s.x + s.w / 2, s.y + 20, '700 15px Georgia, serif', '#ffd23f');
  ctx.fillStyle = '#9aa2ae'; roundRectPath(ctx, s.x + 18, s.y + 58, s.w - 36, 48, 10); ctx.fill();
  ctx.fillStyle = '#5a6a72'; roundRectPath(ctx, s.x + 28, s.y + 66, s.w - 56, 32, 8); ctx.fill();
  if (state.canFilled) {
    ctx.fillStyle = 'rgba(87,184,216,0.65)';
    roundRectPath(ctx, s.x + 32, s.y + 74, s.w - 64, 20, 6); ctx.fill();
  }
  ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y + 58); ctx.lineTo(s.x + s.w / 2, s.y + 38);
  ctx.quadraticCurveTo(s.x + s.w / 2, s.y + 26, s.x + s.w / 2 + 22, s.y + 32); ctx.stroke();
  ctx.fillStyle = '#e84a8a';
  ctx.beginPath(); ctx.arc(s.x + s.w / 2 - 16, s.y + 40, 7, 0, Math.PI * 2); ctx.fill();
  const dripY = s.y + 40 + ((timeMs / 9) % 26);
  ctx.fillStyle = 'rgba(120,210,245,0.9)';
  ctx.beginPath(); ctx.ellipse(s.x + s.w / 2 + 22, dripY, 2.8, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  text(ctx, state.hasCan && !state.canFilled ? 'fill the can here' : 'rainwater, always',
    s.x + s.w / 2, s.y + 126, 'italic 13.5px Georgia, serif', '#a8d8c0');
  text(ctx, 'the plants drink first', s.x + s.w / 2, s.y + 142, 'italic 12.5px Georgia, serif', '#8fc4ab');
  const j = TERRARIUM;
  panel(ctx, j, '#0d352b', '#57b47e', 2.5);
  text(ctx, 'TERRARIUM', j.x + j.w / 2, j.y + 20, '700 13.5px Georgia, serif', '#ffd23f');
  ctx.fillStyle = 'rgba(190,240,230,0.16)';
  ctx.beginPath();
  ctx.moveTo(j.x + 12, j.y + 122); ctx.lineTo(j.x + 12, j.y + 66);
  ctx.quadraticCurveTo(j.x + 12, j.y + 34, j.x + j.w / 2, j.y + 34);
  ctx.quadraticCurveTo(j.x + j.w - 12, j.y + 34, j.x + j.w - 12, j.y + 66);
  ctx.lineTo(j.x + j.w - 12, j.y + 122); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,250,240,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#33200f'; ctx.fillRect(j.x + 14, j.y + 112, j.w - 28, 10);
  drawPlantIcon(ctx, 'FERN', j.x + j.w / 2, j.y + 88, 22);
  drawBloom(ctx, j.x + 28, j.y + 104, 8, '#f27bb0', '#a81e5a');
  text(ctx, 'glass bees', j.x + j.w / 2, j.y + 138, 'italic 12.5px Georgia, serif', '#a8d8c0');
}

function drawMistPipe(ctx, timeMs) {
  const r = MISTPIPE;
  ctx.save();
  ctx.fillStyle = '#5a6a72'; roundRectPath(ctx, r.x, r.y + 4, r.w, 9, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(r.x, r.y + 5, r.w, 3);
  for (let x = r.x + 60; x < r.x + r.w - 30; x += 122) {
    ctx.fillStyle = '#e3b34e';
    ctx.beginPath(); ctx.moveTo(x - 6, r.y + 13); ctx.lineTo(x + 6, r.y + 13); ctx.lineTo(x, r.y + 19); ctx.closePath(); ctx.fill();
    const mist = 0.16 + 0.1 * Math.sin(timeMs / 800 + x);
    ctx.fillStyle = `rgba(210,250,240,${mist})`;
    ctx.beginPath(); ctx.ellipse(x, r.y + 30, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'MIST', r.x + 26, r.y + 9, '700 10px Georgia, serif', '#06231c');
  ctx.restore();
}

function drawBees(ctx, state, timeMs) {
  for (const [id, spot] of Object.entries(BEE_SPOTS)) {
    if (state.bees.includes(id)) continue;
    const flutter = Math.sin(timeMs / 240 + spot.x) * 2.5;
    ctx.save();
    ctx.shadowColor = 'rgba(255,233,168,0.9)'; ctx.shadowBlur = 10;
    drawBee(ctx, spot.x + spot.w / 2, spot.y + spot.h / 2 + flutter, 17, 0.95);
    ctx.restore();
  }
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 582, 0, 638);
  g.addColorStop(0, '#14453a'); g.addColorStop(1, '#082a22');
  ctx.fillStyle = g; ctx.fillRect(0, 582, 1280, 56);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  for (let x = -40; x < 1320; x += 110) { ctx.beginPath(); ctx.moveTo(x, 638); ctx.lineTo(x + 46, 582); ctx.stroke(); }
  // fallen petals and leaves on the stone
  const rnd = seeded(21);
  for (let i = 0; i < 12; i++) {
    const px = 60 + rnd() * 1160, py = 594 + rnd() * 34;
    if (i % 3 === 0) drawBloom(ctx, px, py, 7, 'rgba(253,246,224,0.85)', '#ffd23f');
    else leaf(ctx, px, py, 20 + rnd() * 12, rnd() * Math.PI, i % 2 ? '#2e7d5b' : '#57b47e');
  }
}

function drawMoonGlow(ctx, timeMs) {
  const pulse = 0.85 + 0.15 * Math.sin(timeMs / 1100);
  const g = ctx.createRadialGradient(1126, 120, 20, 1126, 120, 780);
  g.addColorStop(0, `rgba(200,245,225,${0.16 * pulse})`);
  g.addColorStop(0.5, `rgba(150,230,200,${0.06 * pulse})`);
  g.addColorStop(1, 'rgba(150,230,200,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 582);
  // pollen motes drifting in the moonlight
  const rnd = seeded(33);
  ctx.fillStyle = 'rgba(255,240,190,0.4)';
  for (let i = 0; i < 36; i++) {
    const x = (rnd() * 1280 + timeMs / 110 * (0.4 + rnd())) % 1280;
    const y = 70 + ((rnd() * 500 + timeMs / 180) % 500);
    ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 350, 400, 640, 350, 840);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,20,16,0.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 582);
}
