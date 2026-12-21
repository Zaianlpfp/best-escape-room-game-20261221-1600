// keypad-panel.js — LOCK II: a brass keypad wired into the door. The wall
// unit shows a small display; clicking it steps close for the big panel,
// where digits beep at rising pitches, a wrong code shakes and buzzes, and
// the right one — read off the clocks and the painting — glows green.

import { roundRectPath } from './input.js';
import { TORN_NOTE_TEXT } from './puzzles.js';

export const KEYPAD_DEVICE = { x: 792, y: 252, w: 150, h: 224 };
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
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRectPath(ctx, d.x + 5, d.y + 8, d.w, d.h, 14); ctx.fill();
  const body = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
  body.addColorStop(0, '#4a3a20');
  body.addColorStop(0.5, '#2e2110');
  body.addColorStop(1, '#1a1207');
  ctx.fillStyle = body;
  roundRectPath(ctx, d.x, d.y, d.w, d.h, 14); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // conduit dropping from the unit toward the door's base
  ctx.strokeStyle = '#14100a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(d.x + 24, d.y + d.h);
  ctx.quadraticCurveTo(d.x + 20, d.y + d.h + 42, d.x - 30, d.y + d.h + 62);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3dfae';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('KEYPAD', d.x + d.w / 2, d.y + 34);

  // display
  const disp = { x: d.x + 18, y: d.y + 48, w: d.w - 36, h: 42 };
  ctx.fillStyle = state.lock2 ? '#12351c' : '#0c1a14';
  roundRectPath(ctx, disp.x, disp.y, disp.w, disp.h, 7); ctx.fill();
  ctx.strokeStyle = state.lock2 ? '#7dd87d' : '#3f6b52';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 28px "Courier New", monospace';
  ctx.fillStyle = state.lock2 ? '#9fe89f' : '#8fe3b0';
  const shown = state.lock2 ? 'OPEN' : (state.keypadEntry.padEnd(4, '·'));
  ctx.fillText(shown.split('').join(' '), d.x + d.w / 2, disp.y + 31);

  // mini keys
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const kx = d.x + 20 + c * 40, ky = d.y + 106 + r * 27;
      const kg = ctx.createLinearGradient(kx, ky, kx, ky + 21);
      kg.addColorStop(0, '#6b5326');
      kg.addColorStop(1, '#3a2a10');
      ctx.fillStyle = kg;
      roundRectPath(ctx, kx, ky, 32, 21, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(240,205,126,0.5)';
      ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#f3dfae';
      ctx.font = '700 12px Georgia, serif';
      ctx.fillText(['1','2','3','4','5','6','7','8','9','C','0','←'][r * 3 + c], kx + 16, ky + 15);
    }
  }
  // status lamp
  const lampOn = state.lock2 || Math.sin(timeMs / 400) > 0;
  ctx.fillStyle = state.lock2 ? '#7dd87d' : (lampOn ? '#e05a4a' : '#7a2d22');
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(d.x + d.w / 2, d.y + d.h - 14, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Close-up: big keys, the entry display, and — pinned beside it — the torn
// note, so clue and lock share one frame.
export function drawKeypadOverlay(ctx, state, shakeX, flash, registerHotspot) {
  ctx.fillStyle = 'rgba(5, 8, 12, 0.78)';
  ctx.fillRect(0, 56, 1280, 582);
  ctx.save();
  ctx.translate(shakeX, 0);

  // torn note, pinned left
  if (state.hasNote) drawPinnedNote(ctx, 120, 150, -0.04);

  const panel = { x: 470, y: 96, w: 340, h: 500 };
  const grad = ctx.createLinearGradient(panel.x, panel.y, panel.x + panel.w, panel.y + panel.h);
  grad.addColorStop(0, '#413015');
  grad.addColorStop(1, '#1a1207');
  ctx.fillStyle = grad;
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 18); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3; ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3dfae';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('LOCK II · KEYPAD', 640, 148);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#cbb27e';
  ctx.fillText('Four digits. The room already told you.', 640, 178);

  // display
  const disp = { x: 510, y: 198, w: 260, h: 66 };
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
    kg.addColorStop(0, '#7a5c28');
    kg.addColorStop(0.5, '#54401a');
    kg.addColorStop(1, '#33250d');
    ctx.fillStyle = kg;
    roundRectPath(ctx, key.x, key.y, key.w, key.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(240,205,126,0.65)';
    ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,205,0.9)';
    ctx.font = key.label === '⌫' ? '700 21px Georgia, serif' : '700 30px Georgia, serif';
    ctx.fillText(key.label === '⌫' ? 'DEL' : key.label, key.x + key.w / 2, key.y + 39);
    registerHotspot('key:' + key.label, key.x, key.y, key.w, key.h, 'Press ' + key.label);
  }

  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#a98f5c';
  ctx.fillText('Type digits, or click. Esc to step back.', 640, 582);
  ctx.restore();
}

export function drawPinnedNote(ctx, x, y, tilt = 0) {
  ctx.save();
  ctx.translate(x + 130, y + 170);
  ctx.rotate(tilt);
  ctx.translate(-130, -170);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(8, 10, 260, 340);
  const paper = ctx.createLinearGradient(0, 0, 260, 340);
  paper.addColorStop(0, '#efe0b8');
  paper.addColorStop(1, '#d9c48f');
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.moveTo(0, 6); ctx.lineTo(238, 0); ctx.lineTo(260, 30);
  ctx.lineTo(252, 340); ctx.lineTo(120, 328); ctx.lineTo(4, 338);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b39a68';
  ctx.lineWidth = 2; ctx.stroke();
  // pin
  ctx.fillStyle = '#8c2f1d';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(130, 22, 11, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.arc(126, 18, 4, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#4a3418';
  ctx.textAlign = 'left';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('TORN NOTE', 28, 66);
  ctx.font = 'italic 18px Georgia, serif';
  TORN_NOTE_TEXT.forEach((line, i) => ctx.fillText(line, 24, 104 + i * 30));
  ctx.restore();
}
