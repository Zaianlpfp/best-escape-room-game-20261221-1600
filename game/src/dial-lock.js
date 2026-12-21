// dial-lock.js — LOCK III: three heavy brass dials. Each carries eight
// symbols; click to turn 45° with a ratchet clack (right-click turns back).
// The stained glass above the console shows the order: sun, moon, wave.

import { DIAL_SYMBOLS, dialSymbolAt } from './puzzles.js';
import { roundRectPath } from './input.js';

export const DIAL_CONSOLE = { x: 976, y: 252, w: 268, h: 224 };
export const CONSOLE_DIAL_CENTERS = [1024, 1110, 1196].map((x) => ({ x, y: 368, r: 37 }));
export const OVERLAY_DIAL_CENTERS = [430, 640, 850].map((x) => ({ x, y: 372, r: 96 }));

// One engraved symbol, drawn around (0,0) inside a box of half-size s.
export function drawDialSymbol(ctx, symbol, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (symbol === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62);
      ctx.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95);
      ctx.stroke();
    }
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.8, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(s * 0.42, 0, s * 0.62, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? s * 0.95 : s * 0.42;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'wave') {
    for (const dy of [-0.38, 0.22]) {
      ctx.beginPath();
      for (let x = -s; x <= s; x += 2) {
        const py = dy * s + Math.sin((x / s) * Math.PI * 1.6) * s * 0.22;
        if (x === -s) ctx.moveTo(x, py); else ctx.lineTo(x, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'bell') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.85);
    ctx.quadraticCurveTo(s * 0.62, -s * 0.6, s * 0.55, s * 0.35);
    ctx.lineTo(s * 0.8, s * 0.62);
    ctx.lineTo(-s * 0.8, s * 0.62);
    ctx.lineTo(-s * 0.55, s * 0.35);
    ctx.quadraticCurveTo(-s * 0.62, -s * 0.6, 0, -s * 0.85);
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * 0.82, s * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.38, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.07, 0); ctx.lineTo(s * 0.9, 0);
    ctx.moveTo(s * 0.55, 0); ctx.lineTo(s * 0.55, s * 0.42);
    ctx.moveTo(s * 0.88, 0); ctx.lineTo(s * 0.88, s * 0.55);
    ctx.stroke();
  } else if (symbol === 'gear') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-s * 0.16, -s * 0.98, s * 0.32, s * 0.42);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.68, 0, Math.PI * 2);
    ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
  } else if (symbol === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.75, s * 0.1, s * 0.55, s * 0.5);
    ctx.quadraticCurveTo(s * 0.3, s * 0.95, 0, s * 0.95);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.95, -s * 0.55, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.75, s * 0.1, 0, -s * 0.95);
    ctx.fill();
  }
  ctx.restore();
}

// A full dial: toothed brass rim, engraved symbols, marker triangle on top.
// rotation is in radians (animated by main.js); step is the logical position.
export function drawDial(ctx, cx, cy, r, rotation, solved) {
  ctx.save();
  ctx.translate(cx, cy);
  // drop shadow + rim
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.arc(3, 6, r, 0, Math.PI * 2); ctx.fill();
  const rim = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  rim.addColorStop(0, '#f0cd7e');
  rim.addColorStop(0.55, '#c9973f');
  rim.addColorStop(1, '#7c5518');
  ctx.fillStyle = rim;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  // teeth
  ctx.fillStyle = '#8a611f';
  for (let i = 0; i < 24; i++) {
    ctx.save();
    ctx.rotate((i / 24) * Math.PI * 2 + rotation);
    ctx.fillRect(-r * 0.045, -r * 1.0, r * 0.09, r * 0.12);
    ctx.restore();
  }
  // face
  const face = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 0.86);
  face.addColorStop(0, '#3d2c14');
  face.addColorStop(1, '#1d1307');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,205,126,0.5)';
  ctx.lineWidth = Math.max(1.5, r * 0.03);
  ctx.stroke();
  // symbols, rotating with the dial; the one at the top meets the marker
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * (Math.PI / 4) + rotation;
    const sx = Math.cos(a) * r * 0.6;
    const sy = Math.sin(a) * r * 0.6;
    const atMarker = Math.abs(((a + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) < 0.01;
    ctx.save();
    ctx.translate(sx, sy);
    drawDialSymbol(ctx, DIAL_SYMBOLS[i], r * 0.17, atMarker ? '#ffe9a8' : 'rgba(216,178,102,0.75)');
    ctx.restore();
  }
  // hub
  const hub = ctx.createRadialGradient(-r * 0.08, -r * 0.08, 2, 0, 0, r * 0.24);
  hub.addColorStop(0, '#ffe9a8');
  hub.addColorStop(1, '#8a611f');
  ctx.fillStyle = hub;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3d16';
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(-r * 0.13, 0); ctx.lineTo(r * 0.13, 0);
  ctx.stroke();
  ctx.restore();
  // marker triangle above the dial
  ctx.save();
  ctx.fillStyle = solved ? '#7dd87d' : '#ffd777';
  ctx.shadowColor = solved ? 'rgba(110,255,140,0.9)' : 'rgba(255,200,90,0.7)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.14, cy - r - r * 0.22);
  ctx.lineTo(cx + r * 0.14, cy - r - r * 0.22);
  ctx.lineTo(cx, cy - r - r * 0.02);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Close-up overlay for turning the dials, with the stained-glass order
// repeated above them so the clue and the lock share one frame.
export function drawDialOverlay(ctx, state, rotations, registerHotspot) {
  ctx.fillStyle = 'rgba(5, 8, 12, 0.78)';
  ctx.fillRect(0, 56, 1280, 582);
  const panel = { x: 240, y: 96, w: 800, h: 500 };
  const grad = ctx.createLinearGradient(panel.x, panel.y, panel.x, panel.y + panel.h);
  grad.addColorStop(0, '#33240f');
  grad.addColorStop(1, '#171006');
  ctx.fillStyle = grad;
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 18);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3dfae';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('LOCK III · THREE DIALS', 640, 150);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#cbb27e';
  ctx.fillText('The stained glass remembers the order. Click a dial to turn it — right-click turns back.', 640, 182);
  ctx.restore();

  // stained-glass clue strip: sun, moon, wave
  const clue = ['sun', 'moon', 'wave'];
  clue.forEach((symbol, i) => {
    const cx = OVERLAY_DIAL_CENTERS[i].x;
    const cy = 232;
    const colors = ['#e8a13a', '#7e9cc9', '#3f9db8'];
    ctx.save();
    const g = ctx.createLinearGradient(cx - 34, cy - 34, cx + 34, cy + 34);
    g.addColorStop(0, colors[i]);
    g.addColorStop(1, '#1c2733');
    ctx.fillStyle = g;
    roundRectPath(ctx, cx - 36, cy - 36, 72, 72, 10);
    ctx.fill();
    ctx.strokeStyle = '#0e0a05';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.translate(cx, cy);
    drawDialSymbol(ctx, symbol, 22, '#fff3d0');
    ctx.restore();
    if (i < 2) {
      ctx.fillStyle = '#e8c476';
      ctx.font = '700 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('›', cx + 105, cy + 9);
    }
  });

  OVERLAY_DIAL_CENTERS.forEach((c, i) => {
    const correct = dialSymbolAt(state.dialSteps[i]) === clue[i];
    drawDial(ctx, c.x, c.y, c.r, rotations[i], correct);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '700 20px Georgia, serif';
    ctx.fillStyle = correct ? '#9fe89f' : '#cbb27e';
    ctx.fillText(dialSymbolAt(state.dialSteps[i]).toUpperCase(), c.x, c.y + c.r + 44);
    ctx.restore();
    registerHotspot('dial:' + i, c.x - c.r, c.y - c.r - 24, c.r * 2, c.r * 2 + 24,
      'Turn dial ' + (i + 1) + ' — now ' + dialSymbolAt(state.dialSteps[i]));
  });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#a98f5c';
  ctx.fillText('Esc to step back', 640, 574);
  ctx.restore();
}
