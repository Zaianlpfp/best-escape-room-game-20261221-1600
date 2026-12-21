// room-art.js — the flooded clockmaker's vault, painted procedurally on one
// canvas: stone walls, a lantern's breathing light, the painting of nine
// bells, three clocks stopped at nine, three and seven, the iron door with
// its three brass lock plaques, stained glass, and water over the floorboards
// carrying every reflection. One frame holds the whole escape room.

import { CLOCK_HOURS } from './puzzles.js';
import { drawItemIcon } from './inventory.js';
import { drawDial, drawDialSymbol, DIAL_CONSOLE, CONSOLE_DIAL_CENTERS } from './dial-lock.js';
import { drawKeypadDevice } from './keypad-panel.js';
import { roundRectPath } from './input.js';

export const PAINTING = { x: 36, y: 84, w: 300, h: 224 };
export const CLOCK_CENTERS = [448, 564, 680].map((x) => ({ x, y: 126, r: 40 }));
export const VENT = { x: 396, y: 238, w: 96, h: 96 };
export const DESK = { x: 36, y: 452, w: 330, h: 108 };
export const DRAWER = { x: 196, y: 484, w: 152, h: 58 };
export const DOOR = { x: 536, y: 196, w: 208, h: 364 };
export const STAINED_GLASS = { x: 976, y: 84, w: 268, h: 140 };
export const LOCK_PLAQUES = [
  { id: 'lock1', title: 'LOCK I', sub: 'BRASS KEY', y: 262 },
  { id: 'lock2', title: 'LOCK II', sub: 'KEYPAD', y: 348 },
  { id: 'lock3', title: 'LOCK III', sub: 'THREE DIALS', y: 434 },
].map((p) => ({ ...p, x: DOOR.x + 20, w: DOOR.w - 40, h: 56 }));

// Deterministic pseudo-random for stone texture and dust (same room every load).
function seeded(n) {
  let s = n * 2654435761 % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function drawFloodedVault(ctx, state, timeMs, fx) {
  drawStoneWall(ctx);
  drawStainedGlass(ctx, timeMs);
  drawPaintingNineBells(ctx);
  drawStoppedClocks(ctx);
  drawShelf(ctx);
  drawVent(ctx, state);
  drawIronDoor(ctx, state, fx.doorOpen01, timeMs);
  drawKeypadDevice(ctx, state, timeMs);
  drawDialConsole(ctx, state, fx.dialRotations);
  drawDesk(ctx, state);
  drawCratesAndBarrel(ctx);
  drawFloodWater(ctx, timeMs, fx.waterDrop01);
  drawLantern(ctx, timeMs);
  drawDustMotes(ctx, timeMs);
  drawVignette(ctx);
}

function drawStoneWall(ctx) {
  const grad = ctx.createLinearGradient(0, 56, 0, 560);
  grad.addColorStop(0, '#2e3a42');
  grad.addColorStop(0.55, '#24313a');
  grad.addColorStop(1, '#16222a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 56, 1280, 504);
  // stone courses
  const rand = seeded(7);
  ctx.strokeStyle = 'rgba(8,14,18,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = 56 + row * 56;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    const offset = row % 2 ? 70 : 0;
    for (let x = offset; x < 1280; x += 140) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 56); ctx.stroke();
    }
  }
  // damp stains and speckle
  for (let i = 0; i < 260; i++) {
    const x = rand() * 1280, y = 56 + rand() * 500, r = 2 + rand() * 22;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(10,20,24,0.10)' : 'rgba(140,170,180,0.05)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  }
  // tide line where the water once stood higher
  ctx.fillStyle = 'rgba(70,110,105,0.35)';
  ctx.fillRect(0, 516, 1280, 5);
  ctx.fillStyle = 'rgba(20,40,38,0.45)';
  ctx.fillRect(0, 521, 1280, 39);
  // ceiling beam
  const beam = ctx.createLinearGradient(0, 56, 0, 84);
  beam.addColorStop(0, '#3a2812');
  beam.addColorStop(1, '#1d1307');
  ctx.fillStyle = beam;
  ctx.fillRect(0, 56, 1280, 26);
  ctx.fillStyle = 'rgba(201,151,63,0.35)';
  ctx.fillRect(0, 80, 1280, 2);
}

export function drawPaintingNineBells(ctx) {
  const p = PAINTING;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(p.x + 7, p.y + 9, p.w, p.h);
  // gilt frame
  const frame = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  frame.addColorStop(0, '#e3b34e');
  frame.addColorStop(0.5, '#9a742a');
  frame.addColorStop(1, '#6d4f16');
  ctx.fillStyle = frame;
  roundRectPath(ctx, p.x, p.y, p.w, p.h, 6); ctx.fill();
  const inner = { x: p.x + 14, y: p.y + 14, w: p.w - 28, h: p.h - 28 };
  // dusk sky
  const sky = ctx.createLinearGradient(0, inner.y, 0, inner.y + inner.h);
  sky.addColorStop(0, '#1d2c52');
  sky.addColorStop(0.55, '#5a3a5e');
  sky.addColorStop(0.82, '#c96f3a');
  sky.addColorStop(1, '#e8a13a');
  ctx.fillStyle = sky;
  ctx.fillRect(inner.x, inner.y, inner.w, inner.h);
  // stars
  const rand = seeded(21);
  ctx.fillStyle = 'rgba(255,244,205,0.85)';
  for (let i = 0; i < 42; i++) {
    const sx = inner.x + rand() * inner.w;
    const sy = inner.y + rand() * inner.h * 0.45;
    ctx.fillRect(sx, sy, 2, 2);
  }
  // moon
  ctx.fillStyle = '#f3e5bb';
  ctx.beginPath(); ctx.arc(inner.x + inner.w - 44, inner.y + 40, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a3560';
  ctx.beginPath(); ctx.arc(inner.x + inner.w - 36, inner.y + 34, 14, 0, Math.PI * 2); ctx.fill();
  // bell tower silhouette
  const tx = inner.x + inner.w / 2;
  ctx.fillStyle = '#141021';
  ctx.beginPath();
  ctx.moveTo(tx - 34, inner.y + inner.h);
  ctx.lineTo(tx - 26, inner.y + 74);
  ctx.lineTo(tx - 40, inner.y + 74);
  ctx.lineTo(tx, inner.y + 26);
  ctx.lineTo(tx + 40, inner.y + 74);
  ctx.lineTo(tx + 26, inner.y + 74);
  ctx.lineTo(tx + 34, inner.y + inner.h);
  ctx.closePath(); ctx.fill();
  // arched window glow
  const win = ctx.createRadialGradient(tx, inner.y + 104, 2, tx, inner.y + 104, 30);
  win.addColorStop(0, 'rgba(255,214,130,0.95)');
  win.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = win;
  ctx.beginPath(); ctx.arc(tx, inner.y + 104, 30, 0, Math.PI * 2); ctx.fill();
  // nine bells hanging in the tower arch — count them: the ninth is gold
  for (let i = 0; i < 9; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = tx - 22 + col * 22;
    const by = inner.y + 88 + row * 24;
    ctx.save();
    ctx.translate(bx, by);
    drawDialSymbol(ctx, 'bell', 9, i === 8 ? '#ffd777' : '#8d7a52');
    ctx.restore();
  }
  // rooftops
  ctx.fillStyle = '#0f0b1a';
  ctx.beginPath();
  ctx.moveTo(inner.x, inner.y + inner.h);
  ctx.lineTo(inner.x, inner.y + inner.h - 26);
  ctx.lineTo(inner.x + 52, inner.y + inner.h - 44);
  ctx.lineTo(inner.x + 96, inner.y + inner.h - 24);
  ctx.lineTo(inner.x + inner.w - 84, inner.y + inner.h - 30);
  ctx.lineTo(inner.x + inner.w - 40, inner.y + inner.h - 48);
  ctx.lineTo(inner.x + inner.w, inner.y + inner.h - 28);
  ctx.lineTo(inner.x + inner.w, inner.y + inner.h);
  ctx.closePath(); ctx.fill();
  // lit windows
  ctx.fillStyle = 'rgba(255,205,110,0.9)';
  for (const [wx, wy] of [[24, -18], [58, -30], [inner.w - 62, -20], [inner.w - 30, -34]]) {
    ctx.fillRect(inner.x + wx, inner.y + inner.h + wy, 6, 8);
  }
  // caption plaque
  ctx.fillStyle = '#2e2110';
  roundRectPath(ctx, p.x + 52, p.y + p.h - 4, p.w - 104, 26, 5); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f3dfae';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NINE BELLS AT DUSK', p.x + p.w / 2, p.y + p.h + 14);
  ctx.restore();
}

function drawStoppedClocks(ctx) {
  CLOCK_CENTERS.forEach((c, i) => {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.arc(c.x + 4, c.y + 6, c.r + 5, 0, Math.PI * 2); ctx.fill();
    const rim = ctx.createRadialGradient(c.x - 14, c.y - 14, 6, c.x, c.y, c.r + 6);
    rim.addColorStop(0, '#e3b34e');
    rim.addColorStop(1, '#6d4f16');
    ctx.fillStyle = rim;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 6, 0, Math.PI * 2); ctx.fill();
    const face = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.r);
    face.addColorStop(0, '#f2e6c4');
    face.addColorStop(1, '#cbb27e');
    ctx.fillStyle = face;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
    // hour ticks + numerals 12/3/6/9
    ctx.fillStyle = '#3a2a10';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      const tx = c.x + Math.cos(a) * (c.r - 7);
      const ty = c.y + Math.sin(a) * (c.r - 7);
      if (h % 3 === 0) ctx.fillText(String(h === 0 ? 12 : h), tx, ty);
      else { ctx.beginPath(); ctx.arc(tx, ty, 1.8, 0, Math.PI * 2); ctx.fill(); }
    }
    // hands stopped dead on the hour
    const hourAngle = ((CLOCK_HOURS[i] % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#241708';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x + Math.cos(hourAngle) * (c.r - 16), c.y + Math.sin(hourAngle) * (c.r - 16));
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x, c.y - (c.r - 11)); // minute hand frozen at twelve
    ctx.stroke();
    ctx.fillStyle = '#8c2f1d';
    ctx.beginPath(); ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2); ctx.fill();
    // crack across the glass
    ctx.strokeStyle = 'rgba(90,100,110,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(c.x - c.r + 8, c.y + 12);
    ctx.lineTo(c.x - 6, c.y - 2);
    ctx.lineTo(c.x + 14, c.y + 8);
    ctx.lineTo(c.x + c.r - 10, c.y - 14);
    ctx.stroke();
    ctx.restore();
  });
  ctx.save();
  ctx.fillStyle = 'rgba(243,223,174,0.85)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('three clocks, stopped when the water came', 564, 186);
  ctx.restore();
}

function drawShelf(ctx) {
  const y = 428;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(44, y + 8, 316, 10);
  const plank = ctx.createLinearGradient(0, y, 0, y + 12);
  plank.addColorStop(0, '#5a3d16');
  plank.addColorStop(1, '#2e1d08');
  ctx.fillStyle = plank;
  ctx.fillRect(36, y, 330, 12);
  // jars, books, a spare gear — a clockmaker's clutter
  const jarColors = ['#3f6b52', '#7e4a2d', '#33506b'];
  jarColors.forEach((color, i) => {
    const jx = 58 + i * 44;
    ctx.fillStyle = color;
    roundRectPath(ctx, jx, y - 44, 30, 44, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    roundRectPath(ctx, jx + 4, y - 40, 7, 34, 3); ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(jx + 3, y - 50, 24, 7);
  });
  const bookColors = ['#6e2430', '#274a3a', '#31456e', '#7a5c28', '#4a2d52'];
  bookColors.forEach((color, i) => {
    const bx = 206 + i * 21;
    const bh = 52 + (i % 3) * 7;
    ctx.fillStyle = color;
    ctx.fillRect(bx, y - bh, 17, bh);
    ctx.fillStyle = 'rgba(243,223,174,0.75)';
    ctx.fillRect(bx + 2, y - bh + 8, 13, 2.5);
    ctx.fillRect(bx + 2, y - 12, 13, 2.5);
  });
  ctx.save();
  ctx.translate(338, y - 22);
  drawDialSymbol(ctx, 'gear', 20, '#9a742a');
  ctx.restore();
  ctx.restore();
}

function drawVent(ctx, state) {
  const v = VENT;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRectPath(ctx, v.x + 4, v.y + 6, v.w, v.h, 8); ctx.fill();
  if (state.ventOpen) {
    // dark cavity; the brass key glints inside until taken
    const cave = ctx.createRadialGradient(v.x + v.w / 2, v.y + v.h / 2, 6, v.x + v.w / 2, v.y + v.h / 2, 64);
    cave.addColorStop(0, '#241708');
    cave.addColorStop(1, '#060403');
    ctx.fillStyle = cave;
    roundRectPath(ctx, v.x, v.y, v.w, v.h, 8); ctx.fill();
    ctx.strokeStyle = '#5a4a30';
    ctx.lineWidth = 3; ctx.stroke();
    // pipes and a cobweb inside the cavity
    ctx.strokeStyle = 'rgba(126,149,163,0.5)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(v.x + 14, v.y + v.h); ctx.lineTo(v.x + 14, v.y + 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(v.x + v.w - 16, v.y + v.h); ctx.lineTo(v.x + v.w - 16, v.y + 34); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,225,230,0.35)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(v.x + v.w - 4, v.y + 4 + i * 9);
      ctx.quadraticCurveTo(v.x + v.w - 26, v.y + 16 + i * 6, v.x + v.w - 40 + i * 4, v.y + 4);
      ctx.stroke();
    }
    if (!state.hasBrassKey) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,205,110,0.9)';
      ctx.shadowBlur = 16;
      drawItemIcon(ctx, 'brass-key', v.x + v.w / 2, v.y + v.h / 2 + 4, 1.25);
      ctx.restore();
    }
    // the removed grille leans against the wall below
    ctx.save();
    ctx.translate(v.x - 14, 528);
    ctx.rotate(0.32);
    ctx.strokeStyle = '#6b7a85';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-26, -18 + i * 12); ctx.lineTo(26, -18 + i * 12); ctx.stroke();
    }
    ctx.strokeRect(-28, -24, 56, 48);
    ctx.restore();
  } else {
    const metal = ctx.createLinearGradient(v.x, v.y, v.x, v.y + v.h);
    metal.addColorStop(0, '#5d6d78');
    metal.addColorStop(1, '#33414b');
    ctx.fillStyle = metal;
    roundRectPath(ctx, v.x, v.y, v.w, v.h, 8); ctx.fill();
    ctx.strokeStyle = '#1c262e';
    ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#141d24';
    for (let i = 0; i < 5; i++) {
      roundRectPath(ctx, v.x + 12, v.y + 14 + i * 15, v.w - 24, 8, 4); ctx.fill();
    }
    // four screws, waiting for the screwdriver
    for (const [sx, sy] of [[12, 12], [v.w - 12, 12], [12, v.h - 12], [v.w - 12, v.h - 12]]) {
      ctx.fillStyle = '#aebfca';
      ctx.beginPath(); ctx.arc(v.x + sx, v.y + sy, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#33414b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(v.x + sx - 4, v.y + sy);
      ctx.lineTo(v.x + sx + 4, v.y + sy);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(243,223,174,0.8)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.ventOpen ? 'the vent, opened' : 'a screwed-shut vent', v.x + v.w / 2, v.y - 10);
  ctx.restore();
}

function drawIronDoor(ctx, state, open01, timeMs) {
  const d = DOOR;
  ctx.save();
  // stone arch surround
  ctx.fillStyle = '#1a262e';
  ctx.beginPath();
  ctx.moveTo(d.x - 26, d.y + d.h);
  ctx.lineTo(d.x - 26, d.y + 60);
  ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 78, d.x + d.w + 26, d.y + 60);
  ctx.lineTo(d.x + d.w + 26, d.y + d.h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,190,200,0.25)';
  ctx.lineWidth = 2; ctx.stroke();
  // arch voussoirs
  ctx.strokeStyle = 'rgba(8,14,18,0.6)';
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const cx = d.x + d.w / 2, cy = d.y + 62;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (d.w / 2 + 2), cy + Math.sin(a) * 128);
    ctx.lineTo(cx + Math.cos(a) * (d.w / 2 + 26), cy + Math.sin(a) * 152);
    ctx.stroke();
  }
  // light spilling out as the door opens
  if (open01 > 0) {
    const glow = ctx.createRadialGradient(d.x + d.w / 2, d.y + 190, 10, d.x + d.w / 2, d.y + 190, 330);
    glow.addColorStop(0, `rgba(255,230,170,${0.95 * open01})`);
    glow.addColorStop(0.5, `rgba(255,190,100,${0.45 * open01})`);
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(d.x - 180, d.y - 90, d.w + 360, d.h + 160);
    // the bright doorway itself
    const doorLight = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    doorLight.addColorStop(0, '#fff6d8');
    doorLight.addColorStop(1, '#f7c873');
    ctx.fillStyle = doorLight;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + d.h);
    ctx.lineTo(d.x, d.y + 62);
    ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 52, d.x + d.w, d.y + 62);
    ctx.lineTo(d.x + d.w, d.y + d.h);
    ctx.closePath(); ctx.fill();
    // bell silhouette in the light
    ctx.save();
    ctx.translate(d.x + d.w / 2, d.y + 196);
    drawDialSymbol(ctx, 'bell', 52, 'rgba(120,80,30,0.8)');
    ctx.restore();
    // steps down into morning
    ctx.fillStyle = 'rgba(160,110,50,0.55)';
    for (let i = 0; i < 3; i++) ctx.fillRect(d.x + 14 + i * 16, d.y + d.h - 66 + i * 22, d.w - 28 - i * 32, 9);
  }
  // the iron door leaf, swinging on its left hinge (foreshortened)
  const swing = open01 * 0.86;
  ctx.save();
  ctx.translate(d.x, 0);
  ctx.scale(1 - swing, 1);
  ctx.translate(-d.x, 0);
  const iron = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
  iron.addColorStop(0, '#3d4a54');
  iron.addColorStop(0.5, '#2a353e');
  iron.addColorStop(1, '#1a232b');
  ctx.fillStyle = iron;
  ctx.beginPath();
  ctx.moveTo(d.x, d.y + d.h);
  ctx.lineTo(d.x, d.y + 62);
  ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 52, d.x + d.w, d.y + 62);
  ctx.lineTo(d.x + d.w, d.y + d.h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0e151b';
  ctx.lineWidth = 3; ctx.stroke();
  // planks + rivets + bands
  ctx.strokeStyle = 'rgba(10,16,20,0.65)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const px = d.x + (d.w / 4) * i;
    ctx.beginPath(); ctx.moveTo(px, d.y + 40); ctx.lineTo(px, d.y + d.h); ctx.stroke();
  }
  for (const by of [d.y + 96, d.y + 228, d.y + d.h - 40]) {
    ctx.fillStyle = '#141d24';
    ctx.fillRect(d.x + 4, by, d.w - 8, 16);
    ctx.fillStyle = '#7e95a3';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(d.x + 22 + i * 34, by + 8, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // barred window near the top
  ctx.fillStyle = '#0a1116';
  roundRectPath(ctx, d.x + d.w / 2 - 34, d.y + 24, 68, 54, 26); ctx.fill();
  ctx.strokeStyle = '#5d6d78';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(d.x + d.w / 2 + i * 20, d.y + 28);
    ctx.lineTo(d.x + d.w / 2 + i * 20, d.y + 74);
    ctx.stroke();
  }
  // ring handle
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(d.x + d.w - 34, d.y + 196, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a611f';
  ctx.beginPath(); ctx.arc(d.x + d.w - 34, d.y + 176, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); // un-swing

  // the three lock plaques stay readable on the door frame side
  const open = { lock1: state.lock1, lock2: state.lock2, lock3: state.lock3 };
  ctx.globalAlpha = 1 - open01 * 0.88; // plaques ride the swinging leaf away
  for (const plaque of LOCK_PLAQUES) drawLockPlaque(ctx, plaque, open[plaque.id], timeMs);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawLockPlaque(ctx, plaque, isOpen, timeMs) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRectPath(ctx, plaque.x + 3, plaque.y + 5, plaque.w, plaque.h, 9); ctx.fill();
  const brass = ctx.createLinearGradient(plaque.x, plaque.y, plaque.x, plaque.y + plaque.h);
  brass.addColorStop(0, isOpen ? '#4a5a2e' : '#54401a');
  brass.addColorStop(1, isOpen ? '#26331a' : '#2e2110');
  ctx.fillStyle = brass;
  roundRectPath(ctx, plaque.x, plaque.y, plaque.w, plaque.h, 9); ctx.fill();
  ctx.strokeStyle = isOpen ? '#9fe89f' : '#c9973f';
  ctx.lineWidth = 2.5; ctx.stroke();
  // padlock glyph
  const lx = plaque.x + 30, ly = plaque.y + plaque.h / 2;
  ctx.strokeStyle = isOpen ? '#9fe89f' : '#e3b34e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (isOpen) ctx.arc(lx, ly - 4, 10, Math.PI * 0.95, Math.PI * 2.05);
  else ctx.arc(lx, ly - 4, 10, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = isOpen ? '#7dd87d' : '#c9973f';
  roundRectPath(ctx, lx - 13, ly - 4, 26, 22, 4); ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.beginPath(); ctx.arc(lx, ly + 6, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(lx - 1.8, ly + 6, 3.6, 7);
  // words, big enough to read on a contact sheet
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffeec2';
  ctx.font = '700 23px Georgia, serif';
  ctx.fillText(plaque.title, plaque.x + 56, ly - 11);
  ctx.font = isOpen ? '700 13.5px Georgia, serif' : '700 16px Georgia, serif';
  ctx.fillStyle = isOpen ? '#9fe89f' : '#e8c476';
  ctx.fillText(isOpen ? plaque.sub + ' ✓' : plaque.sub, plaque.x + 54, ly + 14);
  // status lamp
  const pulse = isOpen || Math.sin(timeMs / 380 + plaque.y) > 0;
  ctx.fillStyle = isOpen ? '#7dd87d' : (pulse ? '#e05a4a' : '#7a2d22');
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(plaque.x + plaque.w - 20, ly, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStainedGlass(ctx, timeMs) {
  const g = STAINED_GLASS;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRectPath(ctx, g.x + 5, g.y + 7, g.w, g.h, 12); ctx.fill();
  // arched window frame
  ctx.fillStyle = '#1d1307';
  ctx.beginPath();
  ctx.moveTo(g.x, g.y + g.h);
  ctx.lineTo(g.x, g.y + 44);
  ctx.quadraticCurveTo(g.x + g.w / 2, g.y - 34, g.x + g.w, g.y + 44);
  ctx.lineTo(g.x + g.w, g.y + g.h);
  ctx.closePath(); ctx.fill();
  const symbols = ['sun', 'moon', 'wave'];
  const colors = [['#f7c873', '#c96f3a'], ['#a9c3e8', '#33506b'], ['#7fd4e8', '#1f6b7a']];
  symbols.forEach((symbol, i) => {
    const px = g.x + 12 + i * ((g.w - 24) / 3);
    const pw = (g.w - 24) / 3 - 6;
    const grad = ctx.createLinearGradient(px, g.y + 16, px, g.y + g.h - 12);
    grad.addColorStop(0, colors[i][0]);
    grad.addColorStop(1, colors[i][1]);
    ctx.fillStyle = grad;
    roundRectPath(ctx, px, g.y + 18, pw, g.h - 30, 8); ctx.fill();
    ctx.strokeStyle = '#0e0a05';
    ctx.lineWidth = 3; ctx.stroke();
    // leaded diamond lattice
    ctx.strokeStyle = 'rgba(10,10,14,0.35)';
    ctx.lineWidth = 1.4;
    for (let k = -2; k < 5; k++) {
      ctx.beginPath();
      ctx.moveTo(px + k * 22, g.y + g.h - 12);
      ctx.lineTo(px + k * 22 + 44, g.y + 18);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(px + pw / 2, g.y + g.h / 2 + 4);
    ctx.shadowColor = 'rgba(255,240,200,0.8)';
    ctx.shadowBlur = 14;
    drawDialSymbol(ctx, symbol, 26, '#fff6d8');
    ctx.restore();
  });
  // moonlight shaft
  const shaft = ctx.createLinearGradient(g.x, g.y + g.h, g.x - 120, 560);
  shaft.addColorStop(0, 'rgba(169,195,232,0.13)');
  shaft.addColorStop(1, 'rgba(169,195,232,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(g.x + 16, g.y + g.h);
  ctx.lineTo(g.x + g.w - 16, g.y + g.h);
  ctx.lineTo(g.x + g.w - 190, 560);
  ctx.lineTo(g.x - 130, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(243,223,174,0.85)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('stained glass: sun · moon · wave', g.x + g.w / 2, g.y + g.h + 20);
  ctx.restore();
}

function drawDialConsole(ctx, state, rotations) {
  const d = DIAL_CONSOLE;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRectPath(ctx, d.x + 5, d.y + 8, d.w, d.h, 14); ctx.fill();
  const body = ctx.createLinearGradient(d.x, d.y, d.x, d.y + d.h);
  body.addColorStop(0, '#4a3a20');
  body.addColorStop(1, '#1a1207');
  ctx.fillStyle = body;
  roundRectPath(ctx, d.x, d.y, d.w, d.h, 14); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3dfae';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('THREE DIALS', d.x + d.w / 2, d.y + 36);
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillStyle = '#cbb27e';
  const status = state.lock3 ? 'the ninth bell has rung'
    : state.crankFitted ? 'crank fitted — turn them'
    : state.dialsOiled ? 'oiled. It wants a crank.'
    : 'rusted solid';
  ctx.fillText(status, d.x + d.w / 2, d.y + 60);
  const clue = ['sun', 'moon', 'wave'];
  CONSOLE_DIAL_CENTERS.forEach((c, i) => {
    drawDial(ctx, c.x, c.y, c.r, rotations[i], state.lock3);
    ctx.save();
    ctx.translate(c.x, d.y + 92);
    drawDialSymbol(ctx, clue[i], 11, 'rgba(255,233,168,0.85)');
    ctx.restore();
  });
  // crank socket
  const sx = d.x + d.w / 2, sy = d.y + d.h - 32;
  ctx.fillStyle = '#0e0a05';
  ctx.beginPath(); ctx.arc(sx, sy, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2; ctx.stroke();
  if (state.crankFitted) drawItemIcon(ctx, 'crank', sx + 6, sy - 2, 0.68);
  ctx.fillStyle = 'rgba(203,178,126,0.75)';
  ctx.font = 'italic 11.5px Georgia, serif';
  ctx.fillText('crank socket', sx, sy + 24);
  ctx.restore();
}

function drawDesk(ctx, state) {
  const d = DESK;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(d.x + 6, d.y + d.h - 4, d.w, 12);
  // legs
  ctx.fillStyle = '#241708';
  ctx.fillRect(d.x + 12, d.y + 26, 16, d.h - 26);
  ctx.fillRect(d.x + d.w - 28, d.y + 26, 16, d.h - 26);
  // body
  const wood = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
  wood.addColorStop(0, '#6d4a1f');
  wood.addColorStop(0.18, '#54380f');
  wood.addColorStop(1, '#33200a');
  ctx.fillStyle = wood;
  roundRectPath(ctx, d.x, d.y, d.w, 30, 5); ctx.fill();
  ctx.fillRect(d.x + 8, d.y + 28, d.w - 16, d.h - 28);
  // wood grain
  ctx.strokeStyle = 'rgba(30,18,6,0.5)';
  ctx.lineWidth = 1.4;
  const rand = seeded(31);
  for (let i = 0; i < 12; i++) {
    const gy = d.y + 6 + rand() * 20;
    ctx.beginPath();
    ctx.moveTo(d.x + 8, gy);
    ctx.bezierCurveTo(d.x + 110, gy + 3, d.x + 220, gy - 3, d.x + d.w - 8, gy + 2);
    ctx.stroke();
  }
  // left cupboard door
  ctx.strokeStyle = 'rgba(20,12,4,0.8)';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, d.x + 20, d.y + 42, 128, 52, 5); ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath(); ctx.arc(d.x + 132, d.y + 68, 5, 0, Math.PI * 2); ctx.fill();
  // the drawer — LOCK I's other half
  const dr = DRAWER;
  const drawerGrad = ctx.createLinearGradient(dr.x, dr.y, dr.x, dr.y + dr.h);
  drawerGrad.addColorStop(0, state.lock1 ? '#7a5c28' : '#5a3d16');
  drawerGrad.addColorStop(1, '#3a2708');
  ctx.fillStyle = drawerGrad;
  const slide = state.lock1 ? 14 : 0;
  roundRectPath(ctx, dr.x, dr.y + slide * 0.25, dr.w, dr.h, 6); ctx.fill();
  ctx.strokeStyle = state.lock1 ? '#9fe89f' : '#c9973f';
  ctx.lineWidth = 2.5; ctx.stroke();
  // keyhole escutcheon
  ctx.fillStyle = '#e3b34e';
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + 20 + slide * 0.25, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + 18 + slide * 0.25, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(dr.x + dr.w / 2 - 1.7, dr.y + 18 + slide * 0.25, 3.4, 8);
  ctx.fillStyle = '#f3dfae';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.lock1 ? 'DRAWER · OPEN' : 'LOCKED DRAWER', dr.x + dr.w / 2, dr.y + 46 + slide * 0.25);
  // on the desk: papers, an inkwell, a candle, and the screwdriver
  ctx.save();
  ctx.translate(d.x + 238, d.y - 4);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(-42, -8, 84, 12);
  ctx.fillStyle = '#d9c48f';
  ctx.fillRect(-36, -13, 72, 10);
  ctx.strokeStyle = 'rgba(90,64,32,0.7)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-30, -9 + i * 4); ctx.lineTo(24 - i * 8, -9 + i * 4); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#1c2733';
  roundRectPath(ctx, d.x + 150, d.y - 16, 22, 16, 4); ctx.fill();
  ctx.strokeStyle = '#aebfca';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(d.x + 168, d.y - 14); ctx.lineTo(d.x + 196, d.y - 34); ctx.stroke();
  if (!state.hasScrewdriver) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,205,110,0.75)';
    ctx.shadowBlur = 13;
    drawItemIcon(ctx, 'screwdriver', d.x + 78, d.y - 8, 1.35);
    ctx.restore();
    ctx.fillStyle = 'rgba(243,223,174,0.9)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('a screwdriver', d.x + 78, d.y - 30);
  }
  ctx.restore();
}

function drawCratesAndBarrel(ctx) {
  ctx.save();
  // barrel
  const bx = 1186, by = 470;
  const barrel = ctx.createLinearGradient(bx - 42, by, bx + 42, by);
  barrel.addColorStop(0, '#3a2708');
  barrel.addColorStop(0.5, '#6d4a1f');
  barrel.addColorStop(1, '#2e1d08');
  ctx.fillStyle = barrel;
  ctx.beginPath();
  ctx.moveTo(bx - 36, by);
  ctx.quadraticCurveTo(bx - 48, by + 45, bx - 36, by + 90);
  ctx.lineTo(bx + 36, by + 90);
  ctx.quadraticCurveTo(bx + 48, by + 45, bx + 36, by);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#14100a';
  ctx.lineWidth = 5;
  for (const hy of [by + 14, by + 45, by + 76]) {
    ctx.beginPath();
    ctx.moveTo(bx - 42, hy);
    ctx.quadraticCurveTo(bx, hy + 7, bx + 42, hy);
    ctx.stroke();
  }
  ctx.fillStyle = '#54380f';
  ctx.beginPath(); ctx.ellipse(bx, by, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
  // crate with a spare clock face
  ctx.fillStyle = '#4a3418';
  ctx.fillRect(1006, 492, 104, 68);
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.strokeRect(1006, 492, 104, 68);
  ctx.beginPath();
  ctx.moveTo(1006, 492); ctx.lineTo(1110, 560);
  ctx.moveTo(1110, 492); ctx.lineTo(1006, 560);
  ctx.stroke();
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath(); ctx.arc(1058, 526, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6d4f16';
  ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1058, 526); ctx.lineTo(1058, 512);
  ctx.moveTo(1058, 526); ctx.lineTo(1069, 533);
  ctx.stroke();
  ctx.restore();
}

function drawFloodWater(ctx, timeMs, drop01) {
  const top = 560 + drop01 * 46;
  ctx.save();
  // floorboards under the water
  ctx.fillStyle = '#1a1207';
  ctx.fillRect(0, 560, 1280, 78);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x - 26, 638); ctx.stroke();
  }
  // the flood itself
  const water = ctx.createLinearGradient(0, top, 0, 638);
  water.addColorStop(0, 'rgba(63,130,140,0.72)');
  water.addColorStop(0.4, 'rgba(31,84,98,0.82)');
  water.addColorStop(1, 'rgba(13,44,58,0.92)');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.moveTo(0, top);
  for (let x = 0; x <= 1280; x += 32) {
    ctx.lineTo(x, top + Math.sin(x / 90 + timeMs / 620) * 2.4);
  }
  ctx.lineTo(1280, 638);
  ctx.lineTo(0, 638);
  ctx.closePath(); ctx.fill();
  // reflections: lantern gold, stained glass, door plaques
  const shimmer = (x, w, color, alpha) => {
    ctx.fillStyle = color;
    for (let i = 0; i < 7; i++) {
      const ry = top + 8 + i * 10;
      const off = Math.sin(timeMs / 500 + i * 1.7 + x) * 7;
      ctx.globalAlpha = alpha * (1 - i / 8);
      ctx.fillRect(x + off - w / 2 + i * 2, ry, w - i * 4, 3.2);
    }
    ctx.globalAlpha = 1;
  };
  shimmer(776, 90, '#f7c873', 0.34);
  shimmer(640, 150, '#e8c476', 0.18);
  shimmer(1030, 70, '#7fd4e8', 0.35);
  shimmer(1180, 60, '#a9c3e8', 0.3);
  shimmer(186, 110, '#c96f3a', 0.26);
  // ripple rings from drips
  ctx.strokeStyle = 'rgba(190,230,235,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const phase = (timeMs / 1600 + i * 0.27) % 1;
    const rx = 220 + i * 300 + Math.sin(i * 7) * 60;
    ctx.globalAlpha = 0.55 * (1 - phase);
    ctx.beginPath();
    ctx.ellipse(rx, top + 26 + (i % 2) * 22, 8 + phase * 44, 2.5 + phase * 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawLantern(ctx, timeMs) {
  const sway = Math.sin(timeMs / 1400) * 0.045;
  const flicker = 0.86 + 0.14 * Math.sin(timeMs / 90) * Math.sin(timeMs / 37 + 2);
  ctx.save();
  ctx.translate(776, 82);
  ctx.rotate(sway);
  ctx.strokeStyle = '#14100a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 58); ctx.stroke();
  // glow
  const glow = ctx.createRadialGradient(0, 92, 4, 0, 92, 300);
  glow.addColorStop(0, `rgba(255,205,110,${0.34 * flicker})`);
  glow.addColorStop(0.55, `rgba(255,170,80,${0.13 * flicker})`);
  glow.addColorStop(1, 'rgba(255,160,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 92, 300, 0, Math.PI * 2); ctx.fill();
  // cage
  ctx.fillStyle = '#241708';
  ctx.beginPath();
  ctx.moveTo(-20, 58); ctx.lineTo(20, 58); ctx.lineTo(13, 44); ctx.lineTo(-13, 44);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-22, 122, 44, 8);
  const glass = ctx.createRadialGradient(0, 92, 2, 0, 92, 30);
  glass.addColorStop(0, `rgba(255,246,216,${flicker})`);
  glass.addColorStop(0.55, `rgba(255,190,90,${0.85 * flicker})`);
  glass.addColorStop(1, 'rgba(201,111,58,0.55)');
  ctx.fillStyle = glass;
  roundRectPath(ctx, -17, 60, 34, 62, 9); ctx.fill();
  // flame
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.ellipse(Math.sin(timeMs / 130) * 2, 96, 5.5, 13 + Math.sin(timeMs / 80) * 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#14100a';
  ctx.lineWidth = 3;
  for (const fx of [-17, -6, 6, 17]) {
    ctx.beginPath(); ctx.moveTo(fx, 58); ctx.lineTo(fx, 124); ctx.stroke();
  }
  ctx.restore();
}

function drawDustMotes(ctx, timeMs) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,233,168,0.5)';
  const rand = seeded(53);
  for (let i = 0; i < 46; i++) {
    const baseX = rand() * 1280;
    const baseY = 90 + rand() * 440;
    const drift = (timeMs / 60 + i * 37) % 90;
    const x = baseX + Math.sin(timeMs / 900 + i) * 14;
    const y = baseY + drift * 0.35;
    ctx.globalAlpha = 0.12 + 0.3 * Math.abs(Math.sin(timeMs / 700 + i * 1.3));
    ctx.beginPath();
    ctx.arc(x, y > 556 ? y - 460 : y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 350, 330, 640, 350, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,6,10,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 56, 1280, 582);
}
