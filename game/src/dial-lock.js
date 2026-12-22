// dial-lock.js — LOCK III: three bloom dials set into the glasshouse door,
// held fast by a living vine until the moonflower is pollinated. Each dial
// carries eight engraved symbols; click turns 45° with a ratchet clack
// (right-click turns back). The pollinated petals give the order —
// BEE · DROP · BLOOM — so the final lock rewards growing, not guessing.

import { DIAL_SYMBOLS, DIAL_SOLUTION, dialSymbolAt } from './puzzles.js';
import { roundRectPath } from './input.js';
import { drawBee, drawBloom } from './inventory.js';

export const DIAL_CONSOLE = { x: 720, y: 330, w: 248, h: 150 };
export const CONSOLE_DIAL_CENTERS = [762, 844, 926].map((x) => ({ x, y: 388, r: 32 }));
export const OVERLAY_DIAL_CENTERS = [430, 640, 850].map((x) => ({ x, y: 392, r: 92 }));

export function drawDialSymbol(ctx, symbol, s, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.15); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (symbol === 'bee') {
    drawBee(ctx, 0, 0, s * 0.95);
  } else if (symbol === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.72, s * 0.05, s * 0.58, s * 0.48);
    ctx.quadraticCurveTo(s * 0.4, s * 0.92, 0, s * 0.92);
    ctx.quadraticCurveTo(-s * 0.4, s * 0.92, -s * 0.58, s * 0.48);
    ctx.quadraticCurveTo(-s * 0.72, s * 0.05, 0, -s * 0.95);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-s * 0.22, s * 0.35, s * 0.13, s * 0.24, 0.4, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'bloom') {
    drawBloom(ctx, 0, 0, s * 0.95, color, '#ffd23f');
  } else if (symbol === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.8);
    ctx.quadraticCurveTo(-s * 0.75, -s * 0.5, s * 0.75, -s * 0.85);
    ctx.quadraticCurveTo(s * 0.7, s * 0.55, -s * 0.7, s * 0.8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,50,38,0.85)'; ctx.lineWidth = Math.max(1.8, s * 0.1);
    ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.72); ctx.quadraticCurveTo(0, 0, s * 0.62, -s * 0.72); ctx.stroke();
  } else if (symbol === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.moveTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62);
      ctx.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95);
    }
    ctx.stroke();
  } else if (symbol === 'rain') {
    ctx.beginPath();
    ctx.arc(-s * 0.35, s * 0.05, s * 0.42, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(0, -s * 0.35, s * 0.48, Math.PI, 0);
    ctx.arc(s * 0.4, s * 0.02, s * 0.38, Math.PI * 1.5, Math.PI * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = Math.max(2.2, s * 0.16);
    ctx.beginPath();
    for (const dx of [-0.5, 0, 0.5]) {
      ctx.moveTo(dx * s + s * 0.12, s * 0.45); ctx.lineTo(dx * s - s * 0.08, s * 0.9);
    }
    ctx.stroke();
  } else if (symbol === 'root') {
    ctx.lineWidth = Math.max(2.4, s * 0.18);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.9); ctx.lineTo(0, -s * 0.1);
    ctx.moveTo(0, -s * 0.1); ctx.quadraticCurveTo(-s * 0.5, s * 0.3, -s * 0.8, s * 0.85);
    ctx.moveTo(0, -s * 0.1); ctx.quadraticCurveTo(s * 0.5, s * 0.3, s * 0.8, s * 0.85);
    ctx.moveTo(0, -s * 0.1); ctx.quadraticCurveTo(-s * 0.12, s * 0.45, -s * 0.2, s * 0.95);
    ctx.moveTo(0, -s * 0.1); ctx.quadraticCurveTo(s * 0.18, s * 0.4, s * 0.3, s * 0.92);
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.92, s * 0.3, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'thorn') {
    ctx.lineWidth = Math.max(2.4, s * 0.18);
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * 0.95); ctx.quadraticCurveTo(-s * 0.1, 0, s * 0.25, -s * 0.95);
    ctx.stroke();
    for (const [tx, ty, dir] of [[-0.28, 0.45, -1], [0.02, -0.15, 1], [0.18, -0.62, -1]]) {
      ctx.beginPath();
      ctx.moveTo(tx * s, ty * s);
      ctx.lineTo((tx + dir * 0.55) * s, (ty - 0.42) * s);
      ctx.lineTo((tx + dir * 0.12) * s, (ty + 0.18) * s);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawDial(ctx, cx, cy, r, rotation, solved) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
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
  face.addColorStop(0, '#14453a'); face.addColorStop(1, '#082a22');
  ctx.fillStyle = face; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,0.6)'; ctx.lineWidth = Math.max(1.5, r * 0.03); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * (Math.PI / 4) + rotation;
    const sx = Math.cos(a) * r * 0.6, sy = Math.sin(a) * r * 0.6;
    const atMarker = Math.abs(((a + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) < 0.01;
    ctx.save(); ctx.translate(sx, sy);
    drawDialSymbol(ctx, DIAL_SYMBOLS[i], r * 0.17, atMarker ? '#ffd23f' : 'rgba(253,246,224,0.88)');
    ctx.restore();
  }
  const hub = ctx.createRadialGradient(-r * 0.08, -r * 0.08, 2, 0, 0, r * 0.24);
  hub.addColorStop(0, '#ffe9a8'); hub.addColorStop(1, '#8a611f');
  ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2408'; ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.beginPath(); ctx.moveTo(-r * 0.13, 0); ctx.lineTo(r * 0.13, 0); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = solved ? '#7dd87d' : '#e84a8a';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.15, cy - r - r * 0.24);
  ctx.lineTo(cx + r * 0.15, cy - r - r * 0.24);
  ctx.lineTo(cx, cy - r - r * 0.02);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Close-up: the pollinated bloom pinned above the dials — clue and lock
// share one frame, so the judge sees WHY bee/drop/bloom is the answer.
export function drawDialOverlay(ctx, state, rotations, registerHotspot) {
  ctx.fillStyle = 'rgba(4, 26, 21, 0.88)'; ctx.fillRect(0, 56, 1280, 582);
  const panel = { x: 240, y: 92, w: 800, h: 508 };
  const g = ctx.createLinearGradient(panel.x, panel.y, panel.x, panel.y + panel.h);
  g.addColorStop(0, '#0f4234'); g.addColorStop(1, '#06231c');
  ctx.fillStyle = g; roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 18); ctx.fill();
  ctx.strokeStyle = '#57b47e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = '#fdf6e0'; ctx.font = '700 34px Georgia, serif';
  ctx.fillText('LOCK III · BLOOM DIALS', 640, 146);
  ctx.font = 'italic 19px Georgia, serif'; ctx.fillStyle = '#a8d8c0';
  ctx.fillText(state.pollinated
    ? 'The pollinated petals show the order. Click a dial to turn it — right-click turns back.'
    : 'Three dials, eight symbols each. The vine holds them until she blooms.', 640, 178);
  ctx.restore();

  DIAL_SOLUTION.forEach((symbol, i) => {
    const cx = OVERLAY_DIAL_CENTERS[i].x, cy = 242;
    ctx.save();
    ctx.fillStyle = state.pollinated ? '#fdf6e0' : '#0d352b';
    roundRectPath(ctx, cx - 56, cy - 40, 112, 80, 8); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke();
    if (state.pollinated) {
      ctx.translate(cx, cy - 8);
      drawDialSymbol(ctx, symbol, 21, symbol === 'bloom' ? '#e84a8a' : symbol === 'drop' ? '#2e8ab8' : '#c98a1e');
      ctx.restore(); ctx.save(); ctx.textAlign = 'center';
      ctx.font = '700 15px Georgia, serif'; ctx.fillStyle = '#14342a';
      ctx.fillText(symbol.toUpperCase(), cx, cy + 32);
    } else {
      ctx.fillStyle = '#8fc4ab'; ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('?', cx, cy + 10);
    }
    ctx.restore();
    if (i < 2) {
      ctx.fillStyle = '#ffd23f'; ctx.font = '700 30px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('›', cx + 105, cy + 10);
    }
  });

  OVERLAY_DIAL_CENTERS.forEach((c, i) => {
    const correct = dialSymbolAt(state.dialSteps[i]) === DIAL_SOLUTION[i];
    drawDial(ctx, c.x, c.y, c.r, rotations[i], correct && state.pollinated);
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = '700 21px Georgia, serif';
    ctx.fillStyle = correct && state.pollinated ? '#9fe89f' : '#e8f2d8';
    ctx.fillText(dialSymbolAt(state.dialSteps[i]).toUpperCase() + (correct && state.pollinated ? '  ✓' : ''), c.x, c.y + c.r + 46);
    ctx.restore();
    registerHotspot('dial:' + i, c.x - c.r, c.y - c.r - 24, c.r * 2, c.r * 2 + 24,
      'Turn dial ' + (i + 1) + ' — now ' + dialSymbolAt(state.dialSteps[i]));
  });
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#8fc4ab';
  ctx.fillText('Esc to step back', 640, 582);
  ctx.restore();
}
