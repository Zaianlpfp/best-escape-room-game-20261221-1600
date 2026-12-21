// dial-lock.js — LOCK III: three heavy sorting drums set into the red door.
// Each carries eight postal symbols; click to turn 45° with a ratchet clack
// (right-click turns back). The route card from the safe gives the order:
// letter, parcel, postcard — a delivery route, not a combination to brute.

import { DIAL_SYMBOLS, DIAL_SOLUTION, dialSymbolAt } from './puzzles.js';
import { roundRectPath } from './input.js';

// The brass plate on the door that carries the three drums.
export const DIAL_CONSOLE = { x: 720, y: 330, w: 248, h: 142 };
export const CONSOLE_DIAL_CENTERS = [762, 844, 926].map((x) => ({ x, y: 404, r: 34 }));
export const OVERLAY_DIAL_CENTERS = [430, 640, 850].map((x) => ({ x, y: 386, r: 92 }));

// One engraved postal symbol, drawn around (0,0) inside a box of half-size s.
export function drawDialSymbol(ctx, symbol, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.15);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (symbol === 'letter') {
    ctx.strokeRect(-s * 0.95, -s * 0.62, s * 1.9, s * 1.24);
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, -s * 0.55);
    ctx.lineTo(0, s * 0.28);
    ctx.lineTo(s * 0.95, -s * 0.55);
    ctx.stroke();
  } else if (symbol === 'parcel') {
    ctx.strokeRect(-s * 0.8, -s * 0.62, s * 1.6, s * 1.3);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.62); ctx.lineTo(0, s * 0.68);
    ctx.moveTo(-s * 0.8, 0); ctx.lineTo(s * 0.8, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * 0.22, -s * 0.78, s * 0.2, 0, Math.PI * 2);
    ctx.arc(s * 0.22, -s * 0.78, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
  } else if (symbol === 'postcard') {
    ctx.strokeRect(-s * 0.95, -s * 0.66, s * 1.9, s * 1.32);
    ctx.fillRect(s * 0.52, -s * 0.52, s * 0.32, s * 0.4);
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, -s * 0.3); ctx.lineTo(s * 0.28, -s * 0.3);
    ctx.moveTo(-s * 0.72, s * 0.02); ctx.lineTo(s * 0.28, s * 0.02);
    ctx.moveTo(-s * 0.72, s * 0.34); ctx.lineTo(-s * 0.05, s * 0.34);
    ctx.stroke();
  } else if (symbol === 'stamp') {
    // perforated edge: a ring of little bites around a solid stamp
    ctx.beginPath();
    const w = s * 0.78, h = s * 0.92, bite = s * 0.16;
    for (let x = -w; x <= w; x += bite * 1.7) {
      ctx.moveTo(x + bite, -h);
      ctx.arc(x, -h, bite, 0, Math.PI * 2);
      ctx.moveTo(x + bite, h);
      ctx.arc(x, h, bite, 0, Math.PI * 2);
    }
    for (let y = -h; y <= h; y += bite * 1.7) {
      ctx.moveTo(-w + bite, y);
      ctx.arc(-w, y, bite, 0, Math.PI * 2);
      ctx.moveTo(w + bite, y);
      ctx.arc(w, y, bite, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillRect(-w, -h, w * 2, h * 2);
    ctx.save();
    ctx.fillStyle = '#f3e7c8'; // the drum's cream face shows through
    ctx.beginPath();
    ctx.arc(0, -s * 0.12, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (symbol === 'postbox') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * 0.92);
    ctx.lineTo(-s * 0.55, -s * 0.35);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.92, 0, -s * 0.92);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.92, s * 0.55, -s * 0.35);
    ctx.lineTo(s * 0.55, s * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.fillStyle = '#f3e7c8'; // the drum's cream face shows through the slot
    ctx.fillRect(-s * 0.36, -s * 0.52, s * 0.72, s * 0.16);
    ctx.restore();
  } else if (symbol === 'key') {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.38, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.07, 0); ctx.lineTo(s * 0.9, 0);
    ctx.moveTo(s * 0.55, 0); ctx.lineTo(s * 0.55, s * 0.42);
    ctx.moveTo(s * 0.88, 0); ctx.lineTo(s * 0.88, s * 0.55);
    ctx.stroke();
  } else if (symbol === 'plane') {
    // a paper plane, for airmail
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.55);
    ctx.lineTo(s * 0.95, -s * 0.8);
    ctx.lineTo(s * 0.3, s * 0.85);
    ctx.lineTo(-s * 0.05, s * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, s * 0.25);
    ctx.lineTo(s * 0.95, -s * 0.8);
    ctx.stroke();
  } else if (symbol === 'ship') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.25);
    ctx.lineTo(s * 0.95, s * 0.25);
    ctx.lineTo(s * 0.62, s * 0.85);
    ctx.lineTo(-s * 0.55, s * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-s * 0.42, -s * 0.28, s * 0.85, s * 0.42);
    ctx.fillRect(-s * 0.28, -s * 0.85, s * 0.2, s * 0.6);
    ctx.fillRect(s * 0.14, -s * 0.85, s * 0.2, s * 0.6);
  }
  ctx.restore();
}

// A full sorting drum: toothed brass rim, cream face, ink-navy symbols, and a
// red marker triangle above. rotation is in radians (animated by main.js).
export function drawDial(ctx, cx, cy, r, rotation, solved) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(20,10,5,0.45)';
  ctx.beginPath(); ctx.arc(3, 6, r, 0, Math.PI * 2); ctx.fill();
  const rim = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  rim.addColorStop(0, '#f0cd7e');
  rim.addColorStop(0.55, '#c9973f');
  rim.addColorStop(1, '#7c5518');
  ctx.fillStyle = rim;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a611f';
  for (let i = 0; i < 24; i++) {
    ctx.save();
    ctx.rotate((i / 24) * Math.PI * 2 + rotation);
    ctx.fillRect(-r * 0.045, -r * 1.0, r * 0.09, r * 0.12);
    ctx.restore();
  }
  const face = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 0.86);
  face.addColorStop(0, '#fbf4df');
  face.addColorStop(1, '#e6d5ac');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(39,75,122,0.55)';
  ctx.lineWidth = Math.max(1.5, r * 0.03);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * (Math.PI / 4) + rotation;
    const sx = Math.cos(a) * r * 0.6;
    const sy = Math.sin(a) * r * 0.6;
    const atMarker = Math.abs(((a + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) < 0.01;
    ctx.save();
    ctx.translate(sx, sy);
    drawDialSymbol(ctx, DIAL_SYMBOLS[i], r * 0.17, atMarker ? '#b3392e' : 'rgba(34,48,74,0.78)');
    ctx.restore();
  }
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
  // red marker triangle above the drum
  ctx.save();
  ctx.fillStyle = solved ? '#3f9d63' : '#d64541';
  ctx.shadowColor = solved ? 'rgba(90,220,140,0.9)' : 'rgba(214,69,65,0.65)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.15, cy - r - r * 0.24);
  ctx.lineTo(cx + r * 0.15, cy - r - r * 0.24);
  ctx.lineTo(cx, cy - r - r * 0.02);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Close-up overlay for turning the drums, with the route card's delivery
// order pinned above them so the clue and the lock share one frame.
export function drawDialOverlay(ctx, state, rotations, registerHotspot) {
  ctx.fillStyle = 'rgba(20, 26, 40, 0.8)';
  ctx.fillRect(0, 56, 1280, 582);
  const panel = { x: 240, y: 92, w: 800, h: 508 };
  const grad = ctx.createLinearGradient(panel.x, panel.y, panel.x, panel.y + panel.h);
  grad.addColorStop(0, '#2c3d5c');
  grad.addColorStop(1, '#17233a');
  ctx.fillStyle = grad;
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 18);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6efdd';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('LOCK III · SORTING DRUMS', 640, 146);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#a9b8cf';
  ctx.fillText('The route card gives the delivery order. Click a drum to turn it — right-click turns back.', 640, 178);
  ctx.restore();

  // route-card clue strip: letter, parcel, postcard on cream cards
  DIAL_SOLUTION.forEach((symbol, i) => {
    const cx = OVERLAY_DIAL_CENTERS[i].x;
    const cy = 238;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRectPath(ctx, cx - 52, cy - 36, 112, 80, 8);
    ctx.fill();
    const g = ctx.createLinearGradient(cx - 56, cy - 40, cx + 56, cy + 40);
    g.addColorStop(0, '#fbf4df');
    g.addColorStop(1, '#e6d5ac');
    ctx.fillStyle = g;
    roundRectPath(ctx, cx - 56, cy - 40, 112, 80, 8);
    ctx.fill();
    ctx.strokeStyle = '#b3392e';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#b3392e';
    ctx.beginPath(); ctx.arc(cx, cy - 40, 6, 0, Math.PI * 2); ctx.fill();
    ctx.translate(cx, cy - 6);
    drawDialSymbol(ctx, symbol, 21, '#22304a');
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#22304a';
    ctx.fillText(symbol.toUpperCase(), cx, cy + 32);
    ctx.restore();
    if (i < 2) {
      ctx.fillStyle = '#e8c476';
      ctx.font = '700 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('›', cx + 105, cy + 10);
    }
  });

  OVERLAY_DIAL_CENTERS.forEach((c, i) => {
    const correct = dialSymbolAt(state.dialSteps[i]) === DIAL_SOLUTION[i];
    drawDial(ctx, c.x, c.y, c.r, rotations[i], correct);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '700 21px Georgia, serif';
    ctx.fillStyle = correct ? '#9fe89f' : '#c9d4e6';
    ctx.fillText(dialSymbolAt(state.dialSteps[i]).toUpperCase() + (correct ? '  ✓' : ''), c.x, c.y + c.r + 46);
    ctx.restore();
    registerHotspot('dial:' + i, c.x - c.r, c.y - c.r - 24, c.r * 2, c.r * 2 + 24,
      'Turn drum ' + (i + 1) + ' — now ' + dialSymbolAt(state.dialSteps[i]));
  });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#8fa2bd';
  ctx.fillText('Esc to step back', 640, 582);
  ctx.restore();
}
