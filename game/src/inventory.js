// inventory.js — the deep-teal bar along the bottom of the glasshouse and
// the painted icons of the 14 things you can carry (9 slots: the pot and
// the can transform in place as the moonflower grows). Pickups fly here
// in an arc; clicking the note or the pollinated bloom reads it again.

import { ITEM_NAMES } from './puzzles.js';
import { roundRectPath } from './input.js';

export const INVENTORY_BAR = { x: 0, y: 638, w: 1280, h: 82 };
export const SLOT_COUNT = 9;
export const SLOT = { w: 80, h: 62, gap: 6, firstX: 226, y: 648 };
export function slotRect(i) { return { x: SLOT.firstX + i * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h }; }

// A creeping vine with leaves — the room's signature, reused on HUD and bar.
export function drawVineStrip(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#06231c'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let sx = x; sx <= x + w; sx += 8) {
    const yy = y + h / 2 + Math.sin((sx - x) / 46) * (h / 2 - 2);
    sx === x ? ctx.moveTo(sx, yy) : ctx.lineTo(sx, yy);
  }
  ctx.stroke();
  ctx.fillStyle = '#57b47e';
  for (let sx = x + 18; sx < x + w - 10; sx += 46) {
    const yy = y + h / 2 + Math.sin((sx - x) / 46) * (h / 2 - 2);
    ctx.save(); ctx.translate(sx, yy); ctx.rotate(-0.6);
    ctx.beginPath(); ctx.ellipse(5, 0, 6.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawInventoryBar(ctx, state, registerHotspot) {
  const { y } = INVENTORY_BAR;
  const g = ctx.createLinearGradient(0, y, 0, 720);
  g.addColorStop(0, '#0d3b30'); g.addColorStop(1, '#051f19');
  ctx.fillStyle = g; ctx.fillRect(0, y, 1280, 82);
  drawVineStrip(ctx, 0, y, 1280, 9);
  ctx.save();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 26px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText('INVENTORY', 26, y + 38);
  ctx.font = 'italic 14px Georgia, serif'; ctx.fillStyle = '#a8d8c0';
  ctx.fillText(state.selectedItem ? ITEM_NAMES[state.selectedItem] + ' in hand' : 'click an item to hold it', 28, y + 63);
  // glass bee counter, far right
  ctx.textAlign = 'right';
  ctx.font = '700 19px Georgia, serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('GLASS BEES  ' + state.bees.length + ' / 3', 1252, y + 38);
  ctx.font = 'italic 13.5px Georgia, serif'; ctx.fillStyle = '#8fc4ab';
  ctx.fillText(state.bees.length === 3 ? 'they know the way out' : 'three hide in the leaves', 1252, y + 63);
  ctx.restore();

  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const item = state.inventory[i];
    const selected = item && item === state.selectedItem;
    ctx.save();
    const sg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    sg.addColorStop(0, selected ? '#fff6d8' : '#f2ecd4');
    sg.addColorStop(1, selected ? '#f0d9a0' : '#d9d2ae');
    ctx.fillStyle = sg;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    ctx.strokeStyle = selected ? '#e84a8a' : 'rgba(20,80,60,0.7)';
    ctx.lineWidth = selected ? 3 : 1.6; ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 24, 0.92);
      const label = ITEM_NAMES[item].toUpperCase();
      let size = 11;
      ctx.font = `700 ${size}px Georgia, serif`;
      while (ctx.measureText(label).width > r.w - 6 && size > 7) { size -= 0.5; ctx.font = `700 ${size}px Georgia, serif`; }
      ctx.fillStyle = '#14342a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, r.x + r.w / 2, r.y + 52);
      const readable = item === 'note' || item === 'pollinated-bloom';
      registerHotspot('item:' + item, r.x, r.y, r.w, r.h, readable ? 'Read the ' + ITEM_NAMES[item] : ITEM_NAMES[item]);
    } else {
      ctx.strokeStyle = 'rgba(20,80,60,0.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2 - 2, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(20,80,60,0.45)';
      ctx.font = '700 10.5px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('EMPTY', r.x + r.w / 2, r.y + r.h / 2 - 1);
    }
    ctx.restore();
  }
}

function drawPot(ctx, soilColor) {
  ctx.fillStyle = '#c25e35';
  ctx.beginPath();
  ctx.moveTo(-20, -6); ctx.lineTo(20, -6); ctx.lineTo(15, 20); ctx.lineTo(-15, 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84a28'; ctx.fillRect(-23, -13, 46, 9);
  ctx.fillStyle = soilColor; ctx.beginPath(); ctx.ellipse(0, -12, 19, 4.5, 0, 0, Math.PI * 2); ctx.fill();
}
function drawSprout(ctx, tall, bloomed) {
  ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(2, -12 - tall * 0.6, 0, -12 - tall); ctx.stroke();
  ctx.fillStyle = '#57b47e';
  for (const dir of [-1, 1]) {
    ctx.save(); ctx.translate(0, -12 - tall * 0.55); ctx.rotate(dir * -0.7);
    ctx.beginPath(); ctx.ellipse(dir * 9, 0, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (bloomed) drawBloom(ctx, 0, -16 - tall, 15);
}
export function drawBloom(ctx, cx, cy, s, petal = '#fdf6e0', heart = '#ffd23f') {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = petal; ctx.strokeStyle = 'rgba(160,120,60,0.55)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate((i / 6) * Math.PI * 2);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.62, s * 0.34, s * 0.66, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = heart;
  ctx.beginPath(); ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98a1e';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(Math.cos(i * 2.4) * s * 0.18, Math.sin(i * 2.4) * s * 0.18, s * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (item === 'shears') {
    ctx.rotate(-0.3); ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(28, -13); ctx.moveTo(-4, 5); ctx.lineTo(28, 13); ctx.stroke();
    ctx.strokeStyle = '#e84a8a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(-16, -9, 10, 6.5, -0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-16, 11, 10, 6.5, 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.arc(-4, 1, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'seed-key') {
    ctx.rotate(-0.35); ctx.strokeStyle = '#e3b34e'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(-17, 0, 10.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6.5, 0); ctx.lineTo(29, 0); ctx.stroke();
    ctx.lineWidth = 4.5; ctx.beginPath();
    ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.moveTo(28, 0); ctx.lineTo(28, 13); ctx.stroke();
    ctx.fillStyle = '#57b47e';
    ctx.save(); ctx.translate(-17, -11); ctx.rotate(-0.6);
    ctx.beginPath(); ctx.ellipse(5, 0, 7, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  } else if (item === 'note') {
    ctx.fillStyle = '#fdf6e0'; roundRectPath(ctx, -24, -18, 48, 36, 3); ctx.fill();
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,70,55,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-17, -8 + i * 8); ctx.lineTo(17 - i * 5, -8 + i * 8); ctx.stroke(); }
    ctx.fillStyle = '#e84a8a'; ctx.beginPath(); ctx.arc(16, -13, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'moonflower-seeds') {
    ctx.fillStyle = '#f2e3b8'; roundRectPath(ctx, -19, -19, 38, 38, 4); ctx.fill();
    ctx.strokeStyle = '#a84a28'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#a84a28'; ctx.fillRect(-19, -19, 38, 9);
    drawBloom(ctx, 0, 3, 10);
    ctx.fillStyle = '#5a3a1e';
    for (const [dx, dy] of [[-11, 14], [0, 16], [11, 14]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 3.4, 4.6, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item === 'clay-pot') {
    drawPot(ctx, '#6e4a2e');
  } else if (item === 'planted-pot') {
    drawPot(ctx, '#4a2f1a');
    ctx.fillStyle = '#8a6a42';
    for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.arc(dx, -14, 2.6, 0, Math.PI * 2); ctx.fill(); }
  } else if (item === 'watered-sprout') {
    drawPot(ctx, '#33200f'); drawSprout(ctx, 16, false);
    ctx.fillStyle = '#57b8d8';
    for (const [dx, dy] of [[-14, -22], [13, -26], [4, -34]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 2.6, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item === 'night-bloom' || item === 'pollinated-bloom') {
    drawPot(ctx, '#33200f'); drawSprout(ctx, 20, true);
    if (item === 'pollinated-bloom') drawBee(ctx, 17, -30, 11, 1);
  } else if (item === 'watering-can' || item === 'filled-can') {
    ctx.fillStyle = '#2e8a7d'; roundRectPath(ctx, -15, -9, 30, 27, 5); ctx.fill();
    ctx.strokeStyle = '#1d5a50'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -9, 11, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-15, 2); ctx.lineTo(-27, -8); ctx.stroke();
    ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.ellipse(-28, -9, 5.5, 3.6, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1d5a50'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(15, -4); ctx.quadraticCurveTo(26, 2, 15, 12); ctx.stroke();
    if (item === 'filled-can') {
      ctx.fillStyle = '#57b8d8'; roundRectPath(ctx, -12, -5, 24, 8, 3); ctx.fill();
      for (const dx of [-30, -25]) {
        ctx.beginPath(); ctx.ellipse(dx, 2, 2.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (item === 'pollen-brush') {
    ctx.rotate(0.5);
    ctx.fillStyle = '#8a5a2e'; roundRectPath(ctx, -4, -2, 8, 24, 3); ctx.fill();
    ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-5, -10, 10, 9);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.moveTo(-6, -10); ctx.quadraticCurveTo(0, -26, 6, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8a81e';
    for (const [dx, dy] of [[-3, -15], [2, -19], [0, -12]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item === 'iron-crank') {
    ctx.rotate(0.3); ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(-24, 12); ctx.lineTo(-6, 12); ctx.lineTo(-6, -8); ctx.lineTo(16, -8); ctx.stroke();
    ctx.fillStyle = '#a84a28'; roundRectPath(ctx, 12, -14, 20, 12, 5); ctx.fill();
    ctx.fillStyle = '#e3b34e'; ctx.beginPath(); ctx.arc(-24, 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14342a'; ctx.beginPath(); ctx.arc(-24, 12, 3, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'plant-feed') {
    ctx.fillStyle = '#7a2a6e'; roundRectPath(ctx, -12, -6, 24, 27, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; roundRectPath(ctx, -12, -6, 24, 8, 4); ctx.fill();
    ctx.fillStyle = '#14342a'; ctx.fillRect(-6, -15, 12, 9);
    ctx.fillStyle = '#fdf6e0'; roundRectPath(ctx, -10, 3, 20, 14, 2); ctx.fill();
    ctx.fillStyle = '#7a2a6e'; ctx.font = '700 8.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('FEED', 0, 14);
  }
  ctx.restore();
}

// A glass bee, wings up — hidden three times in the leaves.
export function drawBee(ctx, cx, cy, s, alpha = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(220,245,255,0.85)'; ctx.strokeStyle = 'rgba(90,140,160,0.8)'; ctx.lineWidth = 1.2;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(dir * s * 0.5, -s * 0.5, s * 0.55, s * 0.26, dir * -0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.72, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,10,0.7)'; ctx.stroke();
  ctx.fillStyle = '#3a2a10';
  for (const dx of [-0.32, 0.02, 0.36]) {
    ctx.save(); ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.72, s * 0.5, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillRect(dx * s - s * 0.09, -s * 0.55, s * 0.18, s * 1.1);
    ctx.restore();
  }
  ctx.fillStyle = '#3a2a10';
  ctx.beginPath(); ctx.arc(-s * 0.72, -s * 0.08, s * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath(); ctx.arc(-s * 0.8, -s * 0.16, s * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-s * 0.85, -s * 0.32); ctx.quadraticCurveTo(-s * 1.05, -s * 0.7, -s * 0.85, -s * 0.85);
  ctx.moveTo(-s * 0.62, -s * 0.36); ctx.quadraticCurveTo(-s * 0.62, -s * 0.78, -s * 0.42, -s * 0.88); ctx.stroke();
  ctx.restore();
}
