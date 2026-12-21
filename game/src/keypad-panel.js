// keypad-panel.js — LOCK II: a keypad set into the post office safe. The
// wall unit shows a small display; clicking it steps close for the big panel,
// where digits beep at rising pitches, a wrong code shakes and buzzes, and
// the right one — the stamps on the board, in mailing order — glows green.

import { roundRectPath } from './input.js';
import { POSTMASTERS_LETTER_TEXT, ROUTE_CARD_TEXT } from './puzzles.js';

// The keypad unit on the safe's face (the safe itself is drawn by room-art).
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
  ctx.fillStyle = 'rgba(10,14,24,0.45)';
  roundRectPath(ctx, d.x + 4, d.y + 6, d.w, d.h, 12); ctx.fill();
  const body = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
  body.addColorStop(0, '#3a4a68');
  body.addColorStop(0.5, '#27354f');
  body.addColorStop(1, '#182338');
  ctx.fillStyle = body;
  roundRectPath(ctx, d.x, d.y, d.w, d.h, 12); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6efdd';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('KEYPAD', d.x + d.w / 2, d.y + 18);

  // display
  const disp = { x: d.x + 12, y: d.y + 30, w: d.w - 24, h: 34 };
  ctx.fillStyle = state.lock2 ? '#12351c' : '#0c1a14';
  roundRectPath(ctx, disp.x, disp.y, disp.w, disp.h, 6); ctx.fill();
  ctx.strokeStyle = state.lock2 ? '#7dd87d' : '#3f6b52';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 22px "Courier New", monospace';
  ctx.fillStyle = state.lock2 ? '#9fe89f' : '#8fe3b0';
  const shown = state.lock2 ? 'OPEN' : state.keypadEntry.padEnd(4, '·');
  ctx.fillText(shown.split('').join(' '), d.x + d.w / 2, disp.y + disp.h / 2 + 1);

  // mini keys, cream like typewriter keys
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const kx = d.x + 14 + c * 33, ky = d.y + 70 + r * 20;
      const kg = ctx.createLinearGradient(kx, ky, kx, ky + 17);
      kg.addColorStop(0, '#fbf4df');
      kg.addColorStop(1, '#d9c48f');
      ctx.fillStyle = kg;
      roundRectPath(ctx, kx, ky, 27, 17, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(34,48,74,0.55)';
      ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#22304a';
      ctx.font = '700 11px Georgia, serif';
      ctx.fillText(['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'][r * 3 + c], kx + 13.5, ky + 9.5);
    }
  }
  // status lamp
  const lampOn = state.lock2 || Math.sin(timeMs / 400) > 0;
  ctx.fillStyle = state.lock2 ? '#7dd87d' : (lampOn ? '#e05a4a' : '#7a2d22');
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(d.x + d.w / 2, d.y + d.h - 9, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Close-up: big keys, the entry display, and — pinned beside it — the
// postmaster's letter, so clue and lock share one frame.
export function drawKeypadOverlay(ctx, state, shakeX, flash, registerHotspot) {
  ctx.fillStyle = 'rgba(20, 26, 40, 0.8)';
  ctx.fillRect(0, 56, 1280, 582);
  ctx.save();
  ctx.translate(shakeX, 0);

  if (state.hasLetter) drawPinnedLetter(ctx, 104, 132, -0.035, 'letter');

  const panel = { x: 470, y: 92, w: 340, h: 508 };
  const grad = ctx.createLinearGradient(panel.x, panel.y, panel.x + panel.w, panel.y + panel.h);
  grad.addColorStop(0, '#2c3d5c');
  grad.addColorStop(1, '#17233a');
  ctx.fillStyle = grad;
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 18); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3; ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6efdd';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('LOCK II · KEYPAD SAFE', 640, 144);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#a9b8cf';
  ctx.fillText('Four digits. The board already told you.', 640, 174);

  const disp = { x: 510, y: 194, w: 260, h: 66 };
  ctx.fillStyle = flash === 'good' ? '#14532a' : flash === 'bad' ? '#4a1410' : '#0c1a14';
  roundRectPath(ctx, disp.x, disp.y, disp.w, disp.h, 10); ctx.fill();
  ctx.strokeStyle = flash === 'good' ? '#7dd87d' : flash === 'bad' ? '#e05a4a' : '#3f6b52';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.font = '700 44px "Courier New", monospace';
  ctx.fillStyle = flash === 'bad' ? '#ff9a8a' : '#9fe89f';
  const shown = (state.lock2 ? 'OPEN' : state.keypadEntry.padEnd(4, '·')).split('').join(' ');
  ctx.fillText(shown, 640, disp.y + 47);

  for (const key of OVERLAY_KEYS) {
    const kg = ctx.createLinearGradient(key.x, key.y, key.x, key.y + key.h);
    kg.addColorStop(0, '#fbf4df');
    kg.addColorStop(0.55, '#efe0b8');
    kg.addColorStop(1, '#d9c48f');
    ctx.fillStyle = kg;
    roundRectPath(ctx, key.x, key.y, key.w, key.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(34,48,74,0.6)';
    ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#22304a';
    ctx.font = key.label === '⌫' ? '700 21px Georgia, serif' : '700 30px Georgia, serif';
    ctx.fillText(key.label === '⌫' ? 'DEL' : key.label, key.x + key.w / 2, key.y + 39);
    registerHotspot('key:' + key.label, key.x, key.y, key.w, key.h, 'Press ' + key.label);
  }

  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#8fa2bd';
  ctx.fillText('Type digits, or click. Esc to step back.', 640, 582);
  ctx.restore();
}

// A pinned paper document: the postmaster's letter, or the route card.
// kind: 'letter' | 'route'. Drawn 280x380 with its top-left at (x, y).
export function drawPinnedLetter(ctx, x, y, tilt = 0, kind = 'letter') {
  const lines = kind === 'route' ? ROUTE_CARD_TEXT : POSTMASTERS_LETTER_TEXT;
  const title = kind === 'route' ? 'ROUTE CARD' : 'POSTMASTER’S LETTER';
  ctx.save();
  ctx.translate(x + 140, y + 190);
  ctx.rotate(tilt);
  ctx.translate(-140, -190);
  ctx.fillStyle = 'rgba(10,14,24,0.45)';
  ctx.fillRect(9, 12, 280, 380);
  const paper = ctx.createLinearGradient(0, 0, 280, 380);
  paper.addColorStop(0, '#fbf4df');
  paper.addColorStop(1, '#ead9ae');
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.moveTo(0, 8); ctx.lineTo(256, 0); ctx.lineTo(280, 34);
  ctx.lineTo(272, 380); ctx.lineTo(130, 368); ctx.lineTo(4, 378);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b39a68';
  ctx.lineWidth = 2; ctx.stroke();
  // airmail edge along the top of the sheet
  ctx.save();
  ctx.beginPath();
  ctx.rect(4, 4, 272, 13);
  ctx.clip();
  for (let sx = -16; sx < 300; sx += 34) {
    ctx.fillStyle = '#b3392e';
    ctx.beginPath();
    ctx.moveTo(sx, 17); ctx.lineTo(sx + 13, 4); ctx.lineTo(sx + 24, 4); ctx.lineTo(sx + 11, 17);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#274b7a';
    ctx.beginPath();
    ctx.moveTo(sx + 17, 17); ctx.lineTo(sx + 30, 4); ctx.lineTo(sx + 41, 4); ctx.lineTo(sx + 28, 17);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // pin
  ctx.fillStyle = '#b3392e';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(140, 30, 11, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(136, 26, 4, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#22304a';
  ctx.textAlign = 'left';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(title, 26, 78);
  ctx.strokeStyle = 'rgba(179,57,46,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(26, 90); ctx.lineTo(254, 90); ctx.stroke();
  ctx.fillStyle = '#3a2c18';
  ctx.font = 'italic 19px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, 26, 122 + i * 27));
  // red DELIVERED-style stamp in the corner, half faded
  ctx.save();
  ctx.translate(212, 352);
  ctx.rotate(-0.22);
  ctx.strokeStyle = 'rgba(179,57,46,0.75)';
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, -52, -16, 104, 32, 4); ctx.stroke();
  ctx.fillStyle = 'rgba(179,57,46,0.8)';
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(kind === 'route' ? 'FINAL ROUTE' : 'DEAD LETTER', 0, 6);
  ctx.restore();
  ctx.restore();
}
