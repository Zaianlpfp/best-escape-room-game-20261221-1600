// room-art.js — the dead letter office, painted procedurally on one canvas:
// cream plaster and ink-navy wainscot under an airmail-stripe band, a cork
// board of undeliverable envelopes (the clue, hidden in plain sight), the
// sorting desk, the parcel locker (LOCK I), the keypad safe (LOCK II), and
// the red staff door with its three sorting drums (LOCK III). One frame
// holds the whole escape room; what matters catches the eye second.

import { BOARD_ENVELOPES, DIAL_SOLUTION, dialSymbolAt } from './puzzles.js';
import { drawItemIcon, drawAirmailStripes } from './inventory.js';
import { drawDial, CONSOLE_DIAL_CENTERS, DIAL_CONSOLE } from './dial-lock.js';
import { drawKeypadDevice } from './keypad-panel.js';
import { roundRectPath } from './input.js';

export const BOARD = { x: 28, y: 80, w: 400, h: 238 };
export const POSTER = { x: 28, y: 330, w: 196, h: 106 };
export const DESK = { x: 28, y: 448, w: 400, h: 134 };
export const PARCEL = { x: 290, y: 386, w: 126, h: 62 };
export const LOCKER = { x: 452, y: 80, w: 236, h: 252 };
export const SAFE = { x: 452, y: 348, w: 236, h: 234 };
export const DOOR = { x: 712, y: 80, w: 264, h: 502 };
export const PIGEONHOLES = { x: 1000, y: 80, w: 252, h: 252 };
export const POSTBOX = { x: 1000, y: 356, w: 252, h: 226 };

// Deterministic pseudo-random for plaster, cork and dust (same room every load).
function seeded(n) {
  let s = n * 2654435761 % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function drawDeadLetterOffice(ctx, state, timeMs, fx) {
  drawWall(ctx);
  drawClueBoard(ctx);
  drawPoster(ctx);
  drawParcelShelf(ctx);
  drawPigeonholes(ctx);
  drawLockerBank(ctx, state);
  drawSafe(ctx, state, timeMs);
  drawRedDoor(ctx, state, fx.doorOpen01, fx.dialRotations, timeMs);
  drawSortingDesk(ctx, state, timeMs);
  drawPostboxCorner(ctx);
  drawFloor(ctx);
  drawLampGlow(ctx, timeMs);
  drawDustMotes(ctx, timeMs);
  drawVignette(ctx);
}

// A lock's nameplate: cream letters on ink navy, green once the lock is open.
export function drawLockPlaque(ctx, x, y, w, h, title, sub, open) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,8,0.4)';
  roundRectPath(ctx, x + 3, y + 4, w, h, 8); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (open) { g.addColorStop(0, '#2e6b45'); g.addColorStop(1, '#1d4a2e'); }
  else { g.addColorStop(0, '#2c3d5c'); g.addColorStop(1, '#1a2740'); }
  ctx.fillStyle = g;
  roundRectPath(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = open ? '#9fe89f' : '#c9973f';
  ctx.lineWidth = 2.2; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6efdd';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText((open ? '✓ ' : '') + title, x + w / 2, y + h / 2 - (sub ? 10 : 0));
  if (sub) {
    ctx.font = '700 13.5px Georgia, serif';
    ctx.fillStyle = open ? '#b9e8c4' : '#e8c476';
    ctx.fillText(sub, x + w / 2, y + h / 2 + 13);
  }
  ctx.restore();
}

function drawWall(ctx) {
  const grad = ctx.createLinearGradient(0, 56, 0, 582);
  grad.addColorStop(0, '#efe3c8');
  grad.addColorStop(0.6, '#e2d0a8');
  grad.addColorStop(1, '#cdb586');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 56, 1280, 526);
  // plaster speckle and old damp stains
  const rand = seeded(11);
  for (let i = 0; i < 340; i++) {
    const x = rand() * 1280, y = 72 + rand() * 500, r = 1.5 + rand() * 16;
    ctx.fillStyle = rand() > 0.55 ? 'rgba(122,90,40,0.07)' : 'rgba(255,250,235,0.10)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // hairline cracks
  ctx.strokeStyle = 'rgba(90,64,32,0.35)';
  ctx.lineWidth = 1.2;
  for (const [cx, cy, len] of [[440, 90, 70], [986, 120, 56], [240, 322, 40]]) {
    ctx.beginPath();
    let x = cx, y = cy;
    ctx.moveTo(x, y);
    for (let i = 0; i < 6; i++) {
      x += (rand() - 0.5) * 14;
      y += len / 6;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // ink-navy wainscot with a brass rail
  const wains = ctx.createLinearGradient(0, 470, 0, 582);
  wains.addColorStop(0, '#2c3d5c');
  wains.addColorStop(1, '#1c2942');
  ctx.fillStyle = wains;
  ctx.fillRect(0, 470, 1280, 112);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(0, 466, 1280, 4);
  ctx.strokeStyle = 'rgba(246,239,221,0.14)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 1280; x += 118) {
    ctx.strokeRect(x, 486, 92, 80);
  }
  // the airmail band under the HUD — the room's signature stripe
  drawAirmailStripes(ctx, 0, 56, 1280, 15);
  ctx.fillStyle = 'rgba(34,48,74,0.85)';
  ctx.fillRect(0, 71, 1280, 2);
}

// The clue board: four undeliverable envelopes, stamps and postmarks big
// enough to read from across the room. One of them is addressed to you.
function drawClueBoard(ctx) {
  const b = BOARD;
  ctx.save();
  ctx.fillStyle = 'rgba(60,40,16,0.45)';
  ctx.fillRect(b.x + 7, b.y + 9, b.w, b.h);
  // wooden frame
  const frame = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
  frame.addColorStop(0, '#8a5a2b');
  frame.addColorStop(0.5, '#6d4420');
  frame.addColorStop(1, '#4e2f14');
  ctx.fillStyle = frame;
  roundRectPath(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  // cork
  const inner = { x: b.x + 12, y: b.y + 12, w: b.w - 24, h: b.h - 24 };
  ctx.fillStyle = '#c49a5e';
  ctx.fillRect(inner.x, inner.y, inner.w, inner.h);
  const rand = seeded(23);
  for (let i = 0; i < 900; i++) {
    const x = inner.x + rand() * inner.w;
    const y = inner.y + rand() * inner.h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(90,58,24,0.20)' : 'rgba(240,214,160,0.20)';
    ctx.fillRect(x, y, 2.4, 1.8);
  }
  // header strip
  ctx.fillStyle = '#22304a';
  ctx.fillRect(inner.x, inner.y, inner.w, 34);
  drawAirmailStripes(ctx, inner.x, inner.y + 34, inner.w, 6);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6efdd';
  ctx.font = '700 16.5px Georgia, serif';
  ctx.fillText('UNDELIVERABLE — RETURN TO SENDER', inner.x + inner.w / 2, inner.y + 18);
  // the four envelopes, 2 x 2
  BOARD_ENVELOPES.forEach((env, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const ex = inner.x + 8 + col * 188;
    const ey = inner.y + 48 + row * 92;
    drawBoardEnvelope(ctx, ex, ey, 180, 86, env, i);
  });
  ctx.restore();
}

function drawBoardEnvelope(ctx, x, y, w, h, env, index) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate([-0.012, 0.014, 0.01, -0.016][index]);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(60,40,16,0.4)';
  ctx.fillRect(4, 5, w, h);
  const paper = ctx.createLinearGradient(0, 0, w, h);
  paper.addColorStop(0, '#fdf8ea');
  paper.addColorStop(1, '#eee0bc');
  ctx.fillStyle = paper;
  roundRectPath(ctx, 0, 0, w, h, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(39,75,122,0.5)';
  ctx.lineWidth = 1.4; ctx.stroke();
  // flap lines
  ctx.strokeStyle = 'rgba(39,75,122,0.25)';
  ctx.beginPath();
  ctx.moveTo(2, 3); ctx.lineTo(w / 2, h * 0.42); ctx.lineTo(w - 2, 3);
  ctx.stroke();
  // the stamp: big digit, perforated edge
  const stampColors = ['#274b7a', '#b3392e', '#2e5f5a', '#7a4a8c'];
  const sx = w - 50, sy = 7, sw = 44, sh = 52;
  ctx.fillStyle = '#fdf8ea';
  ctx.fillRect(sx - 3, sy - 3, sw + 6, sh + 6);
  ctx.fillStyle = stampColors[index];
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeStyle = 'rgba(253,248,234,0.85)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(sx + 4, sy + 4, sw - 8, sh - 8);
  ctx.fillStyle = '#fdf8ea';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText(env.stamp + '¢', sx + sw / 2, sy + 24);
  ctx.font = '700 9.5px Georgia, serif';
  ctx.fillText('POSTAGE', sx + sw / 2, sy + 44);
  // postmark: a ring over the stamp's corner, month inside, wavy killer lines
  const px = sx - 14, py = sy + 23;
  ctx.strokeStyle = 'rgba(34,48,74,0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(px, py, 16.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#22304a';
  ctx.font = '700 14.5px Georgia, serif';
  ctx.fillText(env.month, px, py - 2);
  ctx.font = '700 8px Georgia, serif';
  ctx.fillText('POSTED', px, py + 10);
  ctx.strokeStyle = 'rgba(34,48,74,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let wx = 0; wx <= 38; wx += 4) {
      const wy = py - 11 + i * 11 + Math.sin(wx / 6) * 2.4;
      if (wx === 0) ctx.moveTo(px - 60 + wx, wy); else ctx.lineTo(px - 60 + wx, wy);
    }
    ctx.stroke();
  }
  // addressee and address line, low on the envelope, clear of the postmark
  ctx.textAlign = 'left';
  ctx.fillStyle = env.addressee === 'TO: YOU' ? '#b3392e' : '#22304a';
  ctx.font = '700 14.5px Georgia, serif';
  ctx.fillText(env.addressee, 12, h - 22);
  ctx.strokeStyle = 'rgba(34,48,74,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(12, h - 10); ctx.lineTo(92, h - 10);
  ctx.stroke();
  // RETURN TO SENDER, stamped hard in red
  ctx.save();
  ctx.translate(55, 25);
  ctx.rotate(-0.14);
  ctx.strokeStyle = 'rgba(179,57,46,0.85)';
  ctx.lineWidth = 2.2;
  roundRectPath(ctx, -49, -12, 98, 24, 3); ctx.stroke();
  ctx.fillStyle = 'rgba(179,57,46,0.9)';
  ctx.font = '700 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('RETURN TO SENDER', 0, 1);
  ctx.restore();
  // pin
  ctx.fillStyle = '#b3392e';
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.arc(w / 2, 5, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPoster(ctx) {
  const p = POSTER;
  ctx.save();
  ctx.fillStyle = 'rgba(60,40,16,0.4)';
  ctx.fillRect(p.x + 5, p.y + 6, p.w, p.h);
  const paper = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  paper.addColorStop(0, '#f6efdd');
  paper.addColorStop(1, '#e6d5ac');
  ctx.fillStyle = paper;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = '#22304a';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(p.x + 5, p.y + 5, p.w - 10, p.h - 10);
  drawAirmailStripes(ctx, p.x + 5, p.y + 5, p.w - 10, 9);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#22304a';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('NO POST', p.x + p.w / 2 + 30, p.y + 36);
  ctx.fillText('ON SUNDAYS', p.x + p.w / 2 + 30, p.y + 60);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = '#b3392e';
  ctx.fillText('— the Postmaster —', p.x + p.w / 2 + 30, p.y + 84);
  ctx.restore();
}

// A wall shelf of waiting parcels between the poster and the desk.
function drawParcelShelf(ctx) {
  ctx.save();
  const shelfY = 428;
  ctx.fillStyle = 'rgba(60,40,16,0.35)';
  ctx.fillRect(238, shelfY + 8, 192, 8);
  const wood = ctx.createLinearGradient(0, shelfY, 0, shelfY + 12);
  wood.addColorStop(0, '#8a5a2b');
  wood.addColorStop(1, '#5d3717');
  ctx.fillStyle = wood;
  ctx.fillRect(234, shelfY, 198, 12);
  for (const bx of [248, 404]) {
    ctx.beginPath();
    ctx.moveTo(bx, shelfY + 12);
    ctx.lineTo(bx + 16, shelfY + 12);
    ctx.lineTo(bx, shelfY + 34);
    ctx.closePath();
    ctx.fillStyle = '#4e2f14';
    ctx.fill();
  }
  // parcels and a jar of sealing wax
  drawParcelBox(ctx, 244, shelfY - 52, 78, 52, '#c8a165');
  drawParcelBox(ctx, 330, shelfY - 40, 62, 40, '#b98f56');
  drawParcelBox(ctx, 352, shelfY - 74, 52, 34, '#d3af74');
  ctx.fillStyle = '#274b7a';
  roundRectPath(ctx, 404, shelfY - 34, 24, 34, 4); ctx.fill();
  ctx.fillStyle = '#b3392e';
  ctx.fillRect(404, shelfY - 40, 24, 8);
  ctx.fillStyle = '#f6efdd';
  ctx.font = '700 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WAX', 416, shelfY - 14);
  ctx.restore();
}

export function drawParcelBox(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(60,40,16,0.35)';
  ctx.fillRect(x + 4, y + 5, w, h);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, color);
  g.addColorStop(1, '#9a743f');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(78,47,20,0.7)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);
  // twine cross
  ctx.strokeStyle = '#6d4420';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // label
  ctx.fillStyle = '#fbf4df';
  ctx.fillRect(x + w * 0.14, y + h * 0.16, w * 0.4, h * 0.34);
  ctx.strokeStyle = 'rgba(34,48,74,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + w * 0.14, y + h * 0.16, w * 0.4, h * 0.34);
  ctx.strokeStyle = 'rgba(34,48,74,0.55)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.19, y + h * 0.28); ctx.lineTo(x + w * 0.48, y + h * 0.28);
  ctx.moveTo(x + w * 0.19, y + h * 0.4); ctx.lineTo(x + w * 0.4, y + h * 0.4);
  ctx.stroke();
  ctx.restore();
}

// LOCK I: the green parcel-locker bank. Six small doors nobody opens, and
// one wide door at the bottom with a brass keyhole — number 13.
function drawLockerBank(ctx, state) {
  const L = LOCKER;
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,14,0.45)';
  roundRectPath(ctx, L.x + 7, L.y + 9, L.w, L.h, 10); ctx.fill();
  const body = ctx.createLinearGradient(L.x, L.y, L.x + L.w, L.y + L.h);
  body.addColorStop(0, '#35706a');
  body.addColorStop(0.55, '#2e5f5a');
  body.addColorStop(1, '#1f4541');
  ctx.fillStyle = body;
  roundRectPath(ctx, L.x, L.y, L.w, L.h, 10); ctx.fill();
  ctx.strokeStyle = '#16302d';
  ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(246,239,221,0.22)';
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, L.x + 5, L.y + 5, L.w - 10, L.h - 10, 8); ctx.stroke();

  drawLockPlaque(ctx, L.x + 14, L.y + 12, L.w - 28, 46, 'LOCK I', 'PARCEL LOCKER · BRASS KEY', state.lock1);

  // six small locker doors
  const rand = seeded(31);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const dx = L.x + 14 + c * 71;
      const dy = L.y + 68 + r * 62;
      const dg = ctx.createLinearGradient(dx, dy, dx, dy + 54);
      dg.addColorStop(0, '#3a7a73');
      dg.addColorStop(1, '#26524e');
      ctx.fillStyle = dg;
      roundRectPath(ctx, dx, dy, 64, 54, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(16,40,38,0.8)';
      ctx.lineWidth = 1.8; ctx.stroke();
      // vents
      ctx.strokeStyle = 'rgba(16,40,38,0.65)';
      ctx.lineWidth = 2.4;
      for (let v = 0; v < 3; v++) {
        ctx.beginPath();
        ctx.moveTo(dx + 12, dy + 12 + v * 7);
        ctx.lineTo(dx + 38, dy + 12 + v * 7);
        ctx.stroke();
      }
      // number plate + handle
      ctx.fillStyle = '#f6efdd';
      roundRectPath(ctx, dx + 42, dy + 8, 16, 14, 2); ctx.fill();
      ctx.fillStyle = '#22304a';
      ctx.font = '700 10.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(r * 3 + c + 1), dx + 50, dy + 15.5);
      ctx.fillStyle = '#c9973f';
      roundRectPath(ctx, dx + 46, dy + 32, 12, 5, 2.5); ctx.fill();
      if (rand() > 0.6) { // a corner of envelope poking from a vent
        ctx.fillStyle = '#fbf4df';
        ctx.save();
        ctx.translate(dx + 20, dy + 26);
        ctx.rotate(0.16);
        ctx.fillRect(-11, -4, 22, 9);
        ctx.restore();
      }
    }
  }

  // the wide door, number 13 — LOCK I itself
  const door = { x: L.x + 14, y: L.y + 196, w: L.w - 28, h: 44 };
  if (state.lock1) {
    // open: dark interior, the letter and oil already taken, door swung wide
    ctx.fillStyle = '#101c1a';
    roundRectPath(ctx, door.x, door.y, door.w, door.h, 5); ctx.fill();
    ctx.strokeStyle = '#16302d';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(246,239,221,0.85)';
    ctx.font = 'italic 13.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('— empty, but for dust —', door.x + door.w / 2 + 38, door.y + door.h / 2);
    ctx.save();
    ctx.translate(door.x, door.y);
    ctx.transform(0.34, 0.1, 0, 1, 0, 0);
    const dg = ctx.createLinearGradient(0, 0, door.w, door.h);
    dg.addColorStop(0, '#3a7a73');
    dg.addColorStop(1, '#26524e');
    ctx.fillStyle = dg;
    roundRectPath(ctx, 0, 0, door.w, door.h, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(16,40,38,0.8)';
    ctx.stroke();
    ctx.restore();
  } else {
    const dg = ctx.createLinearGradient(door.x, door.y, door.x, door.y + door.h);
    dg.addColorStop(0, '#3f847c');
    dg.addColorStop(1, '#26524e');
    ctx.fillStyle = dg;
    roundRectPath(ctx, door.x, door.y, door.w, door.h, 5); ctx.fill();
    ctx.strokeStyle = '#16302d';
    ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#f6efdd';
    roundRectPath(ctx, door.x + 12, door.y + 9, 30, 26, 3); ctx.fill();
    ctx.fillStyle = '#b3392e';
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('13', door.x + 27, door.y + 23);
    // brass keyhole plate
    const kx = door.x + door.w - 44, ky = door.y + door.h / 2;
    const plate = ctx.createRadialGradient(kx - 4, ky - 4, 2, kx, ky, 17);
    plate.addColorStop(0, '#f0cd7e');
    plate.addColorStop(1, '#8a611f');
    ctx.fillStyle = plate;
    ctx.beginPath(); ctx.arc(kx, ky, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a3d16';
    ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#2b1d08';
    ctx.beginPath(); ctx.arc(kx, ky - 3, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(kx - 3, ky);
    ctx.lineTo(kx + 3, ky);
    ctx.lineTo(kx + 4.6, ky + 10);
    ctx.lineTo(kx - 4.6, ky + 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(246,239,221,0.9)';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText('PARCELS', door.x + door.w / 2 - 8, door.y + door.h / 2);
  }
  ctx.restore();
}

// LOCK II: the ink-navy safe — riveted steel, a spoked wheel, and the keypad
// unit on its face (drawn by keypad-panel).
function drawSafe(ctx, state, timeMs) {
  const S = SAFE;
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,14,0.45)';
  roundRectPath(ctx, S.x + 7, S.y + 9, S.w, S.h, 12); ctx.fill();
  const body = ctx.createLinearGradient(S.x, S.y, S.x + S.w, S.y + S.h);
  body.addColorStop(0, '#3a4a68');
  body.addColorStop(0.55, '#2c3d5c');
  body.addColorStop(1, '#1a2740');
  ctx.fillStyle = body;
  roundRectPath(ctx, S.x, S.y, S.w, S.h, 12); ctx.fill();
  ctx.strokeStyle = '#101a2c';
  ctx.lineWidth = 3; ctx.stroke();
  // inner door seam + rivets
  ctx.strokeStyle = 'rgba(246,239,221,0.20)';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, S.x + 10, S.y + 10, S.w - 20, S.h - 20, 9); ctx.stroke();
  ctx.fillStyle = '#c9973f';
  for (const [rx, ry] of [[18, 18], [S.w - 18, 18], [18, S.h - 18], [S.w - 18, S.h - 18], [18, S.h / 2], [S.w - 18, S.h / 2]]) {
    ctx.beginPath(); ctx.arc(S.x + rx, S.y + ry, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // light spilling from the seam once the safe is open
  if (state.lock2) {
    ctx.strokeStyle = 'rgba(255,220,140,0.85)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255,205,110,0.9)';
    ctx.shadowBlur = 14;
    roundRectPath(ctx, S.x + 10, S.y + 10, S.w - 20, S.h - 20, 9); ctx.stroke();
    ctx.shadowBlur = 0;
  }
  drawLockPlaque(ctx, S.x + 14, S.y + 12, S.w - 28, 46, 'LOCK II', 'KEYPAD SAFE · FOUR DIGITS', state.lock2);

  // spoked wheel
  const wx = S.x + 56, wy = S.y + 138, wr = 38;
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5.5;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4 + (state.lock2 ? 0.9 : 0);
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr);
    ctx.stroke();
    ctx.fillStyle = '#e3b34e';
    ctx.beginPath();
    ctx.arc(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const hub = ctx.createRadialGradient(wx - 4, wy - 4, 2, wx, wy, 15);
  hub.addColorStop(0, '#f0cd7e');
  hub.addColorStop(1, '#8a611f');
  ctx.fillStyle = hub;
  ctx.beginPath(); ctx.arc(wx, wy, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3d16';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(246,239,221,0.85)';
  ctx.font = '700 12.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('REGISTERED', wx, wy + wr + 22);
  ctx.fillText('MAIL ONLY', wx, wy + wr + 38);

  drawKeypadDevice(ctx, state, timeMs);
  // feet
  ctx.fillStyle = '#101a2c';
  ctx.fillRect(S.x + 22, S.y + S.h - 2, 30, 8);
  ctx.fillRect(S.x + S.w - 52, S.y + S.h - 2, 30, 8);
  ctx.restore();
}

// The sorting desk: letter opener, a sealed parcel that rattles, stacks of
// undeliverable mail, and a green-shaded lamp burning too late.
function drawSortingDesk(ctx, state, timeMs) {
  const D = DESK;
  ctx.save();
  // desktop
  const top = ctx.createLinearGradient(D.x, D.y - 14, D.x, D.y + 8);
  top.addColorStop(0, '#96662f');
  top.addColorStop(1, '#6d4420');
  ctx.fillStyle = top;
  roundRectPath(ctx, D.x - 6, D.y - 14, D.w + 12, 22, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,14,0.8)';
  ctx.lineWidth = 1.8; ctx.stroke();
  ctx.strokeStyle = 'rgba(60,38,14,0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(D.x + 8, D.y - 9 + i * 5);
    ctx.lineTo(D.x + D.w - 8, D.y - 10 + i * 5);
    ctx.stroke();
  }
  // desk body: two drawer stacks and a kneehole
  const bodyG = ctx.createLinearGradient(D.x, D.y + 8, D.x, D.y + D.h);
  bodyG.addColorStop(0, '#7a4f24');
  bodyG.addColorStop(1, '#4e2f14');
  ctx.fillStyle = bodyG;
  ctx.fillRect(D.x, D.y + 8, D.w, D.h - 8);
  for (const stackX of [D.x + 12, D.x + D.w - 128]) {
    for (let i = 0; i < 3; i++) {
      const dy = D.y + 18 + i * 38;
      const dg = ctx.createLinearGradient(stackX, dy, stackX, dy + 32);
      dg.addColorStop(0, '#8a5a2b');
      dg.addColorStop(1, '#5d3717');
      ctx.fillStyle = dg;
      roundRectPath(ctx, stackX, dy, 116, 32, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(40,24,8,0.75)';
      ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#c9973f';
      roundRectPath(ctx, stackX + 42, dy + 13, 32, 7, 3.5); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(D.x + 140, D.y + 18, D.w - 280, D.h - 26);
  // a mail sack slumped in the kneehole
  drawMailSack(ctx, D.x + D.w / 2 - 34, D.y + 52, 68, 74);

  // green banker's lamp
  const lampX = D.x + 52;
  ctx.strokeStyle = '#8a611f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lampX, D.y - 14);
  ctx.quadraticCurveTo(lampX - 4, D.y - 62, lampX + 12, D.y - 78);
  ctx.stroke();
  ctx.fillStyle = '#8a611f';
  ctx.beginPath();
  ctx.ellipse(lampX, D.y - 13, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const shade = ctx.createLinearGradient(lampX - 12, D.y - 96, lampX + 44, D.y - 62);
  shade.addColorStop(0, '#3f9d63');
  shade.addColorStop(1, '#1d5c38');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(lampX - 14, D.y - 64);
  ctx.quadraticCurveTo(lampX - 8, D.y - 98, lampX + 16, D.y - 98);
  ctx.quadraticCurveTo(lampX + 42, D.y - 98, lampX + 46, D.y - 64);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,236,170,0.95)';
  ctx.beginPath();
  ctx.ellipse(lampX + 16, D.y - 63, 29, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // stacks of undeliverable letters
  for (const [lx, n] of [[D.x + 196, 4]]) {
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(lx + 34, D.y - 16 - i * 4);
      ctx.rotate((i % 2 ? 1 : -1) * 0.03);
      ctx.fillStyle = i % 2 ? '#f3e7c8' : '#fdf8ea';
      ctx.fillRect(-34, -3, 68, 6);
      ctx.strokeStyle = 'rgba(39,75,122,0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-34, -3, 68, 6);
      ctx.restore();
    }
  }
  // the letter opener, waiting on the blotter
  if (!state.hasOpener) {
    ctx.fillStyle = '#2e5f5a';
    roundRectPath(ctx, D.x + 96, D.y - 34, 150, 20, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(246,239,221,0.35)';
    ctx.lineWidth = 1.2; ctx.stroke();
    drawItemIcon(ctx, 'letter-opener', D.x + 171, D.y - 24, 1.25);
  }

  // the sealed parcel — or, once slit, the brass key inside it
  const P = PARCEL;
  drawParcelBox(ctx, P.x, P.y, P.w, P.h, '#c8a165');
  ctx.save();
  ctx.fillStyle = '#b3392e';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(P.x + P.w / 2 + 18, P.y + 16);
  ctx.rotate(-0.06);
  ctx.fillText(state.parcelOpen ? 'OPENED' : 'FRAGILE', 0, 0);
  ctx.restore();
  if (state.parcelOpen && !state.hasBrassKey) {
    // slit lid flaps and the key glinting inside
    ctx.fillStyle = '#a87f45';
    ctx.beginPath();
    ctx.moveTo(P.x + 6, P.y + 4);
    ctx.lineTo(P.x + P.w / 2, P.y - 20);
    ctx.lineTo(P.x + P.w - 6, P.y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d3f1c';
    ctx.fillRect(P.x + 8, P.y + 2, P.w - 16, 12);
    const glint = 0.65 + 0.35 * Math.sin(timeMs / 260);
    ctx.save();
    ctx.shadowColor = `rgba(255,215,120,${glint})`;
    ctx.shadowBlur = 18;
    drawItemIcon(ctx, 'brass-key', P.x + P.w / 2, P.y + 8, 1.1);
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

export function drawMailSack(ctx, x, y, w, h) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#a8a29a');
  g.addColorStop(0.5, '#8d877c');
  g.addColorStop(1, '#6e695f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.22, y + 8);
  ctx.quadraticCurveTo(x + w * 0.5, y - 6, x + w * 0.78, y + 8);
  ctx.quadraticCurveTo(x + w * 1.02, y + h * 0.45, x + w * 0.94, y + h);
  ctx.lineTo(x + w * 0.06, y + h);
  ctx.quadraticCurveTo(x - w * 0.02, y + h * 0.45, x + w * 0.22, y + 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(50,46,40,0.6)';
  ctx.lineWidth = 1.8; ctx.stroke();
  // tied neck
  ctx.strokeStyle = '#6d4420';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.24, y + 12);
  ctx.quadraticCurveTo(x + w * 0.5, y + 20, x + w * 0.76, y + 12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(34,48,74,0.8)';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MAIL', x + w / 2, y + h * 0.52);
  ctx.font = `700 ${Math.min(8.5, w * 0.105)}px Georgia, serif`;
  ctx.fillText('DEAD LETTERS', x + w / 2, y + h * 0.52 + 15);
  ctx.restore();
}

// LOCK III lives on the red staff door itself: frosted window, brass letter
// slot, three lock lamps, and the sorting-drum plate with its crank socket.
// When the drums agree, the door swings into morning.
function drawRedDoor(ctx, state, doorOpen01, dialRotations, timeMs) {
  const D = DOOR;
  ctx.save();
  // doorway: darkness, then morning light as the door opens
  ctx.fillStyle = '#241a10';
  ctx.fillRect(D.x, D.y, D.w, D.h);
  if (doorOpen01 > 0) {
    const light = ctx.createLinearGradient(D.x, D.y, D.x + D.w, D.y + D.h);
    light.addColorStop(0, '#fff6d8');
    light.addColorStop(0.55, '#ffe3a1');
    light.addColorStop(1, '#f7c873');
    ctx.fillStyle = light;
    ctx.globalAlpha = Math.min(1, doorOpen01 * 1.4);
    ctx.fillRect(D.x, D.y, D.w, D.h);
    ctx.globalAlpha = 1;
    // a street, a postbox and rooftops in the morning beyond
    ctx.fillStyle = 'rgba(179,57,46,0.85)';
    roundRectPath(ctx, D.x + D.w - 74, D.y + D.h - 128, 40, 128, 16); ctx.fill();
    ctx.fillStyle = 'rgba(34,48,74,0.55)';
    ctx.beginPath();
    ctx.moveTo(D.x, D.y + D.h - 150);
    ctx.lineTo(D.x + 60, D.y + D.h - 196);
    ctx.lineTo(D.x + 120, D.y + D.h - 150);
    ctx.lineTo(D.x + 180, D.y + D.h - 188);
    ctx.lineTo(D.x + D.w, D.y + D.h - 150);
    ctx.lineTo(D.x + D.w, D.y + D.h);
    ctx.lineTo(D.x, D.y + D.h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(D.x + 62, D.y + 92, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  // frame
  ctx.strokeStyle = '#4e2f14';
  ctx.lineWidth = 10;
  ctx.strokeRect(D.x + 5, D.y + 5, D.w - 10, D.h - 10);
  drawAirmailStripes(ctx, D.x, D.y - 2, D.w, 10);

  // the door panel, swinging on its left hinge (fake perspective)
  ctx.save();
  ctx.translate(D.x + 12, 0);
  ctx.transform(Math.max(0.06, 1 - doorOpen01 * 0.94), doorOpen01 * 0.045, 0, 1, 0, 0);
  ctx.translate(-(D.x + 12), 0);
  const px = D.x + 12, pw = D.w - 24, py = D.y + 12, ph = D.h - 12;
  const doorG = ctx.createLinearGradient(px, py, px + pw, py + ph);
  doorG.addColorStop(0, '#b23a2c');
  doorG.addColorStop(0.55, '#a93226');
  doorG.addColorStop(1, '#7e241b');
  ctx.fillStyle = doorG;
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(70,18,12,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
  // raised panels
  ctx.strokeStyle = 'rgba(255,205,170,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 16, py + 150, pw - 32, 62);
  ctx.strokeRect(px + 16, py + ph - 74, pw - 32, 56);

  // frosted window with STAFF ONLY, lit from the other side
  const win = { x: px + 26, y: py + 18, w: pw - 52, h: 104 };
  const glass = ctx.createLinearGradient(win.x, win.y, win.x, win.y + win.h);
  glass.addColorStop(0, '#f7ead0');
  glass.addColorStop(1, '#d9c49a');
  ctx.fillStyle = glass;
  roundRectPath(ctx, win.x, win.y, win.w, win.h, 8); ctx.fill();
  ctx.strokeStyle = '#5d1a12';
  ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(93,26,18,0.6)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(win.x + win.w / 2, win.y);
  ctx.lineTo(win.x + win.w / 2, win.y + win.h);
  ctx.moveTo(win.x, win.y + win.h / 2);
  ctx.lineTo(win.x + win.w, win.y + win.h / 2);
  ctx.stroke();
  // a silhouette passes, sometimes. (It is only the sorting machine. Probably.)
  const pass = (timeMs % 14000) / 14000;
  if (pass < 0.16 && doorOpen01 === 0) {
    const sx = win.x - 30 + (pass / 0.16) * (win.w + 60);
    ctx.fillStyle = 'rgba(60,40,30,0.4)';
    ctx.beginPath();
    ctx.arc(sx, win.y + 42, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx, win.y + 92, 22, 30, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(93,26,18,0.9)';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('STAFF ONLY', px + pw / 2, win.y + win.h - 20);

  // brass letter slot
  const slot = { x: px + 42, y: py + 140, w: pw - 84, h: 26 };
  const brass = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
  brass.addColorStop(0, '#f0cd7e');
  brass.addColorStop(1, '#8a611f');
  ctx.fillStyle = brass;
  roundRectPath(ctx, slot.x, slot.y, slot.w, slot.h, 6); ctx.fill();
  ctx.strokeStyle = '#5a3d16';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#5a3d16';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('· LETTERS ·', px + pw / 2, slot.y + slot.h / 2 + 1);

  // three lock lamps: I locker, II safe, III drums
  const lamps = [['I', state.lock1], ['II', state.lock2], ['III', state.lock3]];
  lamps.forEach(([label, open], i) => {
    const lx = px + pw / 2 + (i - 1) * 74;
    const ly = py + 196;
    ctx.fillStyle = open ? '#7dd87d' : '#e05a4a';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = open ? 16 : 8;
    ctx.beginPath(); ctx.arc(lx, ly, 11, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#5d1a12';
    ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#f6efdd';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText(label, lx, ly + 26);
  });

  // the sorting-drum plate
  const plate = DIAL_CONSOLE;
  ctx.fillStyle = 'rgba(40,14,8,0.5)';
  roundRectPath(ctx, plate.x + 4, plate.y + 6, plate.w, plate.h, 12); ctx.fill();
  const plateG = ctx.createLinearGradient(plate.x, plate.y, plate.x, plate.y + plate.h);
  plateG.addColorStop(0, '#8a611f');
  plateG.addColorStop(0.5, '#c9973f');
  plateG.addColorStop(1, '#7c5518');
  ctx.fillStyle = plateG;
  roundRectPath(ctx, plate.x, plate.y, plate.w, plate.h, 12); ctx.fill();
  ctx.strokeStyle = '#5a3d16';
  ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#3a2708';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('SORTING DRUMS', plate.x + plate.w / 2, plate.y + 20);
  CONSOLE_DIAL_CENTERS.forEach((c, i) => {
    const correct = dialSymbolAt(state.dialSteps[i]) === DIAL_SOLUTION[i];
    drawDial(ctx, c.x, c.y, c.r, dialRotations[i], correct && (state.crankFitted || state.lock3));
  });
  // oil sheen once the drums are freed
  if (state.dialsOiled) {
    ctx.fillStyle = 'rgba(255,240,190,0.20)';
    roundRectPath(ctx, plate.x + 8, plate.y + plate.h - 26, plate.w - 16, 16, 8); ctx.fill();
  }

  drawLockPlaque(ctx, px + 18, py + 394, pw - 36, 46, 'LOCK III', 'LETTER · PARCEL · POSTCARD', state.lock3);

  // crank socket, and the crank once fitted
  const sockX = px + pw / 2, sockY = py + 460;
  ctx.fillStyle = '#5d1a12';
  ctx.beginPath(); ctx.arc(sockX, sockY, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.4; ctx.stroke();
  if (state.crankFitted) {
    drawItemIcon(ctx, 'crank', sockX + 6, sockY, 1.15);
  } else {
    ctx.fillStyle = 'rgba(246,239,221,0.75)';
    ctx.font = 'italic 12.5px Georgia, serif';
    ctx.fillText('crank socket', sockX, sockY + 26);
  }
  // handle
  ctx.fillStyle = '#c9973f';
  roundRectPath(ctx, px + pw - 30, py + 228, 12, 44, 6); ctx.fill();
  ctx.strokeStyle = '#5a3d16';
  ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore(); // door panel swing
  ctx.restore();
}

// The pigeonhole wall: sixteen cubbies of other people's undelivered lives.
function drawPigeonholes(ctx) {
  const P = PIGEONHOLES;
  ctx.save();
  ctx.fillStyle = 'rgba(60,40,16,0.45)';
  ctx.fillRect(P.x + 7, P.y + 9, P.w, P.h);
  const wood = ctx.createLinearGradient(P.x, P.y, P.x, P.y + P.h);
  wood.addColorStop(0, '#8a5a2b');
  wood.addColorStop(1, '#5d3717');
  ctx.fillStyle = wood;
  roundRectPath(ctx, P.x, P.y, P.w, P.h, 8); ctx.fill();
  ctx.strokeStyle = '#3f250e';
  ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#22304a';
  ctx.fillRect(P.x + 10, P.y + 10, P.w - 20, 30);
  ctx.fillStyle = '#f6efdd';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PIGEONHOLES A–P', P.x + P.w / 2, P.y + 26);

  const rand = seeded(47);
  const cellW = (P.w - 20) / 4, cellH = (P.h - 52) / 4;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cx = P.x + 10 + c * cellW;
      const cy = P.y + 44 + r * cellH;
      const innerG = ctx.createLinearGradient(cx, cy, cx, cy + cellH);
      innerG.addColorStop(0, '#3a2812');
      innerG.addColorStop(1, '#241708');
      ctx.fillStyle = innerG;
      ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
      // letters and parcels waiting in most cubbies
      const roll = rand();
      if (roll > 0.22) {
        const n = 1 + Math.floor(rand() * 3);
        for (let i = 0; i < n; i++) {
          ctx.save();
          ctx.translate(cx + cellW / 2 + (rand() - 0.5) * 10, cy + cellH - 12 - i * 5);
          ctx.rotate((rand() - 0.5) * 0.22);
          ctx.fillStyle = roll > 0.86 && i === n - 1 ? '#e8b4ac' : (i % 2 ? '#f3e7c8' : '#fdf8ea');
          ctx.fillRect(-19, -11, 38, 22);
          ctx.strokeStyle = 'rgba(39,75,122,0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(-19, -11, 38, 22);
          ctx.restore();
        }
      }
      // cubby label
      ctx.fillStyle = '#f6efdd';
      roundRectPath(ctx, cx + cellW / 2 - 10, cy + 4, 20, 13, 2); ctx.fill();
      ctx.fillStyle = '#22304a';
      ctx.font = '700 10.5px Georgia, serif';
      ctx.fillText('ABCDEFGHIJKLMNOP'[r * 4 + c], cx + cellW / 2, cy + 11);
    }
  }
  ctx.strokeStyle = 'rgba(63,37,14,0.9)';
  ctx.lineWidth = 3;
  for (let c = 0; c <= 4; c++) {
    ctx.beginPath();
    ctx.moveTo(P.x + 10 + c * cellW, P.y + 44);
    ctx.lineTo(P.x + 10 + c * cellW, P.y + P.h - 8);
    ctx.stroke();
  }
  for (let r = 0; r <= 4; r++) {
    ctx.beginPath();
    ctx.moveTo(P.x + 10, P.y + 44 + r * cellH);
    ctx.lineTo(P.x + P.w - 10, P.y + 44 + r * cellH);
    ctx.stroke();
  }
  ctx.restore();
}

// The postbox corner: a red pillar box, mail sacks and a stack of parcels
// that will also not be delivered tonight.
function drawPostboxCorner(ctx) {
  const B = POSTBOX;
  ctx.save();
  // pillar box
  const bx = B.x + 16, bw = 88, by = B.y + 36, bh = B.h - 36;
  ctx.fillStyle = 'rgba(40,20,10,0.4)';
  ctx.beginPath();
  ctx.ellipse(bx + bw / 2, B.y + B.h + 2, bw * 0.62, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const red = ctx.createLinearGradient(bx, by, bx + bw, by);
  red.addColorStop(0, '#c4453a');
  red.addColorStop(0.5, '#a93226');
  red.addColorStop(1, '#7e241b');
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.moveTo(bx, by + bh);
  ctx.lineTo(bx, by + 34);
  ctx.quadraticCurveTo(bx, by, bx + bw / 2, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + 34);
  ctx.lineTo(bx + bw, by + bh);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,18,12,0.8)';
  ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,220,200,0.30)';
  ctx.fillRect(bx + 10, by + 30, 12, bh - 44);
  // slot + plate
  ctx.fillStyle = '#2b1d08';
  roundRectPath(ctx, bx + 14, by + 44, bw - 28, 11, 5); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f6efdd';
  roundRectPath(ctx, bx + 16, by + 66, bw - 32, 30, 4); ctx.fill();
  ctx.fillStyle = '#22304a';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('POST', bx + bw / 2, by + 77);
  ctx.font = '700 9.5px Georgia, serif';
  ctx.fillStyle = '#b3392e';
  ctx.fillText('LAST POST', bx + bw / 2, by + 90);
  ctx.fillStyle = 'rgba(246,239,221,0.9)';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('never', bx + bw / 2, by + 122);
  ctx.fillStyle = '#5d1a12';
  ctx.fillRect(bx - 4, by + bh - 10, bw + 8, 10);

  // sacks and parcels
  drawMailSack(ctx, B.x + 122, B.y + 108, 82, 118);
  drawMailSack(ctx, B.x + 186, B.y + 140, 62, 86);
  drawParcelBox(ctx, B.x + 128, B.y + 52, 72, 52, '#c8a165');
  drawParcelBox(ctx, B.x + 196, B.y + 76, 52, 40, '#b98f56');
  ctx.restore();
}

function drawFloor(ctx) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 582, 0, 638);
  g.addColorStop(0, '#8a5a2b');
  g.addColorStop(1, '#5d3717');
  ctx.fillStyle = g;
  ctx.fillRect(0, 582, 1280, 56);
  ctx.strokeStyle = 'rgba(40,24,8,0.55)';
  ctx.lineWidth = 2;
  for (let x = -80; x < 1360; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 582);
    ctx.lineTo(x - 26, 638);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 610); ctx.lineTo(1280, 610); ctx.stroke();
  // runner rug with an airmail border, leading to the red door
  ctx.fillStyle = '#7e2a3a';
  ctx.fillRect(430, 592, 640, 40);
  drawAirmailStripes(ctx, 430, 592, 640, 7);
  drawAirmailStripes(ctx, 430, 625, 640, 7);
  ctx.strokeStyle = 'rgba(246,239,221,0.35)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(442, 603, 616, 18);
  // scattered dead letters on the boards
  const rand = seeded(59);
  for (let i = 0; i < 9; i++) {
    const x = 40 + rand() * 1200;
    const y = 592 + rand() * 36;
    if (x > 420 && x < 1080) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rand() - 0.5) * 0.9);
    ctx.fillStyle = i % 3 ? '#f3e7c8' : '#e8b4ac';
    ctx.fillRect(-17, -9, 34, 18);
    ctx.strokeStyle = 'rgba(39,75,122,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-17, -9, 34, 18);
    ctx.restore();
  }
  ctx.restore();
}

function drawLampGlow(ctx, timeMs) {
  ctx.save();
  const flicker = 0.92 + 0.08 * Math.sin(timeMs / 340) + (Math.sin(timeMs / 47) > 0.985 ? -0.25 : 0);
  const lamp = ctx.createRadialGradient(96, 384, 8, 96, 384, 330);
  lamp.addColorStop(0, `rgba(255,226,150,${0.34 * flicker})`);
  lamp.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 56, 560, 582);
  const doorGlow = ctx.createRadialGradient(844, 190, 10, 844, 190, 300);
  doorGlow.addColorStop(0, 'rgba(255,240,205,0.20)');
  doorGlow.addColorStop(1, 'rgba(255,240,205,0)');
  ctx.fillStyle = doorGlow;
  ctx.fillRect(560, 56, 560, 520);
  ctx.restore();
}

function drawDustMotes(ctx, timeMs) {
  ctx.save();
  const rand = seeded(71);
  ctx.fillStyle = 'rgba(255,246,220,0.5)';
  for (let i = 0; i < 46; i++) {
    const baseX = rand() * 1280;
    const baseY = 90 + rand() * 470;
    const drift = Math.sin(timeMs / 2400 + i * 1.7) * 14;
    const x = baseX + drift;
    const y = baseY + Math.cos(timeMs / 3100 + i) * 9;
    ctx.globalAlpha = 0.12 + 0.3 * Math.abs(Math.sin(timeMs / 1800 + i * 2.3));
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawVignette(ctx) {
  ctx.save();
  const g = ctx.createRadialGradient(640, 350, 380, 640, 350, 860);
  g.addColorStop(0, 'rgba(30,20,10,0)');
  g.addColorStop(1, 'rgba(30,20,10,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 56, 1280, 582);
  ctx.restore();
}
