// keypad-panel.js — LOCK II: the keypad safe under the chemical cabinet.
// The wall unit shows a small display; clicking steps close for the big
// panel, with the photographer's note AND the four hanging prints pinned
// beside it — clue and lock in one frame. Also draws readable documents
// (note / developed print) for the note view.

import { roundRectPath } from './input.js';
import { NOTE_TEXT, DEVELOPED_PRINT_TEXT, HANGING_PRINTS } from './puzzles.js';
import { drawDialSymbol } from './dial-lock.js';

export const KEYPAD_DEVICE = { x: 552, y: 416, w: 120, h: 158 };
export const OVERLAY_KEYS = [];
{
  const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['C', '0', '⌫']];
  rows.forEach((row, r) => row.forEach((label, c) => {
    OVERLAY_KEYS.push({ label, x: 520 + c * 92, y: 290 + r * 68, w: 80, h: 58 });
  }));
}

export function drawKeypadDevice(ctx, state, timeMs) {
  const d = KEYPAD_DEVICE;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRectPath(ctx, d.x + 4, d.y + 6, d.w, d.h, 12); ctx.fill();
  const body = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
  body.addColorStop(0, '#4a2420'); body.addColorStop(0.5, '#331612'); body.addColorStop(1, '#1c0a08');
  ctx.fillStyle = body; roundRectPath(ctx, d.x, d.y, d.w, d.h, 12); ctx.fill();
  ctx.strokeStyle = '#e07840'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f3e7d3'; ctx.font = '700 16px Georgia, serif';
  ctx.fillText('KEYPAD', d.x + d.w / 2, d.y + 18);
  const disp = { x: d.x + 12, y: d.y + 30, w: d.w - 24, h: 34 };
  ctx.fillStyle = state.lock2 ? '#12351c' : '#1a0505';
  roundRectPath(ctx, disp.x, disp.y, disp.w, disp.h, 6); ctx.fill();
  ctx.strokeStyle = state.lock2 ? '#7dd87d' : '#a03a28'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 22px "Courier New", monospace';
  ctx.fillStyle = state.lock2 ? '#9fe89f' : '#ff8a5a';
  ctx.fillText((state.lock2 ? 'OPEN' : state.keypadEntry.padEnd(4, '·')).split('').join(' '), d.x + d.w / 2, disp.y + disp.h / 2 + 1);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const kx = d.x + 14 + c * 33, ky = d.y + 70 + r * 20;
    const kg = ctx.createLinearGradient(kx, ky, kx, ky + 17);
    kg.addColorStop(0, '#fbf0d8'); kg.addColorStop(1, '#d8c49c');
    ctx.fillStyle = kg; roundRectPath(ctx, kx, ky, 27, 17, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(90,30,20,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#2a1408'; ctx.font = '700 11px Georgia, serif';
    ctx.fillText(['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'][r * 3 + c], kx + 13.5, ky + 9.5);
  }
  const lampOn = state.lock2 || Math.sin(timeMs / 400) > 0;
  ctx.fillStyle = state.lock2 ? '#7dd87d' : (lampOn ? '#ff5a3c' : '#7a2012');
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h - 9, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Mini hanging prints for the keypad overlay: subject, seconds, frame.
function drawMiniPrints(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#f3e7d3'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('THE HANGING PRINTS', x, y - 12);
  HANGING_PRINTS.forEach((p, i) => {
    const px = x + (i % 2) * 138, py = y + Math.floor(i / 2) * 118;
    ctx.fillStyle = '#17110e'; roundRectPath(ctx, px, py, 126, 106, 6); ctx.fill();
    ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffb03a'; ctx.font = '700 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(p.seconds + 's', px + 63, py + 46);
    ctx.fillStyle = '#f3e7d3'; ctx.font = '700 16px Georgia, serif';
    ctx.fillText(p.subject, px + 63, py + 74);
    ctx.fillStyle = '#ff8a5a'; ctx.font = '700 14px "Courier New", monospace';
    ctx.fillText('FRAME ' + p.frame, px + 63, py + 94);
  });
  ctx.restore();
}

export function drawKeypadOverlay(ctx, state, shakeX, flash, registerHotspot) {
  ctx.fillStyle = 'rgba(12,4,4,0.86)'; ctx.fillRect(0, 56, 1280, 582);
  ctx.save(); ctx.translate(shakeX, 0);
  if (state.hasNote) drawPinnedLetter(ctx, 60, 132, -0.03, 'note');
  drawMiniPrints(ctx, 908, 168);
  const panel = { x: 470, y: 92, w: 340, h: 508 };
  const g = ctx.createLinearGradient(panel.x, panel.y, panel.x, panel.y + panel.h);
  g.addColorStop(0, '#3d1712'); g.addColorStop(1, '#1c0a08');
  ctx.fillStyle = g; roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 18); ctx.fill();
  ctx.strokeStyle = '#e07840'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e7d3'; ctx.font = '700 30px Georgia, serif';
  ctx.fillText('LOCK II · KEYPAD SAFE', 640, 144);
  ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#d8a08a';
  ctx.fillText('Four digits. The prints already told you.', 640, 174);
  const disp = { x: 510, y: 194, w: 260, h: 66 };
  ctx.fillStyle = flash === 'good' ? '#14532a' : flash === 'bad' ? '#4a1008' : '#1a0505';
  roundRectPath(ctx, disp.x, disp.y, disp.w, disp.h, 10); ctx.fill();
  ctx.strokeStyle = flash === 'good' ? '#7dd87d' : flash === 'bad' ? '#ff5a3c' : '#a03a28';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.font = '700 44px "Courier New", monospace';
  ctx.fillStyle = flash === 'bad' ? '#ff9a7a' : flash === 'good' ? '#9fe89f' : '#ffb03a';
  ctx.fillText((state.lock2 ? 'OPEN' : state.keypadEntry.padEnd(4, '·')).split('').join(' '), 640, disp.y + 47);
  for (const key of OVERLAY_KEYS) {
    const kg = ctx.createLinearGradient(key.x, key.y, key.x, key.y + key.h);
    kg.addColorStop(0, '#fbf0d8'); kg.addColorStop(1, '#d8c49c');
    ctx.fillStyle = kg; roundRectPath(ctx, key.x, key.y, key.w, key.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(90,30,20,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#2a1408';
    ctx.font = key.label === '⌫' ? '700 21px Georgia, serif' : '700 30px Georgia, serif';
    ctx.fillText(key.label === '⌫' ? 'DEL' : key.label, key.x + key.w / 2, key.y + 39);
    registerHotspot('key:' + key.label, key.x, key.y, key.w, key.h, 'Press ' + key.label);
  }
  ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#b08a7a';
  ctx.fillText('Type digits, or click. Esc to step back.', 640, 582);
  ctx.restore();
}

// Readable document, 280x380 at (x,y). kind: 'note' | 'developed'
export function drawPinnedLetter(ctx, x, y, tilt = 0, kind = 'note') {
  const developed = kind === 'developed';
  const lines = developed ? DEVELOPED_PRINT_TEXT : NOTE_TEXT;
  ctx.save();
  ctx.translate(x + 140, y + 190); ctx.rotate(tilt); ctx.translate(-140, -190);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(9, 12, 280, 380);
  const paper = ctx.createLinearGradient(0, 0, 280, 380);
  if (developed) { paper.addColorStop(0, '#211a16'); paper.addColorStop(1, '#100c0a'); }
  else { paper.addColorStop(0, '#fbf0d8'); paper.addColorStop(1, '#e8d3a8'); }
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.moveTo(0, 8); ctx.lineTo(256, 0); ctx.lineTo(280, 34);
  ctx.lineTo(272, 380); ctx.lineTo(130, 368); ctx.lineTo(4, 378);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = developed ? '#e8dcc8' : '#b39a68';
  ctx.lineWidth = developed ? 5 : 2; ctx.stroke();
  ctx.fillStyle = '#ff5a3c'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(140, 28, 10, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
  ctx.fillStyle = developed ? '#ffb03a' : '#4a1c10';
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText(developed ? 'THE DEVELOPED PRINT' : 'PHOTOGRAPHER’S NOTE', 24, 72);
  ctx.strokeStyle = 'rgba(255,90,60,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(24, 84); ctx.lineTo(256, 84); ctx.stroke();
  if (developed) {
    // the image itself: moon, moth, eye in a row
    ['moon', 'moth', 'eye'].forEach((sym, i) => {
      ctx.save(); ctx.translate(62 + i * 78, 128);
      drawDialSymbol(ctx, sym, 26, '#f3e7d3'); ctx.restore();
    });
  }
  ctx.fillStyle = developed ? '#e8dcc8' : '#3a2412';
  ctx.font = 'italic 18.5px Georgia, serif';
  const startY = developed ? 196 : 116;
  lines.forEach((line, i) => ctx.fillText(line, 24, startY + i * 26));
  ctx.save(); ctx.translate(206, 348); ctx.rotate(-0.2);
  ctx.strokeStyle = 'rgba(255,90,60,0.85)'; ctx.lineWidth = 2.4;
  roundRectPath(ctx, -58, -16, 116, 32, 4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,90,60,0.9)'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(developed ? 'MOON·MOTH·EYE' : 'DO NOT OPEN', 0, 6);
  ctx.restore();
  ctx.restore();
}
