// room-art.js — the last darkroom, painted procedurally on one canvas:
// near-black walls under a red safelight, four prints hanging to dry (the
// clue, hidden in plain sight), an enlarger, the chemical cabinet (LOCK I),
// the keypad safe (LOCK II), developing trays, and the door whose three
// aperture dials are LOCK III. One frame holds the whole escape room;
// what matters catches the eye second.

import { HANGING_PRINTS, DIAL_SOLUTION, dialSymbolAt } from './puzzles.js';
import { drawItemIcon, drawMoth } from './inventory.js';
import { drawDial, CONSOLE_DIAL_CENTERS, DIAL_CONSOLE, drawDialSymbol } from './dial-lock.js';
import { drawKeypadDevice } from './keypad-panel.js';
import { roundRectPath } from './input.js';

export const PRINTS = { x: 28, y: 80, w: 400, h: 238 };
export const POSTER = { x: 28, y: 330, w: 150, h: 106 };
export const ENLARGER = { x: 192, y: 322, w: 236, h: 126 };
export const BENCH = { x: 28, y: 458, w: 400, h: 124 };
export const CANISTER = { x: 330, y: 414, w: 88, h: 44 };
export const CABINET = { x: 452, y: 80, w: 236, h: 252 };
export const SAFE = { x: 452, y: 348, w: 236, h: 234 };
export const DOOR = { x: 712, y: 80, w: 264, h: 502 };
export const BLINDS = { x: 1000, y: 80, w: 252, h: 148 };
export const SHELF = { x: 1000, y: 238, w: 252, h: 36 };
export const TRAYS = { x: 1000, y: 282, w: 252, h: 138 };
export const SINK = { x: 1000, y: 432, w: 148, h: 150 };
export const JAR = { x: 1162, y: 432, w: 90, h: 150 };
export const SAFELIGHT = { x: 994, y: 62, w: 34, h: 34 };
export const MOTH_SPOTS = {
  'moth-blinds': { x: 1104, y: 122, w: 44, h: 40 },
  'moth-enlarger': { x: 314, y: 366, w: 44, h: 40 },
  'moth-jar': { x: 1182, y: 486, w: 48, h: 44 },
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
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRectPath(ctx, r.x + 4, r.y + 6, r.w, r.h, rad); ctx.fill();
  ctx.fillStyle = fill; roundRectPath(ctx, r.x, r.y, r.w, r.h, rad); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

// A lock's nameplate: cream on near-black, green once open. Big enough to
// read at contact-sheet size — that is the point.
export function drawLockPlaque(ctx, x, y, w, h, title, sub, open) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRectPath(ctx, x + 3, y + 4, w, h, 8); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (open) { g.addColorStop(0, '#2e6b45'); g.addColorStop(1, '#173d26'); }
  else { g.addColorStop(0, '#3d1712'); g.addColorStop(1, '#1c0a08'); }
  ctx.fillStyle = g; roundRectPath(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = open ? '#9fe89f' : '#e07840'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, (open ? '✓ ' : '') + title, x + w / 2, y + h / 2 - (sub ? 11 : 0), '700 23px Georgia, serif', '#fbf0d8');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 14, '700 14px Georgia, serif', open ? '#b9e8c4' : '#ffb03a');
  ctx.restore();
}

export function drawDarkroom(ctx, state, timeMs, fx) {
  drawWall(ctx, timeMs);
  drawPrints(ctx, state);
  drawPoster(ctx);
  drawEnlarger(ctx, state, timeMs);
  drawBench(ctx, state);
  drawCabinet(ctx, state);
  drawSafe(ctx, state, timeMs);
  drawDoor(ctx, state, fx);
  drawBlinds(ctx, state);
  drawShelf(ctx);
  drawTrays(ctx, state, timeMs);
  drawSinkAndJar(ctx, state);
  drawMoths(ctx, state, timeMs);
  drawFloor(ctx);
  drawSafelightGlow(ctx, timeMs);
  drawVignette(ctx);
}

function drawWall(ctx, timeMs) {
  const g = ctx.createLinearGradient(0, 56, 0, 582);
  g.addColorStop(0, '#3a1c16'); g.addColorStop(0.55, '#2a130e'); g.addColorStop(1, '#1a0b08');
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 526);
  // tile seams, barely there in the red dark
  ctx.strokeStyle = 'rgba(255,150,110,0.07)'; ctx.lineWidth = 1.5;
  for (let x = 0; x <= 1280; x += 80) { ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x, 582); ctx.stroke(); }
  for (let y = 56; y <= 582; y += 66) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  const rnd = seeded(7);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 130; i++) ctx.fillRect(rnd() * 1280, 56 + rnd() * 520, 2.5, 2.5);
  // safelight fixture, top-right corner, breathing
  const pulse = 0.75 + 0.25 * Math.sin(timeMs / 900);
  ctx.save();
  ctx.fillStyle = '#140806'; roundRectPath(ctx, SAFELIGHT.x, SAFELIGHT.y, SAFELIGHT.w, 12, 4); ctx.fill();
  ctx.shadowColor = 'rgba(255,60,30,0.95)'; ctx.shadowBlur = 34 * pulse;
  ctx.fillStyle = '#ff3c1e';
  ctx.beginPath(); ctx.arc(SAFELIGHT.x + 17, SAFELIGHT.y + 22, 13, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#ffb03a';
  ctx.beginPath(); ctx.arc(SAFELIGHT.x + 17, SAFELIGHT.y + 22, 6, 0, Math.PI); ctx.fill();
  ctx.restore();
}

function drawAnimal(ctx, subject, cx, cy, s, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = color; ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
  if (subject === 'OWL') {
    ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.55, s * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.45); ctx.lineTo(-s * 0.62, -s * 0.95); ctx.lineTo(-s * 0.15, -s * 0.62);
    ctx.moveTo(s * 0.5, -s * 0.45); ctx.lineTo(s * 0.62, -s * 0.95); ctx.lineTo(s * 0.15, -s * 0.62); ctx.fill();
    ctx.fillStyle = '#17110e';
    ctx.beginPath(); ctx.arc(-s * 0.24, -s * 0.28, s * 0.15, 0, Math.PI * 2); ctx.arc(s * 0.24, -s * 0.28, s * 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (subject === 'FOX') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, -s * 0.7); ctx.lineTo(-s * 0.25, -s * 0.35); ctx.lineTo(s * 0.25, -s * 0.35); ctx.lineTo(s * 0.7, -s * 0.7);
    ctx.lineTo(s * 0.55, s * 0.25); ctx.lineTo(0, s * 0.95); ctx.lineTo(-s * 0.55, s * 0.25);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#17110e';
    ctx.beginPath(); ctx.arc(-s * 0.26, s * 0.02, s * 0.1, 0, Math.PI * 2); ctx.arc(s * 0.26, s * 0.02, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else if (subject === 'HARE') {
    ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.52, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-s * 0.24, -s * 0.48, s * 0.15, s * 0.55, -0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.24, -s * 0.48, s * 0.15, s * 0.55, 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#17110e';
    ctx.beginPath(); ctx.arc(-s * 0.2, s * 0.32, s * 0.09, 0, Math.PI * 2); ctx.arc(s * 0.2, s * 0.32, s * 0.09, 0, Math.PI * 2); ctx.fill();
  } else { // MOTH
    drawMoth(ctx, 0, 0, s * 0.95);
  }
  ctx.restore();
}

function drawPrints(ctx, state) {
  const r = PRINTS;
  panel(ctx, r, '#241009', '#8a4a30', 3);
  text(ctx, 'PRINTS HANGING TO DRY · CLUE IN PLAIN SIGHT', r.x + r.w / 2, r.y + 24, '700 15px Georgia, serif', '#ffb03a');
  // string + pegs
  ctx.strokeStyle = 'rgba(232,220,200,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(r.x + 14, r.y + 44); ctx.quadraticCurveTo(r.x + r.w / 2, r.y + 58, r.x + r.w - 14, r.y + 44); ctx.stroke();
  HANGING_PRINTS.forEach((p, i) => {
    const px = r.x + 18 + i * 95, py = r.y + 52 + (i % 2) * 7, pw = 86, ph = 158;
    ctx.save();
    ctx.translate(px + pw / 2, py); ctx.rotate((i - 1.5) * 0.018); ctx.translate(-pw / 2, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(4, 6, pw, ph);
    ctx.fillStyle = '#17110e'; ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, pw - 4, ph - 4);
    drawAnimal(ctx, p.subject, pw / 2, 52, 30, '#e8c9a0');
    text(ctx, p.seconds + 's', pw / 2, 108, '700 34px Georgia, serif', '#ffb03a');
    text(ctx, p.subject, pw / 2, 132, '700 15px Georgia, serif', '#f3e7d3');
    text(ctx, 'FRAME ' + p.frame, pw / 2, 149, '700 13px "Courier New", monospace', '#ff8a5a');
    ctx.fillStyle = '#c95a3a'; ctx.fillRect(pw / 2 - 5, -8, 10, 16); // peg
    ctx.restore();
  });
  if (state.hasNote) text(ctx, 'exposure seconds · in FRAME order', r.x + r.w / 2, r.y + r.h - 14, 'italic 15px Georgia, serif', '#d8a08a');
}

function drawPoster(ctx) {
  const r = POSTER;
  panel(ctx, r, '#e8d9b8', '#7a1e12', 2.5, 6);
  text(ctx, 'DEVELOPER', r.x + r.w / 2, r.y + 22, '700 19px Georgia, serif', '#7a1e12');
  text(ctx, 'BEFORE FIXER', r.x + r.w / 2, r.y + 46, '700 19px Georgia, serif', '#7a1e12');
  text(ctx, '— or the image dies —', r.x + r.w / 2, r.y + 70, 'italic 13.5px Georgia, serif', '#5a3a22');
  text(ctx, 'NO WHITE LIGHT', r.x + r.w / 2, r.y + 92, '700 12.5px Georgia, serif', '#a03a28');
}

function drawEnlarger(ctx, state, timeMs) {
  const r = ENLARGER;
  panel(ctx, r, '#1e0f0a', '#8a4a30', 2.5);
  text(ctx, 'ENLARGER', r.x + r.w / 2, r.y + 18, '700 16px Georgia, serif', '#ffb03a');
  const cx = r.x + 78;
  // column + head + lens
  ctx.fillStyle = '#3a3f48'; ctx.fillRect(cx - 6, r.y + 30, 12, 72);
  ctx.fillStyle = '#23262e'; roundRectPath(ctx, cx - 42, r.y + 28, 84, 34, 8); ctx.fill();
  ctx.strokeStyle = '#9aa2ae'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#14161c';
  ctx.beginPath(); ctx.moveTo(cx - 20, r.y + 62); ctx.lineTo(cx + 20, r.y + 62); ctx.lineTo(cx + 10, r.y + 82); ctx.lineTo(cx - 10, r.y + 82); ctx.closePath(); ctx.fill();
  const lit = state.hasNegative || state.exposed;
  if (lit) {
    const flick = 0.85 + 0.15 * Math.sin(timeMs / 130);
    const beam = ctx.createLinearGradient(0, r.y + 82, 0, r.y + 118);
    beam.addColorStop(0, `rgba(255,200,130,${0.55 * flick})`); beam.addColorStop(1, 'rgba(255,160,90,0.05)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(cx - 10, r.y + 82); ctx.lineTo(cx + 10, r.y + 82);
    ctx.lineTo(cx + 46, r.y + 118); ctx.lineTo(cx - 46, r.y + 118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd9a0'; ctx.shadowColor = '#ffb03a'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(cx, r.y + 80, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  }
  // baseboard + paper
  ctx.fillStyle = '#2e2018'; ctx.fillRect(r.x + 18, r.y + 112, 130, 9);
  ctx.fillStyle = state.exposed ? '#e8d9b8' : '#fdfaf2';
  ctx.fillRect(cx - 34, r.y + 104, 68, 9);
  // chart: negative -> print (clue 5)
  const ch = { x: r.x + 158, y: r.y + 30, w: 64, h: 58 };
  ctx.fillStyle = '#e8d9b8'; roundRectPath(ctx, ch.x, ch.y, ch.w, ch.h, 5); ctx.fill();
  ctx.strokeStyle = '#7a1e12'; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, 'NEG →', ch.x + ch.w / 2, ch.y + 16, '700 13px Georgia, serif', '#7a1e12');
  text(ctx, 'PRINT', ch.x + ch.w / 2, ch.y + 34, '700 13px Georgia, serif', '#7a1e12');
  text(ctx, 'expose, then', ch.x + ch.w / 2, ch.y + 46, 'italic 11.5px Georgia, serif', '#5a3a22');
  text(ctx, 'develop', ch.x + ch.w / 2, ch.y + 55, 'italic 11.5px Georgia, serif', '#5a3a22');
}

function drawBench(ctx, state) {
  const r = BENCH;
  // bench top + body
  ctx.fillStyle = '#4a2c1c'; ctx.fillRect(r.x, r.y, r.w, 16);
  ctx.fillStyle = '#33200f'; ctx.fillRect(r.x, r.y + 16, r.w, r.h - 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
  for (let i = 0; i < 3; i++) {
    const dx = r.x + 18 + i * 128;
    ctx.fillStyle = '#3d2812'; roundRectPath(ctx, dx, r.y + 30, 112, 66, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,170,120,0.25)'; ctx.stroke();
    ctx.fillStyle = '#c9973f'; ctx.beginPath(); ctx.arc(dx + 56, r.y + 63, 6, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'WORK BENCH', r.x + 74, r.y + 112, '700 13px Georgia, serif', 'rgba(255,190,150,0.55)', 'left');
  // stack of test prints + a stained cloth on the bench top
  ctx.save(); ctx.translate(r.x + 52, r.y - 8); ctx.rotate(-0.06);
  ctx.fillStyle = '#cbb894'; ctx.fillRect(-34, -4, 68, 10);
  ctx.fillStyle = '#e8dcc8'; ctx.fillRect(-32, -10, 68, 10);
  ctx.fillStyle = '#17110e'; ctx.fillRect(-26, -8, 22, 6); ctx.fillRect(2, -8, 22, 6);
  ctx.restore();
  ctx.fillStyle = 'rgba(140,60,40,0.55)';
  ctx.beginPath(); ctx.ellipse(r.x + 238, r.y - 4, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  // tongs on the bench (until taken)
  if (!state.hasTongs) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,176,58,0.8)'; ctx.shadowBlur = 10;
    drawItemIcon(ctx, 'tongs', r.x + 120, r.y - 14, 1.25);
    ctx.restore();
  }
  // rusted film canister
  const c = CANISTER;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.ellipse(c.x + c.w / 2, c.y + c.h + 4, c.w / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
  const cg = ctx.createLinearGradient(c.x, c.y, c.x + c.w, c.y);
  cg.addColorStop(0, '#6e4a30'); cg.addColorStop(0.5, '#9a6a42'); cg.addColorStop(1, '#54341e');
  ctx.fillStyle = cg; roundRectPath(ctx, c.x, c.y + 12, c.w, c.h - 12, 8); ctx.fill();
  ctx.strokeStyle = '#2e1a0c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = state.canisterOpen ? '#1a0f08' : '#7a5232';
  ctx.beginPath(); ctx.ellipse(c.x + c.w / 2, c.y + 13, c.w / 2 - 4, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.stroke();
  if (state.canisterOpen && !state.hasKey) {
    ctx.shadowColor = 'rgba(255,215,120,0.95)'; ctx.shadowBlur = 14;
    drawItemIcon(ctx, 'cabinet-key', c.x + c.w / 2, c.y + 8, 0.95);
    ctx.shadowBlur = 0;
  }
  text(ctx, 'FILM · 1962', c.x + c.w / 2, c.y + 38, '700 14px Georgia, serif', '#f3e7d3');
  ctx.restore();
}

function bottleRow(ctx, x, y, labels, colors) {
  labels.forEach((label, i) => {
    const bx = x + i * 52;
    ctx.fillStyle = colors[i % colors.length];
    roundRectPath(ctx, bx, y, 36, 52, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRectPath(ctx, bx, y, 36, 12, 5); ctx.fill();
    ctx.fillStyle = '#140806'; ctx.fillRect(bx + 11, y - 10, 14, 11);
    ctx.fillStyle = '#f3e7d3'; roundRectPath(ctx, bx + 4, y + 18, 28, 20, 3); ctx.fill();
    text(ctx, label, bx + 18, y + 29, '700 11px Georgia, serif', '#7a1e12');
  });
}

function drawCabinet(ctx, state) {
  const r = CABINET;
  panel(ctx, r, '#2c1a12', '#8a4a30', 3);
  drawLockPlaque(ctx, r.x + 18, r.y + 14, r.w - 36, 52, 'LOCK I', 'CHEMICAL CABINET · KEY', state.lock1);
  // glass doors with bottles behind
  const gx = r.x + 18, gy = r.y + 80, gw = r.w - 36, gh = 118;
  ctx.fillStyle = '#180d08'; roundRectPath(ctx, gx, gy, gw, gh, 8); ctx.fill();
  bottleRow(ctx, gx + 16, gy + 14, ['DEV', 'STOP', 'FIX'], ['#7a1e12', '#8a6a1e', '#14505a']);
  bottleRow(ctx, gx + 16, gy + 66, ['H₂O', 'Ag', 'KBr'], ['#3a4a5a', '#5a3a6e', '#6e2a3a']);
  ctx.fillStyle = 'rgba(255,190,160,0.10)';
  ctx.beginPath(); ctx.moveTo(gx + 20, gy + gh); ctx.lineTo(gx + 90, gy); ctx.lineTo(gx + 140, gy); ctx.lineTo(gx + 70, gy + gh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = state.lock1 ? '#7dd87d' : '#c95a3a'; ctx.lineWidth = 3;
  roundRectPath(ctx, gx, gy, gw, gh, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, gy); ctx.lineTo(r.x + r.w / 2, gy + gh); ctx.stroke();
  // keyhole / open note
  if (state.lock1) text(ctx, 'open — note · developer · print taken', r.x + r.w / 2, r.y + 222, 'italic 13.5px Georgia, serif', '#b9e8c4');
  else {
    ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 218, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(r.x + r.w / 2 - 3.5, r.y + 218, 7, 14);
    text(ctx, 'brass keyhole', r.x + r.w / 2, r.y + 242, 'italic 13.5px Georgia, serif', '#d8a08a');
  }
}

function drawSafe(ctx, state, timeMs) {
  const r = SAFE;
  panel(ctx, r, '#241210', '#8a4a30', 3);
  drawLockPlaque(ctx, r.x + 18, r.y + 14, r.w - 36, 52, 'LOCK II', 'KEYPAD SAFE · FOUR DIGITS', state.lock2);
  // safe wheel, left of keypad
  const wx = r.x + 58, wy = r.y + 142;
  ctx.save(); ctx.translate(wx, wy);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + (state.lock2 ? 0.7 : 0);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke();
  }
  ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  text(ctx, state.lock2 ? 'OPEN' : 'REGISTERED', wx, wy + 56, '700 13px Georgia, serif', state.lock2 ? '#9fe89f' : '#d8a08a');
  text(ctx, state.lock2 ? 'fixer · crank · neg.' : 'NEGATIVES', wx, wy + 74, '700 11.5px Georgia, serif', '#a87a68');
  drawKeypadDevice(ctx, state, timeMs);
}

function drawDoor(ctx, state, fx) {
  const r = DOOR;
  panel(ctx, r, '#1c0d0a', '#8a4a30', 3, 14);
  // doorway light when open
  const open = fx.doorOpen01;
  if (open > 0) {
    const lg = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
    lg.addColorStop(0, `rgba(255,240,200,${0.95 * open})`);
    lg.addColorStop(1, `rgba(255,190,110,${0.75 * open})`);
    ctx.fillStyle = lg; roundRectPath(ctx, r.x + 14, r.y + 14, r.w - 28, r.h - 28, 10); ctx.fill();
  }
  const doorW = (r.w - 28) * (1 - open * 0.82);
  ctx.save();
  const dg = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
  dg.addColorStop(0, '#5a1e14'); dg.addColorStop(0.5, '#7a281a'); dg.addColorStop(1, '#4a180f');
  ctx.fillStyle = dg; roundRectPath(ctx, r.x + 14, r.y + 14, doorW, r.h - 28, 10); ctx.fill();
  ctx.strokeStyle = '#2e0f08'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  if (open < 0.6) {
    // porthole with red glass
    const px = r.x + r.w / 2, py = r.y + 86;
    ctx.fillStyle = '#2e0f08'; ctx.beginPath(); ctx.arc(px, py, 44, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 5; ctx.stroke();
    const pg = ctx.createRadialGradient(px - 12, py - 14, 6, px, py, 40);
    pg.addColorStop(0, '#ff7a4a'); pg.addColorStop(1, '#7a1408');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 38, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'DARKROOM', px, py - 8, '700 17px Georgia, serif', '#fbf0d8');
    text(ctx, 'DO NOT OPEN', px, py + 14, '700 14px Georgia, serif', '#ffd9c0');
    // three lock lamps
    [['I', state.lock1], ['II', state.lock2], ['III', state.lock3]].forEach(([label, isOpen], i) => {
      const lx = r.x + 62 + i * 70, ly = r.y + 178;
      ctx.fillStyle = isOpen ? '#7dd87d' : '#ff5a3c';
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(lx, ly, 10, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      text(ctx, label, lx, ly + 26, '700 15px Georgia, serif', '#f3e7d3');
    });
    text(ctx, '· APERTURE DIALS ·', r.x + r.w / 2, r.y + 232, '700 15px Georgia, serif', '#ffb03a');
  }
  // dial console plate
  const dc = DIAL_CONSOLE;
  ctx.fillStyle = '#2c1a12'; roundRectPath(ctx, dc.x, dc.y, dc.w, dc.h, 12); ctx.fill();
  ctx.strokeStyle = '#c95a3a'; ctx.lineWidth = 2.5; ctx.stroke();
  CONSOLE_DIAL_CENTERS.forEach((c, i) => {
    drawDial(ctx, c.x, c.y, c.r, fx.dialRotations[i],
      dialSymbolAt(state.dialSteps[i]) === DIAL_SOLUTION[i] && state.hasDeveloped);
  });
  drawLockPlaque(ctx, dc.x + 14, dc.y + 98, dc.w - 28, 48, 'LOCK III',
    state.hasDeveloped ? 'MOON · MOTH · EYE' : 'DEVELOP THE PRINT FIRST', state.lock3);
  if (open > 0.5) { // morning spilling around the open door
    ctx.save();
    ctx.strokeStyle = `rgba(255,230,180,${0.85 * open})`; ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(255,210,140,0.95)'; ctx.shadowBlur = 26;
    roundRectPath(ctx, r.x + 10, r.y + 10, r.w - 20, r.h - 20, 12); ctx.stroke();
    ctx.restore();
  }
  // crank socket
  const sx = r.x + r.w / 2, sy = r.y + r.h - 18;
  ctx.fillStyle = '#140806'; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = state.crankFitted ? '#7dd87d' : '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  if (state.crankFitted) drawItemIcon(ctx, 'crank', sx + 16, sy - 4, 0.8);
  else text(ctx, 'crank socket', sx + 58, sy, 'italic 12.5px Georgia, serif', 'rgba(255,200,170,0.6)', 'left');
}

function drawBlinds(ctx, state) {
  const r = BLINDS;
  panel(ctx, r, '#1e100c', '#8a4a30', 2.5);
  text(ctx, 'BLACKOUT BLINDS', r.x + r.w / 2, r.y + 20, '700 15px Georgia, serif', '#ffb03a');
  for (let i = 0; i < 7; i++) {
    const y = r.y + 38 + i * 15;
    ctx.fillStyle = i % 2 ? '#33201a' : '#40281e';
    ctx.fillRect(r.x + 16, y, r.w - 32, 11);
    ctx.fillStyle = 'rgba(255,220,170,0.20)';
    ctx.fillRect(r.x + 16, y + 10, r.w - 32, 2);
  }
}

function drawShelf(ctx) {
  const r = SHELF;
  ctx.fillStyle = '#4a2c1c'; ctx.fillRect(r.x, r.y + r.h - 8, r.w, 8);
  bottleRow(ctx, r.x + 18, r.y - 24, ['DEV', 'FIX', 'STOP', 'H₂O'], ['#7a1e12', '#14505a', '#8a6a1e', '#3a4a5a']);
}

function drawTrays(ctx, state, timeMs) {
  const r = TRAYS;
  panel(ctx, r, '#1e0f0a', '#8a4a30', 2.5);
  text(ctx, 'DEVELOPING TRAYS', r.x + r.w / 2, r.y + 20, '700 16px Georgia, serif', '#ffb03a');
  const trays = [
    { label: '1 · DEVELOPER', liquid: state.devPoured ? '#8a3a1e' : '#241612', active: state.inDeveloper },
    { label: '2 · FIXER', liquid: state.hasDeveloped ? '#1e5a66' : '#241612', active: false },
  ];
  trays.forEach((t, i) => {
    const tx = r.x + 16 + i * 118, ty = r.y + 36, tw = 104, th = 74;
    ctx.fillStyle = '#0f0806'; roundRectPath(ctx, tx, ty, tw, th, 8); ctx.fill();
    ctx.strokeStyle = '#c95a3a'; ctx.lineWidth = 2.2; ctx.stroke();
    const ripple = Math.sin(timeMs / 500 + i * 2) * 1.5;
    ctx.fillStyle = t.liquid;
    roundRectPath(ctx, tx + 6, ty + 12 + ripple * 0.3, tw - 12, th - 20, 6); ctx.fill();
    if (i === 0 && state.inDeveloper) {
      // the print surfacing: moon/moth/eye ghosting up through developer
      ctx.save(); ctx.globalAlpha = 0.75 + 0.25 * Math.sin(timeMs / 400);
      ctx.fillStyle = '#17110e'; ctx.fillRect(tx + 18, ty + 18, tw - 36, th - 34);
      ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 3; ctx.strokeRect(tx + 18, ty + 18, tw - 36, th - 34);
      ['moon', 'moth', 'eye'].forEach((sym, j) => {
        ctx.save(); ctx.translate(tx + 34 + j * 20, ty + 40);
        drawDialSymbol(ctx, sym, 8.5, '#f3e7d3'); ctx.restore();
      });
      ctx.restore();
    }
    if (i === 1 && state.hasDeveloped) {
      ctx.fillStyle = '#17110e'; ctx.fillRect(tx + 18, ty + 18, tw - 36, th - 34);
      ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 3; ctx.strokeRect(tx + 18, ty + 18, tw - 36, th - 34);
      ['moon', 'moth', 'eye'].forEach((sym, j) => {
        ctx.save(); ctx.translate(tx + 34 + j * 20, ty + 40);
        drawDialSymbol(ctx, sym, 8.5, '#ffb03a'); ctx.restore();
      });
    }
    text(ctx, t.label, tx + tw / 2, ty + th + 14, '700 13.5px Georgia, serif', '#f3e7d3');
  });
}

function drawSinkAndJar(ctx, state) {
  const s = SINK;
  panel(ctx, s, '#22120e', '#8a4a30', 2.5);
  text(ctx, 'SINK', s.x + s.w / 2, s.y + 20, '700 15px Georgia, serif', '#ffb03a');
  ctx.fillStyle = '#3a3f48'; roundRectPath(ctx, s.x + 18, s.y + 52, s.w - 36, 52, 10); ctx.fill();
  ctx.fillStyle = '#23262e'; roundRectPath(ctx, s.x + 28, s.y + 60, s.w - 56, 36, 8); ctx.fill();
  ctx.strokeStyle = '#9aa2ae'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y + 52); ctx.lineTo(s.x + s.w / 2, s.y + 34);
  ctx.quadraticCurveTo(s.x + s.w / 2, s.y + 24, s.x + s.w / 2 + 20, s.y + 28); ctx.stroke();
  text(ctx, 'wash prints,', s.x + s.w / 2, s.y + 122, 'italic 13.5px Georgia, serif', '#c98a7a');
  text(ctx, 'not hands', s.x + s.w / 2, s.y + 139, 'italic 13.5px Georgia, serif', '#c98a7a');
  const j = JAR;
  panel(ctx, j, '#1e0f0a', '#8a4a30', 2.5);
  text(ctx, 'SPECIMEN', j.x + j.w / 2, j.y + 20, '700 13.5px Georgia, serif', '#ffb03a');
  ctx.fillStyle = 'rgba(190,220,230,0.16)';
  roundRectPath(ctx, j.x + 14, j.y + 34, j.w - 28, 88, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,250,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(j.x + 12, j.y + 28, j.w - 24, 10);
  text(ctx, 'V. — 1962', j.x + j.w / 2, j.y + 136, 'italic 12.5px Georgia, serif', '#c98a7a');
}

function drawMoths(ctx, state, timeMs) {
  for (const [id, spot] of Object.entries(MOTH_SPOTS)) {
    if (state.moths.includes(id)) continue;
    const flutter = Math.sin(timeMs / 260 + spot.x) * 2;
    ctx.save();
    ctx.shadowColor = 'rgba(220,235,255,0.85)'; ctx.shadowBlur = 9;
    drawMoth(ctx, spot.x + spot.w / 2, spot.y + spot.h / 2 + flutter, 17, 0.92);
    ctx.restore();
  }
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 582, 0, 638);
  g.addColorStop(0, '#2e1a10'); g.addColorStop(1, '#180c06');
  ctx.fillStyle = g; ctx.fillRect(0, 582, 1280, 56);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2;
  for (let x = -40; x < 1320; x += 110) { ctx.beginPath(); ctx.moveTo(x, 638); ctx.lineTo(x + 46, 582); ctx.stroke(); }
  // dropped test strips
  const rnd = seeded(21);
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(90 + rnd() * 1100, 596 + rnd() * 30); ctx.rotate((rnd() - 0.5) * 0.7);
    ctx.fillStyle = i % 2 ? '#e8dcc8' : '#cbb894';
    ctx.fillRect(-26, -7, 52, 14);
    ctx.fillStyle = 'rgba(40,20,14,0.75)';
    for (let k = 0; k < 4; k++) ctx.fillRect(-22 + k * 12, -4, 8, 8);
    ctx.restore();
  }
}

function drawSafelightGlow(ctx, timeMs) {
  const pulse = 0.8 + 0.2 * Math.sin(timeMs / 900);
  const g = ctx.createRadialGradient(1011, 84, 20, 1011, 84, 760);
  g.addColorStop(0, `rgba(255,70,35,${0.20 * pulse})`);
  g.addColorStop(0.5, `rgba(200,50,25,${0.07 * pulse})`);
  g.addColorStop(1, 'rgba(160,40,20,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 582);
  // dust motes in the red light
  const rnd = seeded(33);
  ctx.fillStyle = 'rgba(255,200,170,0.35)';
  for (let i = 0; i < 36; i++) {
    const x = (rnd() * 1280 + timeMs / 90 * (0.4 + rnd())) % 1280;
    const y = 70 + ((rnd() * 500 + timeMs / 160) % 500);
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 56, 1280, 582);
}
