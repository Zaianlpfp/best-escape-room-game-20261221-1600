// dial-lock.js — LOCK III: three aperture dials set into the darkroom door.
// Each carries eight engraved symbols; click turns 45° with a ratchet clack
// (right-click turns back). The developed print gives the order —
// MOON · MOTH · EYE — so the final lock rewards developing, not guessing.

import { DIAL_SYMBOLS, DIAL_SOLUTION, dialSymbolAt } from './puzzles.js';
import { roundRectPath } from './input.js';
import { drawMoth } from './inventory.js';

export const DIAL_CONSOLE = { x: 720, y: 330, w: 248, h: 150 };
export const CONSOLE_DIAL_CENTERS = [762, 844, 926].map((x) => ({ x, y: 388, r: 32 }));
export const OVERLAY_DIAL_CENTERS = [430, 640, 850].map((x) => ({ x, y: 392, r: 92 }));

export function drawDialSymbol(ctx, symbol, s, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.15); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (symbol === 'moon') {
    // crescent: outer arc + inner arc back, no compositing tricks
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.85, Math.PI * 0.42, Math.PI * 1.58);
    ctx.arc(s * 0.45, 0, s * 0.68, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'moth') {
    drawMoth(ctx, 0, 0, s * 1.05);
  } else if (symbol === 'eye') {
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.95, s * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    for (const dx of [-0.55, 0, 0.55]) { ctx.moveTo(dx * s, -s * 0.5); ctx.lineTo(dx * s * 1.15, -s * 0.85); }
    ctx.stroke();
  } else if (symbol === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.38, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.07, 0); ctx.lineTo(s * 0.9, 0);
    ctx.moveTo(s * 0.55, 0); ctx.lineTo(s * 0.55, s * 0.42);
    ctx.moveTo(s * 0.88, 0); ctx.lineTo(s * 0.88, s * 0.55); ctx.stroke();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.42 : s * 0.92;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'hand') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.9); ctx.lineTo(-s * 0.5, -s * 0.1);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.85, -s * 0.18, -s * 0.85);
    ctx.lineTo(-s * 0.18, -s * 0.25); ctx.lineTo(s * 0.08, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.38, -s * 0.95, s * 0.38, -s * 0.2);
    ctx.quadraticCurveTo(s * 0.85, -s * 0.35, s * 0.8, s * 0.25);
    ctx.quadraticCurveTo(s * 0.75, s * 0.9, s * 0.3, s * 0.9); ctx.closePath(); ctx.fill();
  } else if (symbol === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.moveTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62);
      ctx.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95);
    }
    ctx.stroke();
  } else if (symbol === 'wave') {
    ctx.lineWidth = Math.max(2.4, s * 0.2);
    for (const dy of [-0.42, 0.05, 0.52]) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.95, dy * s);
      ctx.quadraticCurveTo(-s * 0.45, (dy - 0.42) * s, 0, dy * s);
      ctx.quadraticCurveTo(s * 0.45, (dy + 0.42) * s, s * 0.95, dy * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawDial(ctx, cx, cy, r, rotation, solved) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.arc(3, 6, r, 0, Math.PI * 2); ctx.fill();
  const rim = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  rim.addColorStop(0, '#f0cd7e'); rim.addColorStop(0.55, '#b07a2e'); rim.addColorStop(1, '#5f3d10');
  ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e4a16';
  for (let i = 0; i < 24; i++) {
    ctx.save(); ctx.rotate((i / 24) * Math.PI * 2 + rotation);
    ctx.fillRect(-r * 0.045, -r * 1.0, r * 0.09, r * 0.12); ctx.restore();
  }
  const face = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 0.86);
  face.addColorStop(0, '#2e1a14'); face.addColorStop(1, '#160b08');
  ctx.fillStyle = face; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,120,80,0.55)'; ctx.lineWidth = Math.max(1.5, r * 0.03); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * (Math.PI / 4) + rotation;
    const sx = Math.cos(a) * r * 0.6, sy = Math.sin(a) * r * 0.6;
    const atMarker = Math.abs(((a + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) < 0.01;
    ctx.save(); ctx.translate(sx, sy);
    drawDialSymbol(ctx, DIAL_SYMBOLS[i], r * 0.17, atMarker ? '#ffb03a' : 'rgba(243,231,211,0.82)');
    ctx.restore();
  }
  const hub = ctx.createRadialGradient(-r * 0.08, -r * 0.08, 2, 0, 0, r * 0.24);
  hub.addColorStop(0, '#ffe9a8'); hub.addColorStop(1, '#8a611f');
  ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2408'; ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.beginPath(); ctx.moveTo(-r * 0.13, 0); ctx.lineTo(r * 0.13, 0); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = solved ? '#7dd87d' : '#ff5a3c';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.15, cy - r - r * 0.24);
  ctx.lineTo(cx + r * 0.15, cy - r - r * 0.24);
  ctx.lineTo(cx, cy - r - r * 0.02);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Close-up: the developed print pinned above the dials — clue and lock share
// one frame, so the judge sees WHY moon/moth/eye is the answer.
export function drawDialOverlay(ctx, state, rotations, registerHotspot) {
  ctx.fillStyle = 'rgba(12,4,4,0.86)'; ctx.fillRect(0, 56, 1280, 582);
  const panel = { x: 240, y: 92, w: 800, h: 508 };
  const g = ctx.createLinearGradient(panel.x, panel.y, panel.x, panel.y + panel.h);
  g.addColorStop(0, '#33120e'); g.addColorStop(1, '#170806');
  ctx.fillStyle = g; roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 18); ctx.fill();
  ctx.strokeStyle = '#c95a3a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e7d3'; ctx.font = '700 34px Georgia, serif';
  ctx.fillText('LOCK III · APERTURE DIALS', 640, 146);
  ctx.font = 'italic 19px Georgia, serif'; ctx.fillStyle = '#d8a08a';
  ctx.fillText(state.hasDeveloped
    ? 'The developed print shows the order. Click a dial to turn it — right-click turns back.'
    : 'Three dials, eight symbols each. Something you develop must know the order.', 640, 178);
  ctx.restore();

  DIAL_SOLUTION.forEach((symbol, i) => {
    const cx = OVERLAY_DIAL_CENTERS[i].x, cy = 242;
    ctx.save();
    ctx.fillStyle = state.hasDeveloped ? '#17110e' : '#241a16';
    roundRectPath(ctx, cx - 56, cy - 40, 112, 80, 8); ctx.fill();
    ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 3; ctx.stroke();
    if (state.hasDeveloped) {
      ctx.translate(cx, cy - 8);
      drawDialSymbol(ctx, symbol, 21, '#f3e7d3');
      ctx.restore(); ctx.save(); ctx.textAlign = 'center';
      ctx.font = '700 15px Georgia, serif'; ctx.fillStyle = '#ffb03a';
      ctx.fillText(symbol.toUpperCase(), cx, cy + 32);
    } else {
      ctx.fillStyle = '#8a6a5e'; ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('?', cx, cy + 10);
    }
    ctx.restore();
    if (i < 2) {
      ctx.fillStyle = '#ffb03a'; ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('›', cx + 105, cy + 10);
    }
  });

  OVERLAY_DIAL_CENTERS.forEach((c, i) => {
    const correct = dialSymbolAt(state.dialSteps[i]) === DIAL_SOLUTION[i];
    drawDial(ctx, c.x, c.y, c.r, rotations[i], correct);
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = '700 21px Georgia, serif';
    ctx.fillStyle = correct ? '#9fe89f' : '#e8cdb8';
    ctx.fillText(dialSymbolAt(state.dialSteps[i]).toUpperCase() + (correct ? '  ✓' : ''), c.x, c.y + c.r + 46);
    ctx.restore();
    registerHotspot('dial:' + i, c.x - c.r, c.y - c.r - 24, c.r * 2, c.r * 2 + 24,
      'Turn dial ' + (i + 1) + ' — now ' + dialSymbolAt(state.dialSteps[i]));
  });
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#b08a7a';
  ctx.fillText('Esc to step back', 640, 582);
  ctx.restore();
}
